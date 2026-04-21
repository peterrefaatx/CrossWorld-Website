import React from "react";
import { motion } from "motion/react";
import { Star } from "lucide-react";

export const TestimonialsColumn = ({ className, testimonials, duration = 10 }) => {
  return (
    <div className={className}>
      <motion.div
        animate={{
          translateY: "-50%",
        }}
        transition={{
          duration: duration,
          repeat: Infinity,
          ease: "linear",
          repeatType: "loop",
        }}
        className="flex flex-col gap-6 pb-6 bg-background"
      >
        {[
          ...new Array(2).fill(0).map((_, index) => (
            <React.Fragment key={index}>
              {testimonials.map(({ text, name, country, rating, id }) => (
                <div
                  className="p-8 rounded-2xl border border-border shadow-lg shadow-primary/10 max-w-xs w-full bg-card hover:shadow-xl transition-shadow"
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
                    <div className="h-10 w-10 rounded-full bg-gradient-to-br from-accent to-accent/70 flex items-center justify-center text-white text-sm font-bold shadow-lg">
                      {name?.slice(0, 2)}
                    </div>
                    <div>
                      <div className="font-medium tracking-tight leading-5 text-foreground">
                        {name}
                      </div>
                      <div className="leading-5 opacity-60 tracking-tight text-sm">
                        {country}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </React.Fragment>
          )),
        ]}
      </motion.div>
    </div>
  );
};
