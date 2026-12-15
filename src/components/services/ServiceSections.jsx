import { AlertTriangle, ChevronDown, HelpCircle } from "lucide-react";

/**
 * Standardized heading block with orange underline matching flagship service pages.
 */
export function ServiceSectionHeading({ title, isRTL = true }) {
  return (
    <div>
      <h2
        className={`text-xl sm:text-2xl lg:text-3xl font-black text-[#032C48] tracking-tight leading-snug ${
          isRTL ? "font-cairo" : "font-heading"
        }`}
      >
        {title}
      </h2>
      <div className="h-1 w-12 bg-[#F15F22] mt-3 rounded-full" />
    </div>
  );
}

/**
 * Clean warm alert callout matching NomadasDigitales.
 */
export function ServiceAlertBanner({ id = "alert", title, text, isRTL = true }) {
  return (
    <div
      id={id}
      className="bg-[#FFF8F0] border border-orange-200/80 p-5 sm:p-7 rounded-2xl shadow-xs"
    >
      <div className="flex items-center gap-2.5 mb-2">
        <AlertTriangle className="w-5 h-5 text-[#F15F22] shrink-0" aria-hidden="true" />
        <h3
          className={`text-sm sm:text-base font-bold text-[#032C48] ${
            isRTL ? "font-cairo" : "font-heading"
          }`}
        >
          {title}
        </h3>
      </div>
      <p className="text-sm sm:text-base text-[#032C48]/85 leading-relaxed">
        {text}
      </p>
    </div>
  );
}

/**
 * Clean 2-column Bento grid for Official Criteria / Quick Facts across desktop and mobile.
 */
export function ServiceFactsGrid({ id = "facts", title, facts = [], isRTL = true }) {
  return (
    <div id={id} className="scroll-mt-28 space-y-6">
      <ServiceSectionHeading title={title} isRTL={isRTL} />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
        {facts.map((fact, idx) => {
          const Icon = fact.icon;
          return (
            <div
              key={idx}
              className="p-4 sm:p-5 bg-white rounded-2xl border border-slate-200/80 shadow-xs flex items-start gap-3.5 hover:border-[#032C48]/25 transition-colors"
            >
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#EEF4F8] text-[#F15F22] flex items-center justify-center shrink-0">
                <Icon className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold text-[#032C48]/70 leading-snug">
                  {fact.label}
                </div>
                <div
                  className={`text-xs sm:text-sm lg:text-base font-bold text-[#032C48] mt-1 leading-snug ${
                    isRTL ? "font-cairo" : "font-heading"
                  }`}
                >
                  {fact.value}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Clean numbered process timeline inside a single white container (matching SchengenVisa simplicity).
 */
export function ServiceStepsTimeline({ id = "checklist", title, steps = [], isRTL = true }) {
  return (
    <div id={id} className="scroll-mt-28 space-y-6">
      <ServiceSectionHeading title={title} isRTL={isRTL} />

      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-7 shadow-xs divide-y divide-slate-100">
        {steps.map((step, idx) => (
          <div
            key={idx}
            className="flex items-start gap-4 py-4 first:pt-0 last:pb-0"
          >
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#032C48] text-white font-black text-xs sm:text-sm flex items-center justify-center shrink-0 mt-0.5">
              {idx + 1}
            </div>
            <div className="min-w-0 flex-1 space-y-1">
              <h3
                className={`font-bold text-sm sm:text-base text-[#032C48] leading-snug ${
                  isRTL ? "font-cairo" : "font-heading"
                }`}
              >
                {step.title}
              </h3>
              <p className="text-xs sm:text-sm text-[#032C48]/75 leading-relaxed">
                {step.desc}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Clean accessible FAQ accordion matching NomadasDigitales.
 */
export function ServiceFaqAccordion({
  id = "faq",
  title,
  faqs = [],
  openFaq,
  onToggle,
  isRTL = true,
}) {
  return (
    <div id={id} className="scroll-mt-28 space-y-6">
      <ServiceSectionHeading title={title} isRTL={isRTL} />

      <div className="space-y-3">
        {faqs.map((faq, idx) => {
          const isOpen = openFaq === idx;
          return (
            <div
              key={idx}
              className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-2xs transition-colors"
            >
              <button
                type="button"
                id={`faq-button-${idx}`}
                aria-expanded={isOpen}
                aria-controls={`faq-answer-${idx}`}
                onClick={() => onToggle(idx)}
                className="w-full p-4 sm:p-6 text-right rtl:text-right ltr:text-left flex items-start justify-between gap-3 font-bold text-sm sm:text-base lg:text-lg text-[#032C48] hover:text-[#F15F22] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F15F22] focus-visible:ring-offset-2 cursor-pointer"
              >
                <div className="flex items-start gap-2.5 sm:gap-3 flex-1 min-w-0">
                  <HelpCircle
                    className="w-4 h-4 sm:w-5 sm:h-5 text-[#F15F22] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span className={isRTL ? "font-cairo" : "font-heading"}>{faq.q}</span>
                </div>
                <ChevronDown
                  className={`w-5 h-5 text-[#032C48]/40 shrink-0 transition-transform duration-200 mt-0.5 ${
                    isOpen ? "rotate-180 text-[#F15F22]" : ""
                  }`}
                  aria-hidden="true"
                />
              </button>
              {isOpen && (
                <div
                  id={`faq-answer-${idx}`}
                  role="region"
                  aria-labelledby={`faq-button-${idx}`}
                  className="px-5 sm:px-6 pb-5 sm:pb-6 pt-1 text-sm sm:text-base text-[#032C48]/80 leading-relaxed border-t border-slate-100"
                >
                  {faq.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
