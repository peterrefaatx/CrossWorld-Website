import { useEffect, useRef, useState, memo } from 'react';

export const LivingOrigamiBgLarge = memo(() => {
  const containerRef = useRef(null);
  const [isVisible, setIsVisible] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const rafRef = useRef();

  useEffect(() => {
    // Check initial theme
    setIsDark(document.documentElement.classList.contains('dark'));
    
    // Watch for theme changes
    const observer = new MutationObserver(() => {
      setIsDark(document.documentElement.classList.contains('dark'));
    });
    
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class']
    });
    
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    // Intersection Observer to only animate when visible
    const observer = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { threshold: 0.1, rootMargin: '100px' }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => {
      observer.disconnect();
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  useEffect(() => {
    if (!containerRef.current || !isVisible) return;

    const circles = [];
    
    // Create 2 optimized circles
    const positions = [
      { x: '20%', y: '30%' },
      { x: '70%', y: '60%' }
    ];

    // Theme-aware colors - Light theme disabled, always use dark gradient
    const darkGradient = 'radial-gradient(circle, rgba(59, 130, 246, 0.15), rgba(59, 130, 246, 0.05))';

    positions.forEach((pos, i) => {
      const circle = document.createElement('div');
      circle.className = 'living-origami-circle-large';
      circle.style.cssText = `
        position: absolute;
        width: 600px;
        height: 600px;
        background: ${darkGradient};
        border-radius: 50%;
        left: ${pos.x};
        top: ${pos.y};
        transform: translate(-50%, -50%);
        pointer-events: none;
        filter: blur(60px);
        will-change: transform;
        transition: background 0.3s ease;
      `;
      
      containerRef.current.appendChild(circle);
      circles.push(circle);

      // Optimized animation with reduced frequency
      animateFloat(circle, i);
    });

    function animateFloat(circle, index) {
      const startTime = Date.now();
      const duration = 6000 + index * 2000;
      const amplitude = 40;
      let lastUpdate = 0;
      
      function animate(timestamp) {
        if (!isVisible) return;
        
        // Throttle to 30fps for better performance
        if (timestamp - lastUpdate < 33) {
          rafRef.current = requestAnimationFrame(animate);
          return;
        }
        lastUpdate = timestamp;
        
        const elapsed = Date.now() - startTime;
        const progress = (elapsed % duration) / duration;
        
        const x = Math.cos(progress * Math.PI * 2) * amplitude;
        const y = Math.sin(progress * Math.PI * 2) * amplitude;
        
        circle.style.transform = `translate(calc(-50% + ${x}px), calc(-50% + ${y}px))`;
        
        rafRef.current = requestAnimationFrame(animate);
      }
      
      rafRef.current = requestAnimationFrame(animate);
    }

    return () => {
      circles.forEach(circle => circle.remove());
    };
  }, [isVisible, isDark]);

  return (
    <div 
      ref={containerRef}
      className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none z-0"
      style={{ contain: 'layout style paint' }}
    />
  );
});

LivingOrigamiBgLarge.displayName = 'LivingOrigamiBgLarge';
