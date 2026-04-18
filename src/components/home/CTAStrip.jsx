import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

export default function CTAStrip({ title, highlight, buttonText = "احجز استشارتك المجانية" }) {
  return (
    <section dir="rtl" className="py-20 bg-gradient-to-b from-[#05406c] to-[#032c48]">
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-8 text-center lg:text-right">
          <div className="max-w-2xl">
            <h2 className="font-changa text-3xl lg:text-4xl font-bold text-white mb-4">
              {title}{" "}
              <span className="text-accent">{highlight}</span>
            </h2>
            <p className="text-white/80 text-lg">
              لا تدع الإجراءات القانونية تعيق حلمك. تواصل معنا اليوم واحصل على استشارة مجانية
            </p>
          </div>
          <Link
            to="/contact"
            className="group inline-flex items-center gap-2 px-8 py-4 bg-accent text-white text-base font-semibold rounded-full hover:bg-accent/90 transition-all shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 flex-shrink-0"
          >
            {buttonText}
            <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          </Link>
        </div>
      </div>
    </section>
  );
}

