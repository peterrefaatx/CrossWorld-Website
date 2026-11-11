import React, { useEffect, useRef, useState } from "react";

/**
 * Lightweight GPU-composited scroll-reveal container replacing Framer Motion's whileInView.
 */
export function ScrollReveal({
  children,
  className = "",
  as: Tag = "div",
  delay = 0,
  y = 16,
  rootMargin = "120px 0px",
  style = {},
  ...props
}) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(() => {
    if (typeof window === "undefined") return true;
    if (typeof IntersectionObserver === "undefined") return true;
    return window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false;
  });

  useEffect(() => {
    if (visible || !ref.current || typeof IntersectionObserver === "undefined") return;

    const el = ref.current;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { rootMargin, threshold: 0.01 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [visible, rootMargin]);

  return (
    <Tag
      ref={ref}
      className={`transition-[opacity,transform] ease-out ${className}`}
      style={{
        transitionDuration: "400ms",
        opacity: visible ? 1 : 0,
        transform: visible ? "translate3d(0, 0, 0)" : `translate3d(0, ${y}px, 0)`,
        transitionDelay: delay ? `${delay}s` : undefined,
        ...style,
      }}
      {...props}
    >
      {children}
    </Tag>
  );
}

export default ScrollReveal;
