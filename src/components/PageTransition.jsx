import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";

/**
 * PageTransition — Curtain-style route transition manager for in-app navigation.
 *
 * Initial page entry renders immediately without blocking LCP/Speed Index.
 * In-app link clicks slide a lightweight CSS curtain down, swap routes, wait
 * briefly for viewport images/fonts, and slide back up cleanly.
 */

const TRANSITION_DURATION_MS = 500;
const IMAGE_LOAD_TIMEOUT = 1200;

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
        <img
          src="/images/logostencil-orange.svg"
          alt="CrossWorld"
          className="w-28 h-28 sm:w-36 sm:h-36 md:w-40 md:h-40 object-contain select-none pointer-events-none drop-shadow-[0_8px_20px_rgba(3,44,72,0.25)] animate-pulse"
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

  if (
    href.startsWith("http://") ||
    href.startsWith("https://") ||
    href.startsWith("mailto:") ||
    href.startsWith("tel:") ||
    href.startsWith("blob:") ||
    href === "#"
  ) {
    return false;
  }

  if (href.startsWith("#")) return false;
  if (
    href.startsWith("/islamworld") ||
    href.includes("/islamworld") ||
    href.startsWith("/team") ||
    href.includes("/team") ||
    href.startsWith("/datacenter") ||
    href.includes("/datacenter")
  ) {
    return false;
  }
  if (anchor.target === "_blank" || anchor.hasAttribute("download")) return false;
  if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button !== 0) return false;

  return true;
}

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// ─── Inner Controller (only mounted outside /islamworld admin routes) ────

function PageTransitionController() {
  const navigate = useNavigate();
  const navigateRef = useRef(navigate);
  const isTransitioning = useRef(false);
  const [isVisible, setIsVisible] = useState(false);
  const [curtainOpen, setCurtainOpen] = useState(false);

  useEffect(() => {
    navigateRef.current = navigate;
  }, [navigate]);

  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  const runTransition = useCallback(async (targetPath, targetHash) => {
    if (isTransitioning.current) return;
    isTransitioning.current = true;
    if (typeof window !== "undefined") {
      window.__cw_page_transition = true;
    }

    try {
      setIsVisible(true);
      document.body.style.overflow = "hidden";

      // Wait one frame so initial translateY(-100%) mounts before sliding down
      await new Promise((r) => requestAnimationFrame(r));
      await new Promise((r) => requestAnimationFrame(r));

      // 1. Slide curtain DOWN
      setCurtainOpen(true);
      await wait(TRANSITION_DURATION_MS);

      // 2. Navigate
      navigateRef.current(targetPath);

      // 3. Wait for React Router + lazy chunk
      await new Promise((r) => requestAnimationFrame(r));
      await wait(50);

      let attempts = 0;
      while (document.querySelector('[data-page-loading="true"]') && attempts < 60) {
        await wait(50);
        attempts++;
      }
      await wait(50);

      // 4. Scroll to top or hash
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

      // 5. Wait for viewport images & fonts
      await waitForViewportImages();
      if (document.fonts?.ready) {
        await document.fonts.ready;
      }

      // Wait for hero video if navigating to a page with hero media
      const heroVideo = document.querySelector('video[data-hero-video="true"]');
      if (heroVideo && heroVideo.readyState < 2) {
        await Promise.race([
          new Promise((resolve) => {
            heroVideo.addEventListener("loadeddata", resolve, { once: true });
            heroVideo.addEventListener("canplay", resolve, { once: true });
          }),
          wait(900),
        ]);
        heroVideo.play().catch(() => {});
      }

      // 6. Slide curtain UP
      document.body.style.overflow = "";
      setCurtainOpen(false);
      await wait(TRANSITION_DURATION_MS);
    } catch {
      setCurtainOpen(false);
    } finally {
      if (typeof window !== "undefined") {
        window.__cw_page_transition = false;
      }
      document.body.style.overflow = "";
      setIsVisible(false);
      isTransitioning.current = false;
    }
  }, []);

  useEffect(() => {
    const handleClick = (e) => {
      if (isTransitioning.current) return;

      const anchor = e.target.closest("a[href]");
      if (!anchor || !isInternalNavLink(anchor, e)) return;

      const href = anchor.getAttribute("href");
      const url = new URL(href, window.location.origin);
      const targetPath = url.pathname + url.search + url.hash;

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

      e.preventDefault();
      e.stopPropagation();
      runTransition(targetPath, url.hash);
    };

    document.addEventListener("click", handleClick, { capture: true });
    return () =>
      document.removeEventListener("click", handleClick, { capture: true });
  }, [runTransition]);

  if (!isVisible) return null;

  return (
    <div
      className="fixed inset-0 z-[99999] flex items-center justify-center bg-[#165282]/80 backdrop-blur-[6px]"
      style={{
        transform: curtainOpen ? "translate3d(0, 0%, 0)" : "translate3d(0, -100%, 0)",
        transition: `transform ${TRANSITION_DURATION_MS}ms cubic-bezier(0.32, 0.72, 0, 1)`,
        willChange: "transform",
        pointerEvents: curtainOpen ? "auto" : "none",
      }}
      aria-hidden="true"
    >
      <div className="relative flex flex-col items-center justify-center p-6">
        <img
          src="/images/logostencil-orange.svg"
          alt="CrossWorld"
          className="w-28 h-28 sm:w-36 sm:h-36 md:w-40 md:h-40 object-contain select-none pointer-events-none drop-shadow-[0_8px_20px_rgba(3,44,72,0.25)] animate-pulse"
        />
      </div>
    </div>
  );
}

// ─── Component ───────────────────────────────────────────────────────────

export default function PageTransition() {
  const location = useLocation();
  if (
    location.pathname.startsWith("/islamworld") ||
    location.pathname.startsWith("/team") ||
    location.pathname.startsWith("/datacenter")
  ) {
    return null;
  }
  return <PageTransitionController />;
}
