import { useState, useEffect, useLayoutEffect, useRef, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";

/**
 * PageTransition — Frosted-navy (#032C48/75) editorial curtain.
 *
 * - Initial page load renders immediately without blocking LCP.
 * - Choreographed 3-phase motion (enter 360ms -> brief 160ms hold -> exit 340ms)
 *   with staggered stencil reveal/fade and a 1px saffron leading edge.
 * - Never blocks on images, fonts, or video; waits only for pending lazy chunks.
 * - Never calls stopPropagation(), so drawers and mega menus close normally.
 * - Honors prefers-reduced-motion by navigating immediately with no curtain.
 */

const ENTER_MS = 360;
const MIN_HOLD_MS = 160;
const EXIT_MS = 340;
const CHUNK_POLL_MS = 25;
const CHUNK_MAX_ATTEMPTS = 120; // 3s safety ceiling
const CURTAIN_EASE = "cubic-bezier(0.76, 0, 0.24, 1)";

const isInternalRoute = (pathname = "") =>
  pathname.startsWith("/islamworld") ||
  pathname.startsWith("/team") ||
  pathname.startsWith("/datacenter");

function prefersReducedMotion() {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  try {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return false;
  }
}

function isInternalNavLink(anchor, e) {
  const rawHref = anchor.getAttribute("href");
  if (!rawHref) return null;
  if (
    rawHref.startsWith("#") ||
    rawHref.startsWith("//") ||
    rawHref.startsWith("mailto:") ||
    rawHref.startsWith("tel:") ||
    rawHref.startsWith("blob:") ||
    rawHref.startsWith("javascript:")
  ) {
    return null;
  }
  if (anchor.target === "_blank" || anchor.hasAttribute("download")) return null;
  if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button !== 0) return null;

  let url;
  try {
    url = new URL(rawHref, window.location.origin);
  } catch {
    return null;
  }
  if (url.origin !== window.location.origin) return null;
  if (isInternalRoute(url.pathname)) return null;

  return url;
}

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function PageTransitionController() {
  const navigate = useNavigate();
  const location = useLocation();
  const navigateRef = useRef(navigate);
  const locationRef = useRef(location);
  const isTransitioning = useRef(false);
  // phase: "idle" | "pre" | "cover" | "exit"
  const [phase, setPhase] = useState("idle");

  useEffect(() => {
    navigateRef.current = navigate;
  }, [navigate]);

  useLayoutEffect(() => {
    locationRef.current = location;
  }, [location]);

  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    const handlePopState = () => {
      isTransitioning.current = false;
      setPhase("idle");
    };
    window.addEventListener("popstate", handlePopState);
    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, []);

  const runTransition = useCallback(async (targetPath, targetHash) => {
    if (isTransitioning.current) return;
    isTransitioning.current = true;

    try {
      setPhase("pre");

      // Commit initial off-screen frame before sweeping down
      await new Promise((r) => requestAnimationFrame(r));
      await new Promise((r) => requestAnimationFrame(r));

      setPhase("cover");
      // Wait one frame for the cover transition to begin so navigation never fires early
      await new Promise((r) => requestAnimationFrame(r));
      await wait(ENTER_MS + 40);

      const holdStart = performance.now();
      const prevLocationKey = locationRef.current.key;
      navigateRef.current(targetPath);

      // v7_startTransition keeps the old page mounted (without rendering Suspense
      // fallbacks) while a lazy chunk loads, so wait for location.key to commit too.
      let attempts = 0;
      while (
        (locationRef.current.key === prevLocationKey ||
          document.querySelector('[data-page-loading="true"]')) &&
        attempts < CHUNK_MAX_ATTEMPTS
      ) {
        await wait(CHUNK_POLL_MS);
        attempts++;
      }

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

      // Let the committed new page settle and paint behind the curtain before lifting
      await new Promise((r) => requestAnimationFrame(r));
      await new Promise((r) => requestAnimationFrame(r));

      const elapsed = performance.now() - holdStart;
      if (elapsed < MIN_HOLD_MS) {
        await wait(MIN_HOLD_MS - elapsed);
      }

      setPhase("exit");
      await new Promise((r) => requestAnimationFrame(r));
      await wait(EXIT_MS + 40);
    } catch {
      setPhase("exit");
    } finally {
      setPhase("idle");
      isTransitioning.current = false;
    }
  }, []);

  useEffect(() => {
    const handleClick = (e) => {
      if (isTransitioning.current) return;
      const anchor = e.target.closest("a[href]");
      if (!anchor) return;

      const url = isInternalNavLink(anchor, e);
      if (!url) return;

      if (url.pathname === window.location.pathname && url.search === window.location.search) {
        if (url.hash) {
          const targetEl = document.querySelector(url.hash);
          if (targetEl) {
            e.preventDefault();
            targetEl.scrollIntoView({ behavior: "smooth" });
          }
        }
        return;
      }

      if (prefersReducedMotion()) return;

      e.preventDefault();
      runTransition(url.pathname + url.search + url.hash, url.hash);
    };

    document.addEventListener("click", handleClick, { capture: true });
    return () => document.removeEventListener("click", handleClick, { capture: true });
  }, [runTransition]);

  if (phase === "idle") return null;

  const isCovered = phase === "cover";
  const isExiting = phase === "exit";

  return (
    <div
      data-page-curtain="true"
      className="fixed inset-0 z-[99999] flex items-center justify-center bg-[#032C48]/75 backdrop-blur-md"
      style={{
        transform: isCovered ? "translate3d(0, 0%, 0)" : "translate3d(0, -100%, 0)",
        transition:
          phase === "pre"
            ? "none"
            : `transform ${isExiting ? EXIT_MS : ENTER_MS}ms ${CURTAIN_EASE}`,
        willChange: "transform",
        pointerEvents: isCovered ? "auto" : "none",
      }}
      aria-hidden="true"
    >
      {/* Subtle 1px saffron hairline gliding along the curtain's leading edge */}
      <div
        className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#F15F22]/80 to-transparent pointer-events-none"
        style={{
          opacity: isCovered ? 1 : 0.4,
          transition: `opacity ${isExiting ? 200 : 320}ms ease-out`,
        }}
      />

      {/* Staggered editorial stencil reveal */}
      <img
        src="/images/logostencil-orange.svg"
        alt=""
        width="144"
        height="144"
        className="w-28 h-28 sm:w-36 sm:h-36 object-contain select-none pointer-events-none"
        style={{
          opacity: isCovered ? 0.96 : 0,
          transform: isCovered
            ? "translate3d(0, 0, 0) scale(1)"
            : isExiting
            ? "translate3d(0, -10px, 0) scale(0.96)"
            : "translate3d(0, 14px, 0) scale(0.92)",
          transition: isExiting
            ? "opacity 160ms ease-in, transform 200ms ease-in"
            : "opacity 280ms ease-out 100ms, transform 360ms cubic-bezier(0.22, 1, 0.36, 1) 80ms",
        }}
      />
    </div>
  );
}

export default function PageTransition() {
  const location = useLocation();
  if (isInternalRoute(location.pathname)) {
    return null;
  }
  return <PageTransitionController />;
}
