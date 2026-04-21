import { useEffect, useRef } from 'react';

export const LivingOrigamiBgLarge = () => {
  const containerRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const circles = [];
    
    // Create 2 huge circles with larger size
    const positions = [
      { x: '20%', y: '30%' },
      { x: '70%', y: '60%' }
    ];

    positions.forEach((pos, i) => {
      const circle = document.createElement('div');
      circle.style.position = 'absolute';
      circle.style.width = '800px';
      circle.style.height = '800px';
      circle.style.background = 'radial-gradient(circle, rgba(59, 130, 246, 0.25), rgba(59, 130, 246, 0.08))';
      circle.style.borderRadius = '50%';
      circle.style.boxShadow = '0 0 200px rgba(59, 130, 246, 0.5)';
      circle.style.left = pos.x;
      circle.style.top = pos.y;
      circle.style.transform = 'translate(-50%, -50%)';
      circle.style.pointerEvents = 'none';
      circle.style.filter = 'blur(80px)';
      
      containerRef.current.appendChild(circle);
      circles.push(circle);

      // Animate floating in place
      animateFloat(circle, i);
    });

    function animateFloat(circle, index) {
      const startTime = Date.now();
      const duration = 4000 + index * 1000; // Faster speeds (4s and 5s)
      const amplitude = 60; // Larger movement range
      
      function animate() {
        const elapsed = Date.now() - startTime;
        const progress = (elapsed % duration) / duration;
        
        // Circular motion
        const x = Math.cos(progress * Math.PI * 2) * amplitude;
        const y = Math.sin(progress * Math.PI * 2) * amplitude;
        
        circle.style.transform = `translate(calc(-50% + ${x}px), calc(-50% + ${y}px))`;
        
        requestAnimationFrame(animate);
      }
      
      animate();
    }

    return () => {
      circles.forEach(circle => circle.remove());
    };
  }, []);

  return (
    <div 
      ref={containerRef}
      className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none z-0"
    />
  );
};
