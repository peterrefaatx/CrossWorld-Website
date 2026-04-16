import { useState, useEffect } from "react";
import { api } from "@/api/apiClient";
import SectionHeader from "../ui/SectionHeader";
import ScrollReveal from "../ui/ScrollReveal";
import { Star } from "lucide-react";

export default function TestimonialsSection() {
  const [testimonials, setTestimonials] = useState([]);

  useEffect(() => {
    api.testimonials.getAll()
      .then(data => {
        console.log('Testimonials loaded:', data);
        setTestimonials(data.slice(0, 6));
      })
      .catch(err => {
        console.error('Failed to load testimonials:', err);
      });
  }, []);

  if (!testimonials.length) return null;

  return (
    <section dir="rtl" className="relative py-20 bg-background overflow-hidden">
      {/* Gradient orb */}
      <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-purple-500/10 rounded-full blur-[120px] opacity-50 pointer-events-none" />
      
      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-12">
        <div className="text-center mb-16 reveal">
          <span className="inline-block px-4 py-1.5 bg-accent/10 text-accent text-sm font-semibold rounded-full mb-4">
            آراء عملائنا
          </span>
          <h2 className="font-changa text-4xl lg:text-5xl font-bold text-primary mb-4">
            ماذا يقولون عنا
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
            أكثر من 200 عميل وثقوا بنا رحلتهم نحو الإقامة في إسبانيا.
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 reveal-stagger">
          {testimonials.map((t) => (
            <div key={t.id} className="card-glass rounded-2xl p-7 flex flex-col gap-5 h-full min-h-[240px] group">
              {/* Stars */}
              <div className="flex gap-1">
                {Array.from({ length: 5 }).map((_, j) => (
                  <Star
                    key={j}
                    className={`w-4 h-4 transition-all ${j < (t.rating || 5) ? "fill-accent text-accent" : "text-border"}`}
                  />
                ))}
              </div>
              {/* Text */}
              <p className="text-sm text-muted-foreground leading-relaxed flex-1 line-clamp-6">"{t.text}"</p>
              {/* Author */}
              <div className="flex items-center gap-3 pt-4 border-t border-border/50">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-accent to-orange-600 flex items-center justify-center text-white text-sm font-bold shadow-lg shadow-accent/20">
                  {t.name?.slice(0, 2)}
                </div>
                <div>
                  <div className="text-sm font-semibold text-primary">{t.name}</div>
                  {t.country && <div className="text-xs text-muted-foreground">{t.country}</div>}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
