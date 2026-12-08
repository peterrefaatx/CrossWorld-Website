import { useEffect, useRef } from "react";

function findClosestHorizontalScroller(el, rootEl) {
  let curr = el;
  while (curr && curr !== rootEl) {
    if (curr.nodeType === 1) {
      const style = window.getComputedStyle(curr);
      const canScrollX =
        (style.overflowX === "auto" || style.overflowX === "scroll") &&
        curr.scrollWidth > curr.clientWidth + 2;
      if (canScrollX) return true;
    }
    curr = curr.parentElement;
  }
  return false;
}

function findVerticalScroller(el, rootEl) {
  let curr = el;
  while (curr && curr !== rootEl) {
    if (curr.nodeType === 1) {
      const style = window.getComputedStyle(curr);
      const canScrollY =
        (style.overflowY === "auto" || style.overflowY === "scroll") &&
        curr.scrollHeight > curr.clientHeight + 2;
      if (canScrollY) return curr;
    }
    curr = curr.parentElement;
  }
  return null;
}

/**
 * Scroll-safe touch swipe hook for mobile Bottom Sheets, Side Drawers, and Fullscreen Edge-Back Overlays.
 * Uses direct GPU-composited transforms during drag so 60fps finger tracking causes zero React re-renders.
 *
 * Modes:
 * - "down":        Bottom sheets (swipe down from drag handle or when inner scrollTop <= 1)
 * - "drawer-left": Left-anchored drawers (swipe left to close)
 * - "drawer-right":Right-anchored drawers (swipe right to close)
 * - "edge-back":   Fullscreen mobile overlays (inward swipe from edge, RTL/LTR aware)
 */
