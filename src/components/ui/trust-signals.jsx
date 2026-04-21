import * as React from "react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Star } from "lucide-react";

const TrustSignals = ({
  users = [
    { id: 1, name: "أحمد", image: "https://i.pravatar.cc/150?img=1" },
    { id: 2, name: "فاطمة", image: "https://i.pravatar.cc/150?img=5" },
    { id: 3, name: "محمد", image: "https://i.pravatar.cc/150?img=3" },
    { id: 4, name: "سارة", image: "https://i.pravatar.cc/150?img=9" },
    { id: 5, name: "علي", image: "https://i.pravatar.cc/150?img=7" },
  ],
  rating = 5,
  totalUsers = "50+",
  maxVisible = 5,
  size = 48,
  overlap = 14,
}) => {
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const visibleAvatars = users.slice(0, maxVisible);

  return (
    <div className="flex items-center gap-4 flex-wrap justify-center" dir="rtl">
      <div className="flex items-center gap-3">
        <div className="flex -space-x-3" style={{ direction: "ltr" }}>
          <div
            className="flex items-center justify-center bg-accent text-white font-bold border-4 border-background rounded-full shadow-[0_0_15px_rgba(234,88,12,0.4)]"
            style={{
              width: size,
              height: size,
              zIndex: 0,
              fontSize: size * 0.32,
            }}
          >
            {totalUsers}
          </div>
          {visibleAvatars.map((user, idx) => {
            const isHovered = hoveredIdx === idx;
            return (
              <div
                key={user.id}
                className="border-4 border-background rounded-full bg-background transition-all duration-300 relative cursor-pointer"
                style={{
                  width: size,
                  height: size,
                  zIndex: isHovered ? 100 : visibleAvatars.length - idx,
                  marginLeft: -overlap,
                  transition:
                    "margin-left 0.3s cubic-bezier(0.4,0,0.2,1), z-index 0s, box-shadow 0.3s cubic-bezier(0.4,0,0.2,1), transform 0.3s cubic-bezier(0.4,0,0.2,1)",
                  transform: isHovered ? "translateY(-10px)" : "translateY(0)",
                  boxShadow: isHovered
                    ? "0 10px 25px rgba(0,0,0,0.3)"
                    : "0 2px 8px rgba(0,0,0,0.1)",
                }}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
              >
                <img
                  src={user.image}
                  alt={user.name || `User ${idx + 1}`}
                  width={size}
                  height={size}
                  className="rounded-full object-cover"
                  draggable={false}
                />
                <AnimatePresence>
                  {isHovered && user.name && (
                    <motion.div
                      key="tooltip"
                      initial={{
                        x: "-50%",
                        y: 10,
                        opacity: 0,
                        scale: 0.7,
                      }}
                      animate={{
                        x: "-50%",
                        y: 0,
                        opacity: 1,
                        scale: 1,
                      }}
                      exit={{
                        x: "-50%",
                        y: 10,
                        opacity: 0,
                        scale: 0.7,
                      }}
                      transition={{
                        type: "spring",
                        stiffness: 400,
                        damping: 24,
                      }}
                      className="absolute z-50 px-3 py-1.5 bg-accent text-white text-xs rounded-lg shadow-lg whitespace-nowrap pointer-events-none font-semibold"
                      style={{
                        top: -size * 0.7,
                        left: "50%",
                      }}
                    >
                      {user.name}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
      <div className="flex items-center gap-3 border-r border-white/20 pr-3">
        <div>
          <div className="flex items-center gap-1">
            {Array.from({ length: rating }).map((_, i) => (
              <Star key={i} className="w-5 h-5 fill-[#FFB800] text-[#FFB800]" />
            ))}
          </div>
          <p className="text-sm font-semibold text-white mt-1">
            عملاء موثقون بـ {rating} نجوم
          </p>
        </div>
      </div>
    </div>
  );
};

export { TrustSignals };
