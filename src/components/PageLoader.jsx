import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

/**
 * Reusable StencilLoader component
 * Displays a low-blur slightly darker blue page with the orange logo stencil
 * in the center smoothly appearing and disappearing in an infinite loop,
 * revealing the first part of the page beneath the glassmorphic blur.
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

function PageLoader() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // 1. Force scroll to top so the first part of the page is always shown when refreshing
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    requestAnimationFrame(() => {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    });
    setTimeout(() => {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }, 50);
    setTimeout(() => {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }, 150);

    // Lock body scrolling during load
    document.body.style.overflow = "hidden";

    let isMounted = true;
    const startTime = Date.now();
    const minDisplayTime = 1300; // Allow the stencil animation to breathe gracefully

    const checkFullPageLoaded = async () => {
      try {
        // Wait for window load event if document is not yet complete
        if (document.readyState !== "complete") {
          await new Promise((resolve) => {
            window.addEventListener("load", resolve, { once: true });
          });
        }

        // Wait for all web fonts to load
        if (document.fonts && document.fonts.ready) {
          await document.fonts.ready;
        }

        // Wait for critical viewport images to finish loading
        const criticalImages = Array.from(document.images).slice(0, 8);
        if (criticalImages.length > 0) {
          await Promise.all(
            criticalImages.map((img) => {
              if (img.complete) return Promise.resolve();
              return new Promise((resolve) => {
                img.addEventListener("load", resolve, { once: true });
                img.addEventListener("error", resolve, { once: true });
              });
            })
          );
        }

        // Wait for any remaining time up to minDisplayTime
        const elapsed = Date.now() - startTime;
        const remaining = Math.max(0, minDisplayTime - elapsed);
        if (remaining > 0) {
          await new Promise((resolve) => setTimeout(resolve, remaining));
        }

        if (isMounted) {
          setIsLoading(false);
          document.body.style.overflow = "";
        }
      } catch {
        if (isMounted) {
          setIsLoading(false);
          document.body.style.overflow = "";
        }
      }
    };

    // Safety timeout to prevent permanent loading under bad network conditions (max 5s)
    const safetyTimeout = setTimeout(() => {
      if (isMounted) {
        setIsLoading(false);
        document.body.style.overflow = "";
      }
    }, 5000);

    checkFullPageLoaded();

    return () => {
      isMounted = false;
      document.body.style.overflow = "";
      clearTimeout(safetyTimeout);
    };
  }, []);

  return (
    <AnimatePresence>
      {isLoading && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, ease: "easeInOut" }}
          className="fixed inset-0 z-[99999] flex items-center justify-center bg-[#165282]/80 backdrop-blur-[6px]"
        >
          <div className="relative flex flex-col items-center justify-center p-6">
            {/* Orange Logo Stencil in the center appearing and disappearing */}
            <motion.img
              src="/images/logostencil-orange.svg"
              alt="CrossWorld"
              className="w-28 h-28 sm:w-36 sm:h-36 md:w-40 md:h-40 object-contain select-none pointer-events-none drop-shadow-[0_4px_20px_rgba(3,44,72,0.3)] drop-shadow-[0_0_25px_rgba(241,95,34,0.45)]"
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
      )}
    </AnimatePresence>
  );
}

export default PageLoader;
