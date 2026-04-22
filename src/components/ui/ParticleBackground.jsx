import { useEffect, useRef, useState, useCallback } from 'react';

const ParticleBackground = ({ imageUrl = '/images/headerhome.jpg', intensity = 'medium' }) => {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const particlesRef = useRef([]);
  const mouseRef = useRef({ x: -1000, y: -1000, isActive: false });
  const frameIdRef = useRef(0);

  // Intensity settings
  const intensityConfig = {
    low: { density: 0.00008, mouseRadius: 120, repulsion: 0.8 },
    medium: { density: 0.00012, mouseRadius: 150, repulsion: 1.0 },
    high: { density: 0.00015, mouseRadius: 180, repulsion: 1.2 }
  };

  const config = intensityConfig[intensity] || intensityConfig.medium;

  // Initialize particles
  const initParticles = useCallback((width, height) => {
    const particleCount = Math.floor(width * height * config.density);
    const newParticles = [];

    for (let i = 0; i < particleCount; i++) {
      const x = Math.random() * width;
      const y = Math.random() * height;
      newParticles.push({
        x,
        y,
        originX: x,
        originY: y,
        vx: 0,
        vy: 0,
        size: Math.random() * 1.5 + 0.5,
        color: Math.random() > 0.85 ? 'rgba(234, 88, 12, 0.8)' : 'rgba(255, 255, 255, 0.6)',
      });
    }

    particlesRef.current = newParticles;
  }, [config.density]);

  // Animation loop
  const animate = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const particles = particlesRef.current;
    const mouse = mouseRef.current;

    // Update and draw particles
    particles.forEach(p => {
      // Mouse interaction
      const dx = mouse.x - p.x;
      const dy = mouse.y - p.y;
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (mouse.isActive && distance < config.mouseRadius) {
        const force = (config.mouseRadius - distance) / config.mouseRadius;
        const repulsion = force * config.repulsion;
        p.vx -= (dx / distance) * repulsion * 3;
        p.vy -= (dy / distance) * repulsion * 3;
      }

      // Spring back to origin
      const springDx = p.originX - p.x;
      const springDy = p.originY - p.y;
      p.vx += springDx * 0.05;
      p.vy += springDy * 0.05;

      // Apply damping
      p.vx *= 0.92;
      p.vy *= 0.92;

      // Update position
      p.x += p.vx;
      p.y += p.vy;

      // Draw particle
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.fill();
    });

    frameIdRef.current = requestAnimationFrame(animate);
  }, [config.mouseRadius, config.repulsion]);

  // Handle resize
  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current && canvasRef.current) {
        const { width, height } = containerRef.current.getBoundingClientRect();
        const dpr = window.devicePixelRatio || 1;

        canvasRef.current.width = width * dpr;
        canvasRef.current.height = height * dpr;
        canvasRef.current.style.width = `${width}px`;
        canvasRef.current.style.height = `${height}px`;

        const ctx = canvasRef.current.getContext('2d');
        if (ctx) ctx.scale(dpr, dpr);

        initParticles(width, height);
      }
    };

    window.addEventListener('resize', handleResize);
    handleResize();

    return () => window.removeEventListener('resize', handleResize);
  }, [initParticles]);

  // Start animation
  useEffect(() => {
    frameIdRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frameIdRef.current);
  }, [animate]);

  // Mouse handlers
  const handleMouseMove = (e) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    mouseRef.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      isActive: true,
    };
  };

  const handleMouseLeave = () => {
    mouseRef.current.isActive = false;
  };

  return (
    <div 
      ref={containerRef} 
      className="absolute inset-0 z-0 overflow-hidden"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {/* Background Image */}
      <img
        src={imageUrl}
        alt="Background"
        className="absolute inset-0 w-full h-full object-cover"
        loading="eager"
      />
      
      {/* Dark overlay */}
      <div className="absolute inset-0 bg-background/80" />
      
      {/* Particle canvas */}
      <canvas 
        ref={canvasRef} 
        className="absolute inset-0 w-full h-full" 
      />
      
      {/* Gradient overlay for depth */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/20 to-background/60" />
    </div>
  );
};

export default ParticleBackground;
