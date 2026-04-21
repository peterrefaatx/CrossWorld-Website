import { useEffect, useRef } from 'react';

export const LivingOrigamiBg = () => {
  const containerRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const circles = [];
    
    // Create 2 huge circles
    const positions = [
      { x: '20%', y: '30%' },
      { x: '70%', y: '60%' }
    ];

    positions.forEach((pos, i) => {
      const circle = document.createElement('div');
      circle.style.position = 'absolute';
      circle.style.width = '400px';
      circle.style.height = '400px';
      circle.style.background = 'radial-gradient(circle, rgba(59, 130, 246, 0.15), rgba(59, 130, 246, 0.05))';
      circle.style.borderRadius = '50%';
      circle.style.boxShadow = '0 0 100px rgba(59, 130, 246, 0.3)';
      circle.style.left = pos.x;
      circle.style.top = pos.y;
      circle.style.transform = 'translate(-50%, -50%)';
      circle.style.pointerEvents = 'none';
      circle.style.filter = 'blur(40px)';
      
      containerRef.current.appendChild(circle);
      circles.push(circle);

      // Animate floating in place
      animateFloat(circle, i);
    });

    function animateFloat(circle, index) {
      const startTime = Date.now();
      const duration = 8000 + index * 2000; // Different speeds
      const amplitude = 30; // Movement range
      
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
