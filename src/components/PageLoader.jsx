import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslation } from 'react-i18next';

function PageLoader() {
  const { t } = useTranslation();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Maximum timeout to prevent infinite loading
    const maxTimeout = setTimeout(() => {
      setIsLoading(false);
    }, 3000); // Force hide after 3 seconds max

    // Wait for all resources to load
    const handleLoad = () => {
      // Add a small delay to ensure smooth transition
      setTimeout(() => {
        setIsLoading(false);
      }, 500);
    };

    if (document.readyState === "complete") {
      handleLoad();
    } else {
      window.addEventListener("load", handleLoad);
      
      // Also listen for DOMContentLoaded as a fallback
      if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => {
          setTimeout(() => {
            setIsLoading(false);
          }, 1000);
        });
      }
      
      return () => {
        window.removeEventListener("load", handleLoad);
        clearTimeout(maxTimeout);
      };
    }

    return () => clearTimeout(maxTimeout);
  }, []);

  return (
    <AnimatePresence>
      {isLoading && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
          className="fixed inset-0 z-[9999] bg-background flex items-center justify-center"
        >
          <div className="flex flex-col items-center gap-3">
            {/* Loading Spinner */}
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1, rotate: 360 }}
              transition={{ 
                scale: { duration: 0.3 },
                opacity: { duration: 0.3 },
                rotate: { duration: 1, repeat: Infinity, ease: "linear" }
              }}
              className="w-12 h-12 border-4 border-accent/20 border-t-accent rounded-full"
            />

            {/* Loading Text */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="text-sm text-white/60 font-medium"
            >
              {t('common.loading')}
            </motion.p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default PageLoader;
