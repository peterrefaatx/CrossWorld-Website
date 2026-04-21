import React, { useEffect, useRef } from "react";

export const AnimatedButton = ({ children, href, className = "" }) => {
  const glowRef = useRef(null);

  useEffect(() => {
    const glow = glowRef.current;
    if (!glow) return;

    const onMove = (e) => {
      const x = (e.clientX / window.innerWidth) * 100;
      const y = (e.clientY / window.innerHeight) * 100;
      glow.style.transform = `translate(-${50 - (x - 50) / 8}%, -${50 - (y - 50) / 8}%)`;
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  return (
    <div>
      <style>{`
        @keyframes fastPulse {
          0%, 100% { opacity: 0.3; }
          50% { opacity: 0.5; }
        }
      `}</style>
      <div className="relative inline-flex items-center justify-center group">
        <div
          ref={glowRef}
          className="pointer-events-none absolute w-[180%] h-[180%] rounded-full bg-gradient-to-r from-blue-900 via-blue-800 to-cyan-900 blur-2xl opacity-30"
          style={{
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            transition: "transform 100ms ease-out",
            animation: "fastPulse 4s ease-in-out infinite",
            willChange: "transform"
          }}
        />
        <a
          role="button"
          className={`relative inline-flex items-center justify-center gap-2 rounded-xl bg-white/10 px-6 py-3 text-sm font-medium text-white backdrop-blur-md border border-white/20 transition-all duration-200 hover:bg-white/20 hover:border-white/30 focus:outline-none focus:ring-2 focus:ring-white/40 ${className}`}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
        >
          {children}
        </a>
      </div>
    </div>
  );
};
