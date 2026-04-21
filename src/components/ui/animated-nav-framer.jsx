"use client";

import * as React from "react";
import { motion, useScroll, useMotionValueEvent } from "framer-motion";
import { Menu, ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { Link } from "react-router-dom";
import Logo from "../Logo";

const navItems = [
  { name: "الرئيسية", href: "/" },
  { name: "من نحن", href: "/about" },
  { name: "خدماتنا", href: "#services" },
  { name: "تواصل معنا", href: "/contact" },
];

const EXPAND_SCROLL_THRESHOLD = 80;

const containerVariants = {
  expanded: {
    y: 0,
    opacity: 1,
    width: "auto",
    transition: {
      y: { type: "spring", damping: 18, stiffness: 250 },
      opacity: { duration: 0.3 },
      type: "spring",
      damping: 20,
      stiffness: 300,
      staggerChildren: 0.07,
      delayChildren: 0.2,
    },
  },
  collapsed: {
    y: 0,
    opacity: 1,
    width: "3rem",
    transition: {
      type: "spring",
      damping: 20,
      stiffness: 300,
      when: "afterChildren",
      staggerChildren: 0.05,
      staggerDirection: -1,
    },
  },
};

const logoVariants = {
  expanded: { 
    opacity: 1, 
    x: 0, 
    scale: 1,
    transition: { type: "spring", damping: 15 } 
  },
  collapsed: { 
    opacity: 0, 
    x: -25, 
    scale: 0.8,
    transition: { duration: 0.3 } 
  },
};

const itemVariants = {
  expanded: { 
    opacity: 1, 
    x: 0, 
    scale: 1, 
    transition: { type: "spring", damping: 15 } 
  },
  collapsed: { 
    opacity: 0, 
    x: -20, 
    scale: 0.95, 
    transition: { duration: 0.2 } 
  },
};

const buttonVariants = {
  expanded: { 
    opacity: 1, 
    scale: 1,
    width: "auto",
    transition: { type: "spring", damping: 15, delay: 0.1 } 
  },
  collapsed: { 
    opacity: 0, 
    scale: 0.8,
    width: 0,
    transition: { duration: 0.2 } 
  },
};

const collapsedIconVariants = {
  expanded: { 
    opacity: 0, 
    scale: 0.8, 
    transition: { duration: 0.2 } 
  },
  collapsed: { 
    opacity: 1, 
    scale: 1,
    transition: {
      type: "spring",
      damping: 15,
      stiffness: 300,
      delay: 0.15,
    }
  },
};

export function AnimatedNavFramer() {
  const [isExpanded, setExpanded] = React.useState(true);
  const { scrollY } = useScroll();
  const lastScrollY = React.useRef(0);
  const scrollPositionOnCollapse = React.useRef(0);

  useMotionValueEvent(scrollY, "change", (latest) => {
    const previous = lastScrollY.current;
    if (isExpanded && latest > previous && latest > 150) {
      setExpanded(false);
      scrollPositionOnCollapse.current = latest;
    } else if (
      !isExpanded &&
      latest < previous &&
      scrollPositionOnCollapse.current - latest > EXPAND_SCROLL_THRESHOLD
    ) {
      setExpanded(true);
    }
    lastScrollY.current = latest;
  });

  const handleNavClick = (e) => {
    if (!isExpanded) {
      e.preventDefault();
      setExpanded(true);
    }
  };

  return (
    <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50">
      <motion.nav
        initial={{ y: -80, opacity: 0 }}
        animate={isExpanded ? "expanded" : "collapsed"}
        variants={containerVariants}
        whileHover={!isExpanded ? { scale: 1.1 } : {}}
        whileTap={!isExpanded ? { scale: 0.95 } : {}}
        onClick={handleNavClick}
        className={cn(
          "flex items-center overflow-hidden rounded-full border border-white/20 bg-card/95 backdrop-blur-2xl shadow-2xl shadow-black/30 h-14",
          !isExpanded && "cursor-pointer justify-center"
        )}
        dir="rtl"
      >
        {/* Logo */}
        <motion.div
          variants={logoVariants}
          className="flex-shrink-0 flex items-center pr-4 pl-2"
        >
          <Logo size="sm" linkTo={null} />
        </motion.div>

        {/* Navigation Items */}
        <motion.div
          className={cn(
            "flex items-center gap-1 px-2",
            !isExpanded && "pointer-events-none"
          )}
        >
          {navItems.map((item) => (
            <motion.div key={item.name} variants={itemVariants}>
              <Link
                to={item.href}
                onClick={(e) => e.stopPropagation()}
                className="text-sm font-semibold text-foreground/70 hover:text-accent transition-colors px-3 py-2 rounded-full hover:bg-accent/5"
              >
                {item.name}
              </Link>
            </motion.div>
          ))}
        </motion.div>

        {/* CTA Button */}
        <motion.div
          variants={buttonVariants}
          className={cn(
            "flex-shrink-0 pr-3 pl-2 overflow-hidden",
            !isExpanded && "pointer-events-none"
          )}
        >
          <Link
            to="/contact"
            onClick={(e) => e.stopPropagation()}
            className="group relative inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-gradient-to-r from-accent via-orange-600 to-accent bg-[length:200%_100%] text-white text-sm font-bold rounded-full shadow-[0_0_20px_rgba(234,88,12,0.3)] hover:shadow-[0_0_30px_rgba(234,88,12,0.5)] transition-all duration-300 hover:bg-[position:100%_0] overflow-hidden"
          >
            <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-700" />
            <span className="relative z-10">استشارة مجانية</span>
            <ArrowLeft className="w-4 h-4 relative z-10 group-hover:translate-x-[-3px] transition-transform duration-300" />
          </Link>
        </motion.div>

        {/* Collapsed Icon */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <motion.div
            variants={collapsedIconVariants}
            animate={isExpanded ? "expanded" : "collapsed"}
          >
            <Menu className="h-6 w-6" />
          </motion.div>
        </div>
      </motion.nav>
    </div>
  );
}