export function useSwipeDismiss({
  enabled = true,
  direction = "down",
  isRtl = false,
  onDismiss,
  containerRef,
  backdropRef = null,
  threshold = 88,
  edgeZonePx = 42,
  maxWidthPx = null,
}) {
  const onDismissRef = useRef(onDismiss);
  onDismissRef.current = onDismiss;

  useEffect(() => {
    const el = containerRef?.current;
    if (!enabled || !el || typeof window === "undefined") {
      return undefined;
    }

    let tracking = false;
    let lockedAxis = null; // 'down' | 'horizontal' | 'rejected'
    let startX = 0;
    let startY = 0;
    let startTime = 0;
    let lastDx = 0;
    let lastDy = 0;
    let startedOnHandle = false;
    let scroller = null;
    let closingTimer = null;

    const resetStyles = (animate = false) => {
      if (!el) return;
      el.style.transition = animate ? "transform 210ms cubic-bezier(0.22, 1, 0.36, 1)" : "";
      el.style.transform = animate ? "translate3d(0, 0, 0)" : "";
      if (backdropRef?.current) {
        backdropRef.current.style.transition = animate ? "opacity 210ms ease-out" : "";
        backdropRef.current.style.opacity = "";
      }
      if (animate) {
        window.setTimeout(() => {
          if (el) {
            el.style.transition = "";
            el.style.transform = "";
          }
          if (backdropRef?.current) {
            backdropRef.current.style.transition = "";
          }
        }, 220);
      }
    };

    const onTouchStart = (e) => {
      if (maxWidthPx && window.innerWidth > maxWidthPx) {
        tracking = false;
        return;
      }
      if (e.touches.length !== 1) {
        tracking = false;
        return;
      }
      const target = e.target;
      if (
        target?.closest?.("input, textarea, select, [contenteditable='true'], [data-no-swipe]")
      ) {
        tracking = false;
        return;
      }

      const touch = e.touches[0];
      startX = touch.clientX;
      startY = touch.clientY;
      startTime = Date.now();
      lastDx = 0;
      lastDy = 0;
      lockedAxis = null;
      startedOnHandle = Boolean(target?.closest?.("[data-swipe-handle]"));

      if (direction === "edge-back") {
        const vw = window.innerWidth || document.documentElement.clientWidth || 390;
        const fromLeftEdge = startX <= edgeZonePx;
        const fromRightEdge = vw - startX <= edgeZonePx;
        // In RTL prefer right edge inward, also allow left edge fallback; reverse in LTR
        const validEdge = isRtl ? fromRightEdge || fromLeftEdge : fromLeftEdge || fromRightEdge;
        if (!validEdge || findClosestHorizontalScroller(target, el)) {
          tracking = false;
          return;
        }
      }

      if (direction === "down") {
        scroller = findVerticalScroller(target, el);
        if (!startedOnHandle && scroller && scroller.scrollTop > 2) {
          tracking = false;
          return;
        }
      }

      if (direction === "drawer-left" || direction === "drawer-right") {
        if (findClosestHorizontalScroller(target, el)) {
          tracking = false;
          return;
        }
      }

      tracking = true;
    };

    const onTouchMove = (e) => {
      if (!tracking || e.touches.length !== 1) return;
      const touch = e.touches[0];
      const dx = touch.clientX - startX;
      const dy = touch.clientY - startY;

      if (!lockedAxis) {
        if (Math.abs(dx) < 7 && Math.abs(dy) < 7) return;

        if (direction === "down") {
          const atScrollTop = startedOnHandle || !scroller || scroller.scrollTop <= 1;
          if (dy > 0 && atScrollTop && dy > Math.abs(dx) * 1.15) {
            lockedAxis = "down";
          } else {
            lockedAxis = "rejected";
            tracking = false;
            return;
          }
        } else if (direction === "drawer-left") {
          if (dx < 0 && Math.abs(dx) > Math.abs(dy) * 1.2) {
            lockedAxis = "horizontal";
          } else {
            lockedAxis = "rejected";
            tracking = false;
            return;
          }
        } else if (direction === "drawer-right") {
          if (dx > 0 && Math.abs(dx) > Math.abs(dy) * 1.2) {
            lockedAxis = "horizontal";
          } else {
            lockedAxis = "rejected";
            tracking = false;
            return;
          }
        } else if (direction === "edge-back") {
          const vw = window.innerWidth || 390;
          const startedRight = vw - startX <= edgeZonePx;
          const startedLeft = startX <= edgeZonePx;
          const validDir = (startedLeft && dx > 0) || (startedRight && dx < 0);
          if (validDir && Math.abs(dx) > Math.abs(dy) * 1.35) {
            lockedAxis = "horizontal";
          } else {
            lockedAxis = "rejected";
            tracking = false;
            return;
          }
        }
      }

      if (e.cancelable) e.preventDefault();

      el.style.transition = "none";
      if (direction === "down") {
        const offsetY = Math.max(0, dy);
        lastDy = offsetY;
        el.style.transform = `translate3d(0, ${offsetY}px, 0)`;
        if (backdropRef?.current) {
          backdropRef.current.style.transition = "none";
          backdropRef.current.style.opacity = String(Math.max(0.15, 1 - offsetY / 320));
        }
      } else if (direction === "drawer-left") {
        const offsetX = Math.min(0, dx);
        lastDx = offsetX;
        el.style.transform = `translate3d(${offsetX}px, 0, 0)`;
        if (backdropRef?.current) {
          backdropRef.current.style.transition = "none";
          backdropRef.current.style.opacity = String(Math.max(0.15, 1 - Math.abs(offsetX) / 280));
        }
      } else if (direction === "drawer-right") {
        const offsetX = Math.max(0, dx);
        lastDx = offsetX;
        el.style.transform = `translate3d(${offsetX}px, 0, 0)`;
        if (backdropRef?.current) {
          backdropRef.current.style.transition = "none";
          backdropRef.current.style.opacity = String(Math.max(0.15, 1 - offsetX / 280));
        }
      } else if (direction === "edge-back") {
        lastDx = dx;
        el.style.transform = `translate3d(${dx * 0.85}px, 0, 0)`;
      }
    };

    const onTouchEnd = () => {
      if (!tracking) return;
      tracking = false;
      const elapsed = Math.max(1, Date.now() - startTime);

      if (lockedAxis === "down") {
        const velocity = lastDy / elapsed;
        if (lastDy > threshold || (lastDy > 36 && velocity > 0.45)) {
          el.style.transition = "transform 170ms cubic-bezier(0.4, 0, 1, 1)";
          el.style.transform = "translate3d(0, 100%, 0)";
          if (backdropRef?.current) {
            backdropRef.current.style.transition = "opacity 170ms ease-out";
            backdropRef.current.style.opacity = "0";
          }
          closingTimer = window.setTimeout(() => {
            el.style.transition = "";
            el.style.transform = "";
            if (backdropRef?.current) {
              backdropRef.current.style.transition = "";
              backdropRef.current.style.opacity = "";
            }
            onDismissRef.current?.();
          }, 160);
          return;
        }
        resetStyles(true);
        return;
      }

      if (lockedAxis === "horizontal") {
        const dist = Math.abs(lastDx);
        const velocity = dist / elapsed;
        if (dist > threshold || (dist > 36 && velocity > 0.45)) {
          const exitX = lastDx < 0 ? "-100%" : "100%";
          el.style.transition = "transform 170ms cubic-bezier(0.4, 0, 1, 1)";
          el.style.transform = `translate3d(${exitX}, 0, 0)`;
          if (backdropRef?.current) {
            backdropRef.current.style.transition = "opacity 170ms ease-out";
            backdropRef.current.style.opacity = "0";
          }
          closingTimer = window.setTimeout(() => {
            el.style.transition = "";
            el.style.transform = "";
            onDismissRef.current?.();
          }, 160);
          return;
        }
        resetStyles(true);
      }
    };

    el.addEventListener("touchstart", onTouchStart, { passive: true });
    el.addEventListener("touchmove", onTouchMove, { passive: false });
    el.addEventListener("touchend", onTouchEnd, { passive: true });
    el.addEventListener("touchcancel", onTouchEnd, { passive: true });

    return () => {
      if (closingTimer) window.clearTimeout(closingTimer);
      el.removeEventListener("touchstart", onTouchStart);
      el.removeEventListener("touchmove", onTouchMove);
      el.removeEventListener("touchend", onTouchEnd);
      el.removeEventListener("touchcancel", onTouchEnd);
      resetStyles(false);
    };
  }, [enabled, direction, isRtl, containerRef, backdropRef, threshold, edgeZonePx, maxWidthPx]);
}
