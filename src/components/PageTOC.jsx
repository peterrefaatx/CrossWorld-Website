import { useState, useEffect } from "react";
import { motion } from "framer-motion";

export default function PageTOC({ items }) {
  const [activeId, setActiveId] = useState(null);

  useEffect(() => {
    let scrollTimeout;
    
    const handleScroll = () => {
      clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(() => {
        const sections = items.map(item => document.getElementById(item.id)).filter(Boolean);
        
        for (let section of sections) {
          const rect = section.getBoundingClientRect();
          if (rect.top <= 100) {
            setActiveId(section.id);
          }
        }
      }, 100); // Debounce scroll events
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      clearTimeout(scrollTimeout);
    };
  }, [items]);

  const handleClick = (id) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
      setActiveId(id);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      viewport={{ once: true }}
      className="sticky top-24 space-y-2"
    >
      <h3 className="font-changa text-sm font-bold text-primary mb-4 px-4">
        محتويات الصفحة
      </h3>
      <nav className="space-y-1">
        {items.map((item) => (
          <button
            key={item.id}
            onClick={() => handleClick(item.id)}
            className={`block w-full text-right px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-300 ${
              activeId === item.id
                ? "bg-accent/10 text-accent border-r-2 border-accent"
                : "text-muted-foreground hover:text-primary hover:bg-muted/50"
            }`}
          >
            {item.label}
          </button>
        ))}
      </nav>
    </motion.div>
  );
}
