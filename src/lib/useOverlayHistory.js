import { useEffect, useRef } from "react";

let seq = 0;
const overlayStack = [];
const browserPoppedTokens = new Set();
let popstateBound = false;

function ensurePopstateListener() {
  if (popstateBound || typeof window === "undefined") return;
  popstateBound = true;
  window.addEventListener("popstate", () => {
    if (overlayStack.length === 0) return;
    const currentHistToken = window.history.state?.__cwOverlayToken;
    const topEntry = overlayStack[overlayStack.length - 1];
    if (topEntry && topEntry.token !== currentHistToken) {
      overlayStack.pop();
      browserPoppedTokens.add(topEntry.token);
      try {
        topEntry.onBackRef.current?.();
      } catch {
        // Ignore handler errors during unmount races
      }
    }
  });
}

function popEntryFromStack(token) {
  const idx = overlayStack.findIndex((entry) => entry.token === token);
  if (idx !== -1) {
    overlayStack.splice(idx, 1);
  }
}

/**
 * Integrates modals, drawers, bottom sheets, fullscreen mobile overlays, and multi-step flows
 * with the browser / Android / iOS hardware Back stack via a LIFO overlay token stack.
 *
 * @param {boolean|number} activeOrDepth  Boolean (open state) or integer depth (0 = closed, 1+ = stacked steps)
 * @param {Function} onBack               Called when hardware/browser Back pops the topmost layer
 */
export function useOverlayHistory(activeOrDepth, onBack) {
  const targetDepth =
    typeof activeOrDepth === "boolean"
      ? activeOrDepth
        ? 1
        : 0
      : Math.max(0, Math.floor(Number(activeOrDepth) || 0));

  const onBackRef = useRef(onBack);
  onBackRef.current = onBack;
  const pushedTokensRef = useRef([]);

  useEffect(() => {
    if (typeof window === "undefined" || !window.history?.pushState) {
      return undefined;
    }
    ensurePopstateListener();

    const pushed = pushedTokensRef.current;

    // Push synthetic history entries when depth increases
    while (pushed.length < targetDepth) {
      const token = `cw_ov_${++seq}`;
      const prevState =
        window.history.state && typeof window.history.state === "object"
          ? window.history.state
          : {};
      try {
        window.history.pushState({ ...prevState, __cwOverlayToken: token }, "");
        overlayStack.push({ token, onBackRef });
        pushed.push(token);
      } catch {
        break;
      }
    }

    // Pop synthetic history entries when depth decreases programmatically (via UI Back / X / Swipe / Esc)
    if (pushed.length > targetDepth) {
      const removed = pushed.splice(targetDepth);
      let browserAlreadyPopped = 0;
      let needsHistoryGo = 0;
      const topRemovedToken = removed[removed.length - 1];
      const currentHistToken = window.history.state?.__cwOverlayToken;

      for (const t of removed) {
        if (browserPoppedTokens.has(t)) {
          browserPoppedTokens.delete(t);
          browserAlreadyPopped += 1;
        } else {
          popEntryFromStack(t);
          needsHistoryGo += 1;
        }
      }

      if (
        needsHistoryGo > 0 &&
        browserAlreadyPopped === 0 &&
        currentHistToken === topRemovedToken
      ) {
        try {
          window.history.go(-needsHistoryGo);
        } catch {
          // Safe no-op in restricted webviews
        }
      }
    }

    return undefined;
  }, [targetDepth]);

  // Cleanup any remaining tokens on unmount (preserving route navigation if React Router changed state)
  useEffect(() => {
    return () => {
      if (typeof window === "undefined") return;
      const pushed = pushedTokensRef.current;
      if (pushed.length === 0) return;

      const remaining = pushed.splice(0);
      const topToken = remaining[remaining.length - 1];
      const currentHistToken = window.history.state?.__cwOverlayToken;
      let needsHistoryGo = 0;

      for (const t of remaining) {
        if (browserPoppedTokens.has(t)) {
          browserPoppedTokens.delete(t);
        } else {
          popEntryFromStack(t);
          needsHistoryGo += 1;
        }
      }

      if (needsHistoryGo > 0 && currentHistToken === topToken) {
        try {
          window.history.go(-needsHistoryGo);
        } catch {
          // Safe no-op
        }
      }
    };
  }, []);
}
