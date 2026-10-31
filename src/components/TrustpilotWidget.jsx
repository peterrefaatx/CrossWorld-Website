import React, { useEffect, useRef } from "react";

/**
 * TrustpilotWidget Component
 * Automatically re-initializes Trustpilot widget on mount & route changes.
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
    const initWidget = () => {
      if (window.Trustpilot && widgetRef.current) {
        window.Trustpilot.loadFromElement(widgetRef.current, true);
        return true;
      }
      return false;
    };

    // Attempt immediate init if script is already cached/loaded
    if (!initWidget()) {
      // Poll briefly if bootstrap script is still downloading
      const interval = setInterval(() => {
        if (initWidget()) {
          clearInterval(interval);
        }
      }, 300);

      const timeout = setTimeout(() => clearInterval(interval), 5000);
      return () => {
        clearInterval(interval);
        clearTimeout(timeout);
      };
    }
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
