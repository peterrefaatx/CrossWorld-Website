import { Link } from "react-router-dom";
import { ArrowLeft, Sparkles } from "lucide-react";
import { motion } from "framer-motion";

export default function CTAStrip({ title, highlight, buttonText = "احجز استشارتك المجانية" }) {
  return (
    <section dir="rtl" className="relative pb-24 pt-12 px-6 lg:px-12 bg-background z-20">
      <div className="max-w-7xl mx-auto">
        <div className="relative rounded-[2.5rem] bg-primary overflow-hidden shadow-2xl shadow-primary/20 p-10 lg:p-16 flex flex-col lg:flex-row items-center justify-between gap-10">
          
          {/* Vibrant Gradients */}
          <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-accent rounded-full blur-[150px] opacity-20 -translate-y-1/2 translate-x-1/4 pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-blue-500 rounded-full blur-[120px] opacity-20 translate-y-1/4 -translate-x-1/4 pointer-events-none" />
          
          <div className="relative z-10 max-w-2xl text-center lg:text-right">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-white/20 mb-6 backdrop-blur-sm">
              <Sparkles className="w-4 h-4 text-accent" />
              <span className="text-xs font-bold text-white tracking-wider">خطوتك الأولى تبدأ هنا</span>
            </div>
            <h2 className="font-changa text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white leading-[1.3]">
              {title}{" "}
              <span className="text-accent relative inline-block">
                {highlight}
                <svg className="absolute w-full h-3 -bottom-1 left-0 text-accent opacity-50" viewBox="0 0 100 20" preserveAspectRatio="none">
                  <path d="M0 15 Q50 0 100 15" fill="none" stroke="currentColor" strokeWidth="4" />
                </svg>
              </span>
            </h2>
            <p className="mt-4 text-white/70 text-sm md:text-base max-w-xl mx-auto lg:mx-0">
              لا تدع الإجراءات القانونية تعيق حلمك. تواصل معنا اليوم لاستشارة مجانية وسنضع لك الخطة الأمثل للوصول إلى العيش والاستقرار في إسبانيا.
            </p>
          </div>
          
          <div className="relative z-10 flex-shrink-0 w-full sm:w-auto">
            <Link
              to="/contact"
              className="group relative flex items-center justify-center gap-3 w-full sm:w-auto px-10 py-5 bg-accent text-white text-base font-bold rounded-full overflow-hidden shadow-[0_0_40px_rgba(var(--accent),0.4)] hover:shadow-[0_0_60px_rgba(var(--accent),0.6)] transition-all duration-500 hover:-translate-y-1"
            >
              {/* Shine effect */}
              <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/40 to-transparent group-hover:animate-[shimmer_1.5s_infinite] pointer-events-none" />
              
              <span className="relative z-10">{buttonText}</span>
              <ArrowLeft className="w-5 h-5 relative z-10 group-hover:-translate-x-1.5 transition-transform duration-300" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}