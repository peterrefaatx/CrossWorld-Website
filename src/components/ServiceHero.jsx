import { motion } from "framer-motion";
import CustomBreadcrumb from "./ui/CustomBreadcrumb";

export default function ServiceHero({ 
  title, 
  subtitle, 
  description, 
  stats,
  breadcrumbs 
}) {
  return (
    <section className="pt-40 pb-20 bg-[#032c48] relative overflow-hidden border-b-[6px] border-accent z-10">
      <div className="absolute inset-0 bg-[url('/grid-pattern-light.svg')] bg-[length:32px_32px] opacity-[0.03]" />
      <div className="absolute inset-0 bg-gradient-to-l from-[#032c48] via-[#032c48]/95 to-[#032c48]/80 z-0" />
      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        {breadcrumbs && <CustomBreadcrumb items={breadcrumbs} />}
        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ duration: 0.7 }}
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-[1px] bg-accent" />
            <span className="text-[11px] font-cairo uppercase text-accent font-medium">خدماتنا</span>
          </div>
          
          <h1 className="font-changa text-5xl lg:text-6xl font-extrabold text-white leading-[1.2] mb-6 drop-shadow-md">
            {title} <span className="text-accent">{subtitle}</span>
          </h1>
          
          <p className="text-lg text-white/80 max-w-2xl leading-relaxed mb-10">
            {description}
          </p>
          
          {stats && stats.length > 0 && (
            <div className="flex flex-wrap gap-10 mt-8 pt-7 border-t border-white/10">
              {stats.map((stat, i) => (
                <div key={i}>
                  <div className="font-cairo text-2xl font-bold text-accent">{stat.value}</div>
                  <div className="text-xs font-semibold text-white/60 mt-1">{stat.label}</div>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </section>
  );
}
