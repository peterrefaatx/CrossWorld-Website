import { motion } from "framer-motion";
import { useInView } from "framer-motion";
import { useRef } from "react";

// Optimized Animated Title Component with performance-focused animations
const AnimatedTitle = ({ 
  children, 
  className = "", 
  variant = "slide-up",
  delay = 0,
  stagger = false 
}) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { 
    once: true, 
    threshold: 0.1,
    margin: "-50px 0px"
  });

  // Ultra-fast animation variants for better performance
  const variants = {
    "slide-up": {
      hidden: { opacity: 0, y: 20 },
      visible: { 
        opacity: 1, 
        y: 0,
        transition: { 
          duration: 0.4, 
          delay,
          ease: "easeOut"
        }
      }
    },
    "slide-down": {
      hidden: { opacity: 0, y: -20 },
      visible: { 
        opacity: 1, 
        y: 0,
        transition: { 
          duration: 0.4, 
          delay,
          ease: "easeOut"
        }
      }
    },
    "slide-right": {
      hidden: { opacity: 0, x: -20 },
      visible: { 
        opacity: 1, 
        x: 0,
        transition: { 
          duration: 0.4, 
          delay,
          ease: "easeOut"
        }
      }
    },
    "slide-left": {
      hidden: { opacity: 0, x: 20 },
      visible: { 
        opacity: 1, 
        x: 0,
        transition: { 
          duration: 0.4, 
          delay,
          ease: "easeOut"
        }
      }
    },
    "scale-bounce": {
      hidden: { opacity: 0, scale: 0.9 },
      visible: { 
        opacity: 1, 
        scale: 1,
        transition: { 
          duration: 0.3, 
          delay,
          ease: "easeOut"
        }
      }
    },
    "flip-up": {
      hidden: { opacity: 0, y: 15 },
      visible: { 
        opacity: 1, 
        y: 0,
        transition: { 
          duration: 0.4, 
          delay,
          ease: "easeOut"
        }
      }
    },
    "zoom-blur": {
      hidden: { 
        opacity: 0, 
        scale: 1.05
      },
      visible: { 
        opacity: 1, 
        scale: 1,
        transition: { 
          duration: 0.4, 
          delay,
          ease: "easeOut"
        }
      }
    },
    "fade": {
      hidden: { opacity: 0 },
      visible: { 
        opacity: 1,
        transition: { 
          duration: 0.3, 
          delay,
          ease: "easeOut"
        }
      }
    }
  };

  // Ultra-fast stagger animation
  const staggerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05,
        delayChildren: delay
      }
    }
  };

  const wordVariants = {
    hidden: { 
      opacity: 0, 
      y: 10
    },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { 
        duration: 0.3,
        ease: "easeOut"
      }
    }
  };

  // Simplified word-by-word stagger animation
  if (stagger && typeof children === 'string') {
    const words = children.split(' ');
    return (
      <motion.div
        ref={ref}
        className={className}
        variants={staggerVariants}
        initial="hidden"
        animate={isInView ? "visible" : "hidden"}
      >
        {words.map((word, index) => (
          <motion.span
            key={index}
            variants={wordVariants}
            className="inline-block mr-2"
          >
            {word}
          </motion.span>
        ))}
      </motion.div>
    );
  }

  return (
    <motion.div
      ref={ref}
      className={className}
      variants={variants[variant]}
      initial="hidden"
      animate={isInView ? "visible" : "hidden"}
    >
      {children}
    </motion.div>
  );
};

// Optimized specialized animated heading components
const AnimatedH1 = ({ children, className = "", variant = "slide-up", ...props }) => (
  <AnimatedTitle 
    className={`text-4xl lg:text-5xl font-bold font-heading ${className}`}
    variant={variant}
    {...props}
  >
    <h1>{children}</h1>
  </AnimatedTitle>
);

const AnimatedH2 = ({ children, className = "", variant = "zoom-blur", ...props }) => (
  <AnimatedTitle 
    className={`text-3xl lg:text-4xl font-bold font-heading ${className}`}
    variant={variant}
    {...props}
  >
    <h2>{children}</h2>
  </AnimatedTitle>
);

const AnimatedH3 = ({ children, className = "", variant = "slide-up", ...props }) => (
  <AnimatedTitle 
    className={`text-2xl lg:text-3xl font-bold font-heading ${className}`}
    variant={variant}
    {...props}
  >
    <h3>{children}</h3>
  </AnimatedTitle>
);

export { AnimatedTitle, AnimatedH1, AnimatedH2, AnimatedH3 };