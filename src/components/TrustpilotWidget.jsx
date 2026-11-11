import React, { useEffect, useRef } from "react";

const TRUSTPILOT_SCRIPT_SRC = "https://widget.trustpilot.com/bootstrap/v5/tp.widget.bootstrap.min.js";
let trustpilotScriptPromise = null;

function ensureTrustpilotScript() {
  if (typeof window === "undefined") return Promise.resolve();
  if (window.Trustpilot) return Promise.resolve();
  if (trustpilotScriptPromise) return trustpilotScriptPromise;

  trustpilotScriptPromise = new Promise((resolve) => {
    const existing = document.querySelector(`script[src*="widget.trustpilot.com/bootstrap"]`);
    if (existing) {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", () => resolve(), { once: true });
      return;
    }

    const script = document.createElement("script");
    script.src = TRUSTPILOT_SCRIPT_SRC;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => resolve();
    document.head.appendChild(script);
  });

  return trustpilotScriptPromise;
}

/**
 * TrustpilotWidget Component
 * Lazily loads Trustpilot bootstrap script only when scrolled near the viewport,
 * preventing early forced reflows and third-party overhead on initial page paint.
 */
export default function TrustpilotWidget({
  templateId = "56278e9abfbbba0bdcd568bc",
  businessUnitId = "6acd1eeb5e4dbaa6901a9b5c",
  token = "f86a799c-32af-4847-9e83-c0b6e04b23fa",
  locale = "en-US",
  height = "52px",
  width = "100%",
  className = "",
  style = {},
}) {
  const widgetRef = useRef(null);

  useEffect(() => {
    let cancelled = false;

    const loadAndInit = async () => {
      await ensureTrustpilotScript();
      if (!cancelled && window.Trustpilot && widgetRef.current) {
        window.Trustpilot.loadFromElement(widgetRef.current, true);
      }
    };

    if (typeof IntersectionObserver === "undefined" || !widgetRef.current) {
      loadAndInit();
      return () => {
        cancelled = true;
      };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          observer.disconnect();
          loadAndInit();
        }
      },
      { rootMargin: "300px 0px", threshold: 0.01 }
    );

    observer.observe(widgetRef.current);
    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [templateId, businessUnitId, token, locale]);

  return (
    <>
      <style>{`
        .trustpilot-widget,
        .trustpilot-widget iframe {
          background-color: transparent !important;
          color-scheme: light !important;
        }
      `}</style>
      <div
        ref={widgetRef}
        className={`trustpilot-widget ${className}`}
        data-locale={locale}
        data-template-id={templateId}
        data-businessunit-id={businessUnitId}
        data-token={token}
        data-style-height={height}
        data-style-width={width}
        data-theme="light"
        style={{ backgroundColor: "transparent", minHeight: height, ...style }}
      >
        <a
          href="https://www.trustpilot.com/review/crossworldspain.com"
          target="_blank"
          rel="noopener noreferrer"
        >
          Trustpilot
        </a>
      </div>
    </>
  );
}
