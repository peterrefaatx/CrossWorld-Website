import ScrollReveal from "../ui/ScrollReveal";

const steps = [
  { num: "01", title: "الاستشارة والتأهيل", desc: "نحلل وضعك المهني، العائلي والمالي بشكل قانوني ومفصل لتحديد أنسب برامج الهجرة وأكثرها فرصة للقبول." },
  { num: "02", title: "تجهيز الوثائق الرسمية", desc: "نقدم إرشاداً مفصلاً لجمع واستخراج المستندات الرسمية، الأبوستيل، الترجمات المعتمدة، والتأكد من مطابقتها." },
  { num: "03", title: "التقديم الرسمي للطلب", desc: "نقوم بصياغة الملف القانوني وتقديمه رسمياً للجهات الإسبانية المختصة (القنصليات أو بوابة UGE-CE) ومتابعته." },
  { num: "04", title: "استلام الإقامة و TIE", desc: "نتابع مسار الطلب أسبوعياً وحتى صدور الموافقة الرسمية، ثم نحجز لك موعد بصمة الأصبع وتوجيهك لاستلام الإقامة." },
];

export default function ProcessSection() {
  return (
    <section dir="rtl" className="relative py-24 bg-primary text-white overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        <ScrollReveal>
          <div className="text-center md:text-right max-w-2xl mb-16 border-b border-white/10 pb-8 mx-auto md:mx-0">
            <span className="inline-flex items-center text-accent text-sm font-bold tracking-wider mb-4 uppercase">
              <span className="w-6 h-[2px] bg-accent ml-3"></span>
              إجراءات العمل
            </span>
            <h2 className="font-changa text-3xl md:text-4xl font-extrabold text-white">
              منهجية قانونية لضمان النجاح
            </h2>
          </div>
        </ScrollReveal>
        
        {/* Desktop: Grid Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative">
          {/* Connecting Line (Only visible on lg) */}
          <div className="hidden lg:block absolute top-[44px] right-0 left-0 h-[2px] bg-white/10 z-0" />
          
          {steps.map((step, i) => (
            <ScrollReveal key={i} delay={i * 0.1}>
              <div className="relative z-10 flex flex-col h-full bg-white/[0.03] border border-white/10 rounded-xl p-8 hover:bg-white/[0.06] transition-colors duration-300">
                <div className="flex items-center justify-center w-12 h-12 rounded-full bg-primary border-4 border-white/20 text-white font-cairo font-bold text-lg mb-6 group-hover:border-accent transition-all duration-300">
                  {i + 1}
                </div>
                <h3 className="font-changa text-xl font-bold text-white mb-3">
                  {step.title}
                </h3>
                <p className="text-sm text-white/60 leading-relaxed flex-grow">
                  {step.desc}
                </p>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}