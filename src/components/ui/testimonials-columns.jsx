import React, { memo, useMemo, useState, useEffect } from "react";
import { motion } from "motion/react";
import { Star } from "lucide-react";

// Memoized testimonial card component
export const TestimonialCard = memo(({ testimonial }) => {
  const { text, name, role, country, rating, id, photo } = testimonial;
  
  return (
    <div
      className="p-8 rounded-2xl border border-border shadow-lg shadow-primary/10 w-full sm:max-w-xs bg-card hover:shadow-xl transition-shadow flex flex-col justify-between h-full"
      key={id}
    >
      {/* Stars */}
      <div className="flex gap-1 mb-4" dir="ltr">
        {Array.from({ length: 5 }).map((_, j) => (
          <Star
            key={j}
            className={`w-4 h-4 ${
              j < (rating || 5)
                ? "fill-accent text-accent"
                : "text-muted-foreground/20"
            }`}
          />
        ))}
      </div>

      {/* Text */}
      <div className="text-sm leading-relaxed text-muted-foreground mb-5" dir="rtl">
        "{text}"
      </div>

      {/* Author */}
      <div className="flex items-center gap-3" dir="rtl">
        {photo ? (
          <img 
            src={photo} 
            alt={name} 
            className="h-10 w-10 rounded-full object-cover shadow-lg"
          />
        ) : (
          <div className="h-10 w-10 rounded-full bg-gradient-to-br from-accent to-accent/70 flex items-center justify-center text-white text-sm font-bold shadow-lg">
            {name?.slice(0, 2)}
          </div>
        )}
        <div>
          <div className="font-medium tracking-tight leading-5 text-foreground">
            {name}
          </div>
          <div className="leading-5 opacity-60 tracking-tight text-sm mt-0.5">
            {role ? `${role} • ` : ''}{country}
          </div>
        </div>
      </div>
    </div>
  );
});

TestimonialCard.displayName = 'TestimonialCard';

export const TestimonialsColumn = memo(({ className, testimonials, duration = 10 }) => {
  const [isVisible, setIsVisible] = useState(false);

  // Intersection Observer to only animate when visible
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
      },
      { threshold: 0.1 }
    );

    const element = document.querySelector(`[data-testimonial-column="${duration}"]`);
    if (element) {
      observer.observe(element);
    }

    return () => observer.disconnect();
  }, [duration]);

  // Memoize duplicated testimonials array
  const duplicatedTestimonials = useMemo(() => {
    return [...testimonials, ...testimonials]; // Only duplicate once
  }, [testimonials]);

  return (
    <div className={className} data-testimonial-column={duration}>
      <motion.div
        animate={isVisible ? {
          translateY: "-50%",
        } : {}}
        transition={{
          duration: duration,
          repeat: isVisible ? Infinity : 0,
          ease: "linear",
          repeatType: "loop",
        }}
        className="flex flex-col gap-6 pb-6 bg-background"
        style={{
          willChange: isVisible ? 'transform' : 'auto', // Optimize for animations
          contain: 'layout style paint', // CSS containment
        }}
      >
        {duplicatedTestimonials.map((testimonial, index) => (
          <TestimonialCard 
            key={`${testimonial.id}-${index}`} 
            testimonial={testimonial} 
          />
        ))}
      </motion.div>
    </div>
  );
});

TestimonialsColumn.displayName = 'TestimonialsColumn';
