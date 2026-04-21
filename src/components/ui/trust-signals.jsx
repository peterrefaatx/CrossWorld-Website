import * as React from "react";
import { Star } from "lucide-react";

const TrustSignals = ({
  users = [
    { id: 1, image: "https://i.pravatar.cc/150?img=1" },
    { id: 2, image: "https://i.pravatar.cc/150?img=5" },
    { id: 3, image: "https://i.pravatar.cc/150?img=3" },
    { id: 4, image: "https://i.pravatar.cc/150?img=9" },
    { id: 5, image: "https://i.pravatar.cc/150?img=7" },
  ],
  rating = 5,
  totalUsers = "50+",
  maxVisible = 5,
  size = 48,
  overlap = 14,
}) => {
  const visibleAvatars = users.slice(0, maxVisible);

  return (
    <div className="flex items-center gap-4 flex-wrap justify-center" dir="rtl">
      <div className="flex items-center gap-3">
        <div className="flex -space-x-3" style={{ direction: "ltr" }}>
          <div
            className="flex items-center justify-center bg-accent text-white font-bold rounded-full shadow-[0_0_15px_rgba(234,88,12,0.4)]"
            style={{
              width: size,
              height: size,
              zIndex: 0,
              fontSize: size * 0.32,
            }}
          >
            {totalUsers}
          </div>
          {visibleAvatars.map((user, idx) => (
            <div
              key={user.id}
              className="rounded-full transition-all duration-300 relative overflow-hidden"
              style={{
                width: size,
                height: size,
                zIndex: visibleAvatars.length - idx,
                marginLeft: -overlap,
              }}
            >
              <img
                src={user.image}
                alt={`Client ${idx + 1}`}
                width={size}
                height={size}
                className="rounded-full object-cover"
                draggable={false}
              />
            </div>
          ))}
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
