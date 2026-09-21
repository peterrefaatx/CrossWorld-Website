import { useState, useEffect, useRef, useCallback } from "react";
import { motion, useAnimation } from "framer-motion";
import { useNavigate } from "react-router-dom";

/**
 * PageTransition — Curtain-style page loader
 *
 * Behaviour:
 *  • Initial load: curtain covers the viewport, waits for page to fully load
 *    (fonts, critical images), then slides UP to reveal the page.
 *  • Link click: intercepts internal <a> clicks in the capture phase,
 *    slides curtain DOWN over the *current* page, THEN navigates,
 *    waits for new page to fully render + load images, then slides UP.
 *
 * The curtain is semi-transparent with backdrop-blur so the page beneath
 * remains partially visible throughout the transition.
 */

const TRANSITION_DURATION = 0.6; // seconds per slide direction
const RENDER_SETTLE_DELAY = 400; // ms to let React render the new route
const IMAGE_LOAD_TIMEOUT = 2000; // ms max wait for viewport images
const MIN_INITIAL_DISPLAY = 1300; // ms minimum for initial loader breath
const SAFETY_TIMEOUT = 5000; // ms max wait for initial load

const slideTransition = {
  duration: TRANSITION_DURATION,
  ease: [0.4, 0, 0.2, 1], // Material Design standard easing
};

/**
 * Reusable StencilLoader component (unchanged from the original).
 * Displays the logo stencil loader for inline use.
 */
export function StencilLoader({ className = "", isFullScreen = true }) {
  return (
    <div
      className={`${
        isFullScreen
          ? "fixed inset-0 z-[99999] flex items-center justify-center bg-[#3B729A]/65 backdrop-blur-[5px]"
          : "w-full min-h-[50vh] flex items-center justify-center bg-[#3B729A]/50 backdrop-blur-[4px] rounded-[2px]"
      } ${className}`}
    >
      <div className="relative flex flex-col items-center justify-center p-6">
        <motion.img
          src="/images/logostencil-white.svg"
          alt="CrossWorld"
          className="w-28 h-28 sm:w-36 sm:h-36 md:w-40 md:h-40 object-contain select-none pointer-events-none drop-shadow-[0_4px_20px_rgba(3,44,72,0.3)] drop-shadow-[0_0_25px_rgba(255,255,255,0.4)]"
          animate={{
            opacity: [0, 1, 0],
            scale: [0.92, 1.04, 0.92],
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

/** Wait for all images currently inside the viewport to finish loading. */
function waitForViewportImages(timeoutMs = IMAGE_LOAD_TIMEOUT) {
  const images = Array.from(document.querySelectorAll("img"));
  const viewportImages = images.filter((img) => {
    const rect = img.getBoundingClientRect();
    return rect.top < window.innerHeight && rect.bottom > 0;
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

  // Hash-only (same-page scroll anchors like #services)
  if (href.startsWith("#")) return false;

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
  const controls = useAnimation();
  const navigate = useNavigate();
  const navigateRef = useRef(navigate);
  const isInitialLoad = useRef(true);
  const isTransitioning = useRef(false);
  const [interactive, setInteractive] = useState(true);

  // Keep navigate ref fresh across renders
  useEffect(() => {
    navigateRef.current = navigate;
  }, [navigate]);

  // ─── Initial page load ──────────────────────────────────────────────
  useEffect(() => {
    if (!isInitialLoad.current) return;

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
        // Wait for window load event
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
          if (isMounted) setInteractive(false);
        }
      } catch {
        if (isMounted) {
          isInitialLoad.current = false;
          document.body.style.overflow = "";
          await controls.start({ y: "-100%", transition: slideTransition });
          if (isMounted) setInteractive(false);
        }
      }
    };

    // Safety net
    const safetyTimer = setTimeout(async () => {
      if (isMounted && isInitialLoad.current) {
        isInitialLoad.current = false;
        document.body.style.overflow = "";
        await controls.start({ y: "-100%", transition: slideTransition });
        if (isMounted) setInteractive(false);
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
    async (targetPath) => {
      if (isTransitioning.current) return;
      isTransitioning.current = true;

      setInteractive(true);
      document.body.style.overflow = "hidden";

      // 1️⃣  Slide curtain DOWN — current page stays visible underneath
      await controls.start({ y: "0%", transition: slideTransition });

      // 2️⃣  Navigate NOW (page swaps under the fully-covering curtain)
      navigateRef.current(targetPath);

      // 3️⃣  Scroll to top while the curtain hides everything
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });

      // 4️⃣  Wait for the lazy component to mount and render
      await new Promise((r) => setTimeout(r, RENDER_SETTLE_DELAY));

      // 5️⃣  Wait for viewport images on the new page
      await waitForViewportImages();

      // 6️⃣  Wait for fonts (in case the new page loads different weights)
      if (document.fonts?.ready) {
        await document.fonts.ready;
      }

      // 7️⃣  Slide curtain UP — reveal the fully-loaded new page
      document.body.style.overflow = "";
      await controls.start({ y: "-100%", transition: slideTransition });

      setInteractive(false);
      isTransitioning.current = false;
    },
    [controls]
  );

  // ─── Click interception (capture phase) ─────────────────────────────
  //
  // We intercept clicks on <a> tags BEFORE React Router's <Link> handler
  // can fire, so the current page stays on screen while the curtain
  // slides down. Only then do we navigate programmatically.
  //
  useEffect(() => {
    const handleClick = (e) => {
      if (isTransitioning.current || isInitialLoad.current) return;

      const anchor = e.target.closest("a[href]");
      if (!anchor || !isInternalNavLink(anchor, e)) return;

      const href = anchor.getAttribute("href");

      // Resolve to absolute path
      const url = new URL(href, window.location.origin);
      const targetPath = url.pathname + url.search + url.hash;

      // Skip if same page (pathname didn't change)
      if (url.pathname === window.location.pathname) return;

      // ✅ Intercept — prevent default browser navigation AND
      //    React Router's synthetic onClick from firing.
      e.preventDefault();
      e.stopPropagation();

      runTransition(targetPath);
    };

    // capture: true → fires before React's event system
    document.addEventListener("click", handleClick, { capture: true });
    return () =>
      document.removeEventListener("click", handleClick, { capture: true });
  }, [runTransition]);

  // ─── Render ─────────────────────────────────────────────────────────
  return (
    <motion.div
      initial={{ y: "0%" }}
      animate={controls}
      className="fixed inset-0 z-[99999] flex items-center justify-center bg-[#3B729A]/65 backdrop-blur-[5px]"
      style={{
        willChange: "transform",
        pointerEvents: interactive ? "auto" : "none",
      }}
    >
      <div className="relative flex flex-col items-center justify-center p-6">
        {/* White Logo Stencil — pulsing in / out */}
        <motion.img
          src="/images/logostencil-white.svg"
          alt="CrossWorld"
          className="w-28 h-28 sm:w-36 sm:h-36 md:w-40 md:h-40 object-contain select-none pointer-events-none drop-shadow-[0_4px_20px_rgba(3,44,72,0.3)] drop-shadow-[0_0_25px_rgba(255,255,255,0.4)]"
          animate={{
            opacity: [0, 1, 0],
            scale: [0.92, 1.04, 0.92],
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
