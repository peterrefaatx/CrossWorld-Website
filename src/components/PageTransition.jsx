import { useState, useEffect, useRef, useCallback } from "react";
import { motion, useAnimation } from "framer-motion";
import { useNavigate, useLocation } from "react-router-dom";

/**
 * PageTransition — Curtain-style page loader & transition manager
 *
 * Fixes & Improvements:
 *  • Initial load: curtain covers the viewport, waits for page to fully load
 *    (fonts, critical images), then slides UP to reveal the fully rendered page.
 *  • Link click: intercepts internal page changes in capture phase,
 *    slides curtain DOWN, updates route, scrolls to top/target, waits for DOM + images,
 *    then slides UP.
 *  • Offscreen optimization: sets visibility: hidden when offscreen to eliminate
 *    GPU backdrop-filter thrashing and scroll glitching.
 *  • Reliable cleanup: uses try...finally to ensure scroll lock is never permanently stuck.
 *  • Hash link handling: smooth scrolls without curtain if targeting current page hash.
 */

const TRANSITION_DURATION = 0.5; // seconds per slide
const IMAGE_LOAD_TIMEOUT = 1200; // ms max wait for viewport images
const MIN_INITIAL_DISPLAY = 1000; // ms minimum for initial loader breath
const SAFETY_TIMEOUT = 4000; // ms max wait for initial load

const slideTransition = {
  duration: TRANSITION_DURATION,
  ease: [0.32, 0.72, 0, 1], // Smooth easeOutCubic
};

/**
 * Reusable StencilLoader component for inline use if needed.
 */
