import { useEffect } from "react";

let activeLockCount = 0;
let savedStyles = null;
let savedScrollY = 0;

/**
 * Reference-counted scroll lock for modals, dropdown portals, drawers, bottom sheets,
 * and mobile fullscreen overlays. Prevents scroll-chaining and freezes on mobile viewports.
 */
export function useBodyScrollLock(locked, maxWidthPx = null) {
  useEffect(() => {
    if (!locked || typeof document === "undefined" || typeof window === "undefined") {
      return undefined;
    }

    let isCurrentlyLocked = false;

    const acquire = () => {
      if (isCurrentlyLocked) return;
      const html = document.documentElement;
      const body = document.body;
      if (activeLockCount === 0) {
        savedScrollY = window.scrollY || window.pageYOffset || 0;
        const isMobileViewport = window.innerWidth < 1024;
        savedStyles = {
          isMobileViewport,
          htmlOverflow: html.style.overflow,
          htmlOverscroll: html.style.overscrollBehavior,
          bodyOverflow: body.style.overflow,
          bodyOverscroll: body.style.overscrollBehavior,
          bodyPosition: body.style.position,
          bodyTop: body.style.top,
          bodyLeft: body.style.left,
          bodyRight: body.style.right,
          bodyWidth: body.style.width,
        };
        html.style.overflow = "hidden";
        html.style.overscrollBehavior = "none";
        body.style.overflow = "hidden";
        body.style.overscrollBehavior = "none";
        if (isMobileViewport) {
          body.style.position = "fixed";
          body.style.top = `-${savedScrollY}px`;
          body.style.left = "0";
          body.style.right = "0";
          body.style.width = "100%";
        }
      }
      activeLockCount += 1;
      isCurrentlyLocked = true;
    };

    const release = () => {
      if (!isCurrentlyLocked) return;
      activeLockCount = Math.max(0, activeLockCount - 1);
      isCurrentlyLocked = false;
      if (activeLockCount === 0 && savedStyles) {
        const html = document.documentElement;
        const body = document.body;
        const wasMobile = savedStyles.isMobileViewport;
        html.style.overflow = savedStyles.htmlOverflow;
        html.style.overscrollBehavior = savedStyles.htmlOverscroll;
        body.style.overflow = savedStyles.bodyOverflow;
        body.style.overscrollBehavior = savedStyles.bodyOverscroll;
        if (wasMobile) {
          body.style.position = savedStyles.bodyPosition;
          body.style.top = savedStyles.bodyTop;
          body.style.left = savedStyles.bodyLeft;
          body.style.right = savedStyles.bodyRight;
          body.style.width = savedStyles.bodyWidth;
          window.scrollTo({ top: savedScrollY, left: 0, behavior: "instant" });
        }
        savedStyles = null;
      }
    };

    const syncViewport = () => {
      if (maxWidthPx && window.innerWidth > maxWidthPx) {
        release();
      } else {
        acquire();
      }
    };

    syncViewport();
    if (maxWidthPx) {
      window.addEventListener("resize", syncViewport);
    }

    return () => {
      if (maxWidthPx) {
        window.removeEventListener("resize", syncViewport);
      }
      release();
    };
  }, [locked, maxWidthPx]);
}
