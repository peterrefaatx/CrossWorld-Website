/**
 * Unified 4-column Key Highlights bar displayed directly below ServiceHero.
 * Renders concise 1-2 word titles without sub-descriptions so items never clip on mobile.
 */
export default function ServiceStatsBar({ stats = [] }) {
  // Temporarily hidden per request; remove `return null` and uncomment JSX below to restore.
  if (!stats.length || true) return null;

  /*
  return (
    <section className="bg-[#E6EFF6] text-[#032C48] py-3 sm:py-4 lg:py-5 border-t border-slate-200/80 relative z-20 shadow-2xs">
      <div className="max-w-7xl mx-auto px-2 sm:px-6 lg:px-8">
        <div className="grid grid-cols-4 gap-1 sm:gap-4 lg:gap-8 divide-x divide-slate-200/80 rtl:divide-x-reverse items-center">
          {stats.map((st, idx) => (
            <div
              key={idx}
              className="flex items-center justify-center text-center px-1 sm:px-3 lg:px-6 min-w-0"
            >
              <span className="text-[11px] sm:text-base lg:text-xl xl:text-[22px] font-black text-[#032C48] tracking-tight leading-tight text-center">
                {st.value}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
  */
}