export function StencilLoader({ className = "", isFullScreen = true }) {
  return (
    <div
      className={`${
        isFullScreen
          ? "fixed inset-0 z-[99999] flex items-center justify-center bg-[#165282]/80 backdrop-blur-[6px]"
          : "w-full min-h-[50vh] flex items-center justify-center bg-[#165282]/65 backdrop-blur-[5px] rounded-[5px]"
      } ${className}`}
    >
      <div className="relative flex flex-col items-center justify-center p-6">
        <motion.img
          src="/images/logostencil-orange.svg"
          alt="CrossWorld"
          className="w-28 h-28 sm:w-36 sm:h-36 md:w-40 md:h-40 object-contain select-none pointer-events-none drop-shadow-[0_4px_20px_rgba(3,44,72,0.3)] drop-shadow-[0_0_25px_rgba(241,95,34,0.45)]"
          animate={{
            opacity: [0.4, 1, 0.4],
            scale: [0.95, 1.03, 0.95],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      </div>
    </div>
  );
}

// ─── Helpers ─────────────────────────────────────────────────────────────

/** Wait for all images currently inside or near the viewport to finish loading. */
function waitForViewportImages(timeoutMs = IMAGE_LOAD_TIMEOUT) {
  const images = Array.from(document.querySelectorAll("img"));
  const viewportImages = images.filter((img) => {
    const rect = img.getBoundingClientRect();
    return rect.top < window.innerHeight + 100 && rect.bottom > -100;
  });

  if (viewportImages.length === 0) return Promise.resolve();

  return Promise.race([
    Promise.all(
      viewportImages.map((img) => {
        if (img.complete && img.naturalHeight > 0) return Promise.resolve();
        return new Promise((resolve) => {
          img.addEventListener("load", resolve, { once: true });
          img.addEventListener("error", resolve, { once: true });
        });
      })
    ),
    new Promise((resolve) => setTimeout(resolve, timeoutMs)),
  ]);
}

/** Returns true for anchors that represent internal SPA navigation. */
function isInternalNavLink(anchor, e) {
  const href = anchor.getAttribute("href");
  if (!href) return false;

  // External / special protocols
  if (
    href.startsWith("http://") ||
    href.startsWith("https://") ||
    href.startsWith("mailto:") ||
    href.startsWith("tel:") ||
    href.startsWith("blob:") ||
    href === "#"
  )
    return false;

  // Hash-only on same page (e.g., #services)
  if (href.startsWith("#")) return false;

  // Never intercept admin panel navigation with curtain loader
  if (href.startsWith("/islamworld") || href.includes("/islamworld")) return false;

  // Target blank or download
  if (anchor.target === "_blank" || anchor.hasAttribute("download"))
    return false;

  // Modifier keys = user wants new tab / special behaviour
  if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button !== 0)
    return false;

  return true;
}

// ─── Component ───────────────────────────────────────────────────────────

export default function PageTransition() {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith("/islamworld");

  // Disable the pageloader entirely on admin panel
  if (isAdmin) {
    return null;
  }

  const controls = useAnimation();
  const navigate = useNavigate();
  const navigateRef = useRef(navigate);
  const locationRef = useRef(location);
  const isInitialLoad = useRef(true);
  const isTransitioning = useRef(false);
  const [interactive, setInteractive] = useState(true);
  const [isVisible, setIsVisible] = useState(true);

  // Keep refs fresh across renders
  useEffect(() => {
    navigateRef.current = navigate;
    locationRef.current = location;
  }, [navigate, location]);

  // ─── Initial page load ──────────────────────────────────────────────
  useEffect(() => {
    if (!isInitialLoad.current) return;

    setIsVisible(true);
    controls.set({ y: "0%" });
    setInteractive(true);
    document.body.style.overflow = "hidden";

    // Force scroll to top immediately
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });

    let isMounted = true;
    const startTime = Date.now();

    const waitForPageLoad = async () => {
      try {
        // Wait for window load event if still parsing HTML
        if (document.readyState !== "complete") {
          await new Promise((r) =>
            window.addEventListener("load", r, { once: true })
          );
        }

        // Wait for web fonts
        if (document.fonts?.ready) {
          await document.fonts.ready;
        }

        // Wait for critical viewport images
        await waitForViewportImages();

        // Ensure the loader stays visible long enough for the stencil animation
        const elapsed = Date.now() - startTime;
        const remaining = Math.max(0, MIN_INITIAL_DISPLAY - elapsed);
        if (remaining > 0) {
          await new Promise((r) => setTimeout(r, remaining));
        }

        if (isMounted) {
          isInitialLoad.current = false;
          document.body.style.overflow = "";
          await controls.start({ y: "-100%", transition: slideTransition });
          if (isMounted) {
            setInteractive(false);
            setIsVisible(false);
          }
        }
      } catch {
        if (isMounted) {
          isInitialLoad.current = false;
          document.body.style.overflow = "";
          await controls.start({ y: "-100%", transition: slideTransition });
          if (isMounted) {
            setInteractive(false);
            setIsVisible(false);
          }
        }
      }
    };

    // Safety net
    const safetyTimer = setTimeout(async () => {
      if (isMounted && isInitialLoad.current) {
        isInitialLoad.current = false;
        document.body.style.overflow = "";
        await controls.start({ y: "-100%", transition: slideTransition });
        if (isMounted) {
          setInteractive(false);
          setIsVisible(false);
        }
      }
    }, SAFETY_TIMEOUT);

    waitForPageLoad();

    return () => {
      isMounted = false;
      document.body.style.overflow = "";
      clearTimeout(safetyTimer);
    };
  }, [controls]);

  // ─── Transition runner ──────────────────────────────────────────────
  const runTransition = useCallback(
    async (targetPath, targetHash) => {
      if (isTransitioning.current) return;
      isTransitioning.current = true;

      try {
        setIsVisible(true);
        setInteractive(true);
        document.body.style.overflow = "hidden";

        // 1️⃣ Slide curtain DOWN — covers current page
        await controls.start({ y: "0%", transition: slideTransition });

        // 2️⃣ Navigate NOW
        navigateRef.current(targetPath);

        // 3️⃣ Wait for React Router to commit route and render DOM
        await new Promise((r) => requestAnimationFrame(r));
        await new Promise((r) => setTimeout(r, 50));

        // 3.5️⃣ Wait until suspense chunk loading finishes
        let attempts = 0;
        while (document.querySelector('[data-page-loading="true"]') && attempts < 60) {
          await new Promise((r) => setTimeout(r, 50));
          attempts++;
        }
        await new Promise((r) => setTimeout(r, 50)); // let DOM settle

        // 4️⃣ Scroll to top (or target anchor if provided)
        if (targetHash) {
          const targetEl = document.querySelector(targetHash);
          if (targetEl) {
            targetEl.scrollIntoView({ behavior: "instant" });
          } else {
            window.scrollTo({ top: 0, left: 0, behavior: "instant" });
          }
        } else {
          window.scrollTo({ top: 0, left: 0, behavior: "instant" });
        }

        // 5️⃣ Wait for viewport images on the new page
        await waitForViewportImages();

        // 6️⃣ Wait for fonts if any new weights needed
        if (document.fonts?.ready) {
          await document.fonts.ready;
        }

        // 7️⃣ Slide curtain UP — reveal the fully-rendered new page
        document.body.style.overflow = "";
        await controls.start({ y: "-100%", transition: slideTransition });
      } catch (err) {
        console.error("PageTransition error:", err);
        await controls.start({ y: "-100%", transition: slideTransition });
      } finally {
        document.body.style.overflow = "";
        setInteractive(false);
        setIsVisible(false);
        isTransitioning.current = false;
      }
    },
    [controls]
  );

  // ─── Click interception (capture phase) ─────────────────────────────
  useEffect(() => {
    const handleClick = (e) => {
      if (isTransitioning.current || isInitialLoad.current) return;

      const anchor = e.target.closest("a[href]");
      if (!anchor || !isInternalNavLink(anchor, e)) return;

      const href = anchor.getAttribute("href");

      // Resolve to absolute path
      const url = new URL(href, window.location.origin);
      const targetPath = url.pathname + url.search + url.hash;

      // Handle same-page navigation
      if (url.pathname === window.location.pathname) {
        if (url.hash) {
          const targetEl = document.querySelector(url.hash);
          if (targetEl) {
            e.preventDefault();
            e.stopPropagation();
            targetEl.scrollIntoView({ behavior: "smooth" });
          }
        }
        return;
      }

      // Intercept and run graceful curtain transition
      e.preventDefault();
      e.stopPropagation();

      runTransition(targetPath, url.hash);
    };

    document.addEventListener("click", handleClick, { capture: true });
    return () =>
      document.removeEventListener("click", handleClick, { capture: true });
  }, [runTransition]);

  // ─── Render ─────────────────────────────────────────────────────────
  return (
    <motion.div
      initial={{ y: "0%" }}
      animate={controls}
      className="fixed inset-0 z-[99999] flex items-center justify-center bg-[#165282]/80 backdrop-blur-[6px]"
      style={{
        willChange: "transform",
        pointerEvents: interactive ? "auto" : "none",
        visibility: isVisible ? "visible" : "hidden",
      }}
    >
      <div className="relative flex flex-col items-center justify-center p-6">
        {/* Orange Logo Stencil with gentle, smooth pulsing */}
        <motion.img
          src="/images/logostencil-orange.svg"
          alt="CrossWorld"
          className="w-28 h-28 sm:w-36 sm:h-36 md:w-40 md:h-40 object-contain select-none pointer-events-none drop-shadow-[0_4px_20px_rgba(3,44,72,0.3)] drop-shadow-[0_0_25px_rgba(241,95,34,0.45)]"
          animate={{
            opacity: [0.4, 1, 0.4],
            scale: [0.95, 1.03, 0.95],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      </div>
    </motion.div>
  );
}
