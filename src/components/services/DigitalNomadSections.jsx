import React, { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import {
  Check,
  Minus,
  Plus,
  Users,
  Baby,
  Globe,
  Laptop,
  Clock,
  ShieldCheck,
  ArrowUpRight,
  ZoomIn,
  ChevronDown,
  FileCheck2,
  Briefcase,
  Building2,
} from "lucide-react";
import { getOptimizedImageUrl } from "@/utils/imageOptimizer";
import WhatsAppIcon from "@/components/ui/WhatsAppIcon";

/**
 * Shared warm-editorial section heading (zero eyebrows/kickers, crisp underline rule).
 */
export function EditorialHeading({ title, subtitle, isRTL = true }) {
  return (
    <div className="space-y-2.5">
      <h2
        className={`text-xl sm:text-[22px] lg:text-[24px] font-bold text-[#032C48] tracking-[-0.01em] leading-[1.3] ${
          isRTL ? "font-cairo" : "font-heading"
        }`}
        style={{ textWrap: "balance" }}
      >
        {title}
      </h2>
      {subtitle && (
        <p
          className="text-[15px] sm:text-base text-[#475569] leading-[1.7] max-w-[62ch]"
          style={{ textWrap: "pretty" }}
        >
          {subtitle}
        </p>
      )}
      <div className="h-[3px] w-10 bg-[#F15F22] rounded-lg pt-0 mt-1" aria-hidden="true" />
    </div>
  );
}

/**
 * 1. Architectural Key-Terms Ledger (Mercury/Wise inspired — hairline cells, no boxy cards).
 */
export function SnapshotLedger({ items = [] }) {
  return (
    <div className="bg-white rounded-lg border border-[#E2E8F0] overflow-hidden">
      <dl className="grid grid-cols-2 sm:grid-cols-3">
        {items.map((item, idx) => {
          const borderClasses = [
            idx % 2 === 1 ? "border-s border-[#E2E8F0]" : "",
            idx >= 2 ? "border-t border-[#E2E8F0]" : "",
            idx % 3 === 0 ? "sm:border-s-0" : "sm:border-s sm:border-[#E2E8F0]",
            idx >= 3 ? "sm:border-t sm:border-[#E2E8F0]" : "sm:border-t-0",
          ]
            .filter(Boolean)
            .join(" ");

          return (
            <div key={item.label} className={`p-5 sm:p-6 ${borderClasses}`}>
              <dt className="text-xs font-semibold text-[#64748B] leading-snug mb-1.5">
                {item.label}
              </dt>
              <dd className="text-lg sm:text-[21px] font-extrabold text-[#032C48] leading-tight tabular-nums tracking-[-0.01em]">
                <bdi dir={item.dir || undefined}>{item.value}</bdi>
              </dd>
              {item.note && (
                <p className="text-[12px] text-[#64748B] mt-1 leading-snug">{item.note}</p>
              )}
            </div>
          );
        })}
      </dl>
    </div>
  );
}

/**
 * 2. Interactive Household Income Calculator (Royal Decree 1013/2026 — SMI 2027 €18,004/yr).
 * Also renders a clean semantic 3-row breakdown table beneath so skimmers & crawlers see all tiers.
 */
const SMI_ANNUAL_2027 = 18004; // €1,286 × 14 payments

export function IncomeCalculator({ isRTL = true, tipText }) {
  const [hasSpouse, setHasSpouse] = useState(false);
  const [children, setChildren] = useState(0);

  const calc = useMemo(() => {
    const baseAnnual = SMI_ANNUAL_2027 * 2; // 200% = €36,008
    const spouseAnnual = hasSpouse ? Math.round(SMI_ANNUAL_2027 * 0.75) : 0; // 75% = €13,503
    const childUnitAnnual = Math.round(SMI_ANNUAL_2027 * 0.25); // 25% = €4,501
    const childrenAnnual = children * childUnitAnnual;
    const totalAnnual = baseAnnual + spouseAnnual + childrenAnnual;

    const baseMonthly = Math.ceil(baseAnnual / 12); // €3,001
    const spouseMonthly = hasSpouse ? Math.round(spouseAnnual / 12) : 0; // €1,125
    const childUnitMonthly = Math.round(childUnitAnnual / 12); // €375
    const totalMonthly = hasSpouse || children > 0 ? Math.round(totalAnnual / 12) : baseMonthly;

    const smiPercent = 200 + (hasSpouse ? 75 : 0) + children * 25;

    return {
      baseMonthly,
      spouseMonthly,
      childUnitMonthly,
      childrenMonthly: children * childUnitMonthly,
      totalMonthly,
      totalAnnual,
      smiPercent,
      baseShare: (baseAnnual / totalAnnual) * 100,
      spouseShare: (spouseAnnual / totalAnnual) * 100,
      childrenShare: (childrenAnnual / totalAnnual) * 100,
    };
  }, [hasSpouse, children]);

  const formatEuro = (n) => {
    const num = new Intl.NumberFormat("en-US").format(n);
    return isRTL ? `${num} €` : `€${num}`;
  };

  const summaryRows = [
    {
      label: isRTL ? "المتقدم الرئيسي بمفرده" : "Solo applicant",
      rule: "200% SMI",
      monthly: formatEuro(3001),
      annual: formatEuro(36008),
    },
    {
      label: isRTL ? "مع الزوج أو الشريك" : "With spouse or partner",
      rule: "275% SMI",
      monthly: formatEuro(4126),
      annual: formatEuro(49511),
    },
    {
      label: isRTL ? "عن كل طفل إضافي" : "Each dependent child",
      rule: "+25% SMI",
      monthly: `+ ${formatEuro(375)}`,
      annual: `+ ${formatEuro(4501)}`,
    },
  ];

  return (
    <div className="bg-white rounded-lg border border-[#E2E8F0] overflow-hidden">
      <div className="grid grid-cols-1 md:grid-cols-12">
        {/* Controls Column */}
        <div className="md:col-span-7 p-6 sm:p-7 space-y-4 bg-[#F8FAFC]">
          <div className="space-y-1">
            <h3 className={`text-base sm:text-lg font-bold text-[#032C48] ${isRTL ? "font-cairo" : "font-heading"}`}>
              {isRTL ? "احسب الدخل المطلوب لعائلتك" : "Calculate your household minimum"}
            </h3>
            <p className="text-xs sm:text-[13px] text-[#64748B] leading-relaxed">
              {isRTL
                ? "بناءً على الحد الأدنى للأجور الرسمي (18,004 € سنوياً)."
                : "Based on Spain's official 2027 SMI (€18,004/year gross)."}
            </p>
          </div>

          {/* Spouse Toggle */}
          <button
            type="button"
            onClick={() => setHasSpouse((prev) => !prev)}
            aria-pressed={hasSpouse}
            className={`w-full flex items-center justify-between gap-3 p-4 rounded-lg border transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F15F22] focus-visible:ring-offset-2 ${
              hasSpouse
                ? "bg-white border-[#032C48] shadow-[0_4px_14px_-6px_rgba(3,44,72,0.18)]"
                : "bg-white/75 border-[#E2E8F0] hover:border-[#032C48]/40"
            }`}
          >
            <span className="flex items-center gap-3 min-w-0">
              <span
                className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                  hasSpouse ? "bg-[#032C48] text-white" : "bg-[#EEF4F8] text-[#032C48]"
                }`}
              >
                <Users className="w-4 h-4" aria-hidden="true" />
              </span>
              <span className="text-start min-w-0">
                <span className="block text-sm font-bold text-[#032C48]">
                  {isRTL ? "إضافة الزوج أو الشريك" : "Include spouse or partner"}
                </span>
                <span className="block text-xs text-[#64748B] tabular-nums">
                  <bdi dir="ltr">+75% SMI</bdi> ·{" "}
                  <bdi dir="ltr">{isRTL ? "+1,125 €" : "+€1,125"}</bdi>
                  {isRTL ? " شهرياً" : "/mo"}
                </span>
              </span>
            </span>

            <span
              aria-hidden="true"
              className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 border transition-colors ${
                hasSpouse
                  ? "bg-[#F15F22] border-[#F15F22] text-white"
                  : "border-[#CBD5E1] bg-white"
              }`}
            >
              {hasSpouse && <Check className="w-3.5 h-3.5" />}
            </span>
          </button>

          {/* Children Stepper */}
          <div className="w-full flex items-center justify-between gap-3 p-4 rounded-lg bg-white border border-[#E2E8F0]">
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-9 h-9 rounded-lg bg-[#EEF4F8] text-[#032C48] flex items-center justify-center shrink-0">
                <Baby className="w-4 h-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <div className="text-sm font-bold text-[#032C48]">
                  {isRTL ? "عدد الأطفال أو المُعالين" : "Dependent children"}
                </div>
                <div className="text-xs text-[#64748B] tabular-nums">
                  <bdi dir="ltr">+25% SMI</bdi> ·{" "}
                  <bdi dir="ltr">{isRTL ? "+375 €" : "+€375"}</bdi>
                  {isRTL ? " للطفل" : " each"}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setChildren((c) => Math.max(0, c - 1))}
                disabled={children === 0}
                aria-label={isRTL ? "إنقاص عدد الأطفال" : "Decrease children"}
                className="w-8 h-8 rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] text-[#032C48] flex items-center justify-center hover:border-[#032C48] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F15F22]"
              >
                <Minus className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <span
                className="w-6 text-center text-sm font-extrabold text-[#032C48] tabular-nums"
                aria-live="polite"
              >
                {children}
              </span>
              <button
                type="button"
                onClick={() => setChildren((c) => Math.min(6, c + 1))}
                disabled={children === 6}
                aria-label={isRTL ? "زيادة عدد الأطفال" : "Increase children"}
                className="w-8 h-8 rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] text-[#032C48] flex items-center justify-center hover:border-[#032C48] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F15F22]"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Live Readout Panel (Institutional Navy) */}
        <div
          className="md:col-span-5 p-6 sm:p-7 bg-[#032C48] text-white flex flex-col justify-between gap-5 relative overflow-hidden"
          aria-live="polite"
        >
          <div className="absolute -top-16 -end-16 w-48 h-48 rounded-full bg-[#F15F22]/15 blur-3xl pointer-events-none" aria-hidden="true" />

          <div className="relative z-10 space-y-1.5">
            <div className="text-xs font-semibold text-white/75">
              {isRTL ? "الحد الأدنى الإجمالي المطلوب شهرياً" : "Minimum gross monthly income"}
            </div>
            <div className="flex items-baseline gap-2.5 flex-wrap">
              <span className="text-4xl sm:text-[44px] font-extrabold tracking-[-0.025em] leading-none text-white tabular-nums">
                <bdi dir="ltr">{formatEuro(calc.totalMonthly)}</bdi>
              </span>
              <span className="text-xs font-semibold text-[#FDE6D8] bg-[#F15F22]/25 border border-[#F15F22]/40 px-2.5 py-1 rounded-lg tabular-nums">
                <bdi dir="ltr">{calc.smiPercent}% SMI</bdi>
              </span>
            </div>
            <p className="text-sm text-white/80 tabular-nums pt-1">
              {isRTL ? "يعادل سنوياً: " : "Annual gross total: "}
              <strong className="text-white font-bold">
                <bdi dir="ltr">{formatEuro(calc.totalAnnual)}</bdi>
              </strong>
            </p>
          </div>

          {/* Composition Bar */}
          <div className="relative z-10 space-y-2.5">
            <div className="h-2.5 w-full rounded-lg bg-white/15 overflow-hidden flex gap-0.5">
              <div
                style={{ width: `${calc.baseShare}%` }}
                className="h-full bg-white transition-[width] duration-300 motion-reduce:transition-none"
              />
              {hasSpouse && (
                <div
                  style={{ width: `${calc.spouseShare}%` }}
                  className="h-full bg-[#F15F22] transition-[width] duration-300 motion-reduce:transition-none"
                />
              )}
              {children > 0 && (
                <div
                  style={{ width: `${calc.childrenShare}%` }}
                  className="h-full bg-[#34D399] transition-[width] duration-300 motion-reduce:transition-none"
                />
              )}
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-white/85 tabular-nums">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-white" aria-hidden="true" />
                {isRTL ? "الأساسي" : "Applicant"} <bdi dir="ltr">{formatEuro(calc.baseMonthly)}</bdi>
              </span>
              {hasSpouse && (
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#F15F22]" aria-hidden="true" />
                  {isRTL ? "الشريك" : "Spouse"} <bdi dir="ltr">+{formatEuro(calc.spouseMonthly)}</bdi>
                </span>
              )}
              {children > 0 && (
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#34D399]" aria-hidden="true" />
                  {isRTL ? `${children} طفل` : `${children} child${children > 1 ? "ren" : ""}`}{" "}
                  <bdi dir="ltr">+{formatEuro(calc.childrenMonthly)}</bdi>
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Compact Semantic Reference Table (always visible for quick scanning & SEO) */}
      <div className="border-t border-[#E2E8F0] overflow-x-auto">
        <table className="w-full text-xs sm:text-sm border-collapse">
          <thead>
            <tr className="bg-[#F1F5F9] text-[#64748B]">
              <th scope="col" className="py-2.5 px-5 text-start font-semibold">
                {isRTL ? "الفئة" : "Household tier"}
              </th>
              <th scope="col" className="py-2.5 px-4 text-center font-semibold">
                {isRTL ? "النسبة" : "Rule"}
              </th>
              <th scope="col" className="py-2.5 px-4 text-center font-semibold">
                {isRTL ? "شهرياً" : "Monthly"}
              </th>
              <th scope="col" className="py-2.5 px-5 text-end font-semibold">
                {isRTL ? "سنوياً" : "Annual"}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0]">
            {summaryRows.map((row) => (
              <tr key={row.rule} className="bg-white">
                <td className="py-3 px-5 font-semibold text-[#032C48]">{row.label}</td>
                <td className="py-3 px-4 text-center text-[#64748B] tabular-nums whitespace-nowrap">
                  <bdi dir="ltr">{row.rule}</bdi>
                </td>
                <td className="py-3 px-4 text-center font-bold text-[#F15F22] tabular-nums whitespace-nowrap">
                  <bdi dir="ltr">{row.monthly}</bdi>
                </td>
                <td className="py-3 px-5 text-end font-bold text-[#032C48] tabular-nums whitespace-nowrap">
                  <bdi dir="ltr">{row.annual}</bdi>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {tipText && (
        <div className="px-5 sm:px-6 py-3.5 bg-[#FFF8F0] border-t border-[#FED7AA] text-xs sm:text-[13px] text-[#334155] leading-relaxed">
          {tipText}
        </div>
      )}
    </div>
  );
}

/**
 * 3. Unified Tax Regime Comparison Sheet (single cohesive sheet, interactive filter pill).
 */
export function TaxRegimeSheet({ isRTL = true, standard, beckham }) {
  const [focus, setFocus] = useState("both");

  const tabs = [
    { id: "both", label: isRTL ? "مقارنة الاثنين" : "Compare both" },
    { id: "irpf", label: isRTL ? "صافي الربح" : "IRPF net profit" },
    { id: "beckham", label: isRTL ? "قانون بيكهام 24%" : "Beckham 24%" },
  ];

  const cleanVerdict = (text = "") =>
    text.replace(/^(الأنسب لمن؟|Best suited for:)\s*/i, "").trim();

  const metrics = [
    {
      label: isRTL ? "الوعاء الضريبي" : "Taxed on",
      irpf: isRTL ? "صافي الربح بعد المصاريف" : "Net profit after expenses",
      beckham: isRTL ? "الدخل الإجمالي" : "Gross income",
    },
    {
      label: isRTL ? "نسبة الضريبة" : "Rate",
      irpf: isRTL ? (
        <>شرائح تصاعدية (أول <bdi dir="ltr">5,550 €</bdi> معفى)</>
      ) : (
        "Progressive (first €5,550 at 0%)"
      ),
      beckham: isRTL ? (
        <><bdi dir="ltr">24%</bdi> ثابتة لمدة 6 سنوات</>
      ) : (
        "Flat 24% for 6 tax years"
      ),
    },
    {
      label: isRTL ? "خصم تكاليف العمل" : "Business expenses",
      irpf: isRTL ? (
        <>مسموح بالكامل (ومرافق المنزل حتى <bdi dir="ltr">30%</bdi>)</>
      ) : (
        "Deductible (up to 30% home utilities)"
      ),
      beckham: isRTL ? "غير متاح" : "Not deductible",
    },
    {
      label: isRTL ? "الأصول خارج إسبانيا" : "Foreign assets",
      irpf: isRTL ? "تخضع للإفصاح السنوي" : "Standard declaration rules",
      beckham: isRTL ? "معفى من ضريبة الثروة ونموذج 720" : "Wealth tax & Form 720 exempt",
    },
  ];

  return (
    <div className="bg-white rounded-lg border border-[#E2E8F0] overflow-hidden">
      {/* Segmented Control Header */}
      <div className="px-5 sm:px-6 pt-5 pb-4 border-b border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <span className="text-xs font-semibold text-[#64748B]">
          {isRTL ? "اختر العرض المناسب لك" : "View mode"}
        </span>
        <div
          role="tablist"
          aria-label={isRTL ? "أنظمة الضرائب" : "Tax regime view"}
          className="inline-flex p-1 rounded-lg bg-[#EEF4F8] self-start sm:self-auto"
        >
          {tabs.map((tab) => {
            const active = focus === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFocus(tab.id)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F15F22] ${
                  active
                    ? "bg-white text-[#032C48] shadow-[0_1px_3px_rgba(3,44,72,0.12)]"
                    : "text-[#64748B] hover:text-[#032C48]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Mode 1: Clean Side-by-Side Comparison Sheet */}
      {focus === "both" ? (
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-[#E2E8F0]">
                <th scope="col" className="py-4 px-5 sm:px-6 text-start text-xs font-semibold text-[#64748B] w-[28%]">
                  {isRTL ? "البند" : "Criteria"}
                </th>
                <th scope="col" className="py-4 px-4 sm:px-5 text-start bg-[#F8FAFC] w-[36%]">
                  <span className="block text-base font-extrabold text-[#032C48]">
                    {isRTL ? "نظام الأوتونومو (IRPF)" : "Standard IRPF"}
                  </span>
                </th>
                <th scope="col" className="py-4 px-4 sm:px-5 text-start bg-[#F4F7FA] w-[36%]">
                  <span className="block text-base font-extrabold text-[#032C48]">
                    {isRTL ? "قانون بيكهام (24%)" : "Beckham Law (24%)"}
                  </span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {metrics.map((m) => (
                <tr key={m.label}>
                  <td className="py-4 px-5 sm:px-6 font-semibold text-[#032C48] text-xs sm:text-sm align-top">
                    {m.label}
                  </td>
                  <td className="py-4 px-4 sm:px-5 bg-[#F8FAFC]/70 text-[#334155] text-xs sm:text-sm leading-relaxed align-top">
                    {m.irpf}
                  </td>
                  <td className="py-4 px-4 sm:px-5 bg-[#F4F7FA] text-[#032C48] font-medium text-xs sm:text-sm leading-relaxed align-top">
                    {m.beckham}
                  </td>
                </tr>
              ))}
              <tr>
                <td className="py-4 px-5 sm:px-6 font-semibold text-[#032C48] text-xs sm:text-sm align-top">
                  {isRTL ? "الأنسب لمن؟" : "Best suited for"}
                </td>
                <td className="py-4 px-4 sm:px-5 bg-[#F8FAFC]/70 text-[#334155] text-xs leading-relaxed align-top">
                  {cleanVerdict(standard.verdict)}
                </td>
                <td className="py-4 px-4 sm:px-5 bg-[#F4F7FA] text-[#032C48] text-xs leading-relaxed align-top">
                  {cleanVerdict(beckham.verdict)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      ) : (
        /* Mode 2/3: Deep-Dive Single Regime Panel */
        <div className="p-6 sm:p-7 space-y-5">
          {(() => {
            const active = focus === "irpf" ? standard : beckham;
            const isBeckham = focus === "beckham";
            return (
              <>
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-[#E2E8F0]">
                  <div className="space-y-1.5 max-w-[56ch]">
                    <h3 className={`text-lg sm:text-xl font-extrabold text-[#032C48] ${isRTL ? "font-cairo" : "font-heading"}`}>
                      {active.title}
                    </h3>
                    <p className="text-sm text-[#64748B] leading-relaxed">{active.subtitle}</p>
                  </div>
                  <span
                    className={`self-start px-3.5 py-1.5 rounded-lg text-sm font-extrabold tabular-nums shrink-0 ${
                      isBeckham
                        ? "bg-[#032C48] text-white"
                        : "bg-[#E9F5F0] text-[#0E6245]"
                    }`}
                  >
                    <bdi dir="ltr">{isBeckham ? "24%" : "IRPF"}</bdi>
                  </span>
                </div>

                <ul className="space-y-3">
                  {active.points.map((pt, idx) => (
                    <li key={idx} className="flex items-start gap-3 text-sm text-[#334155] leading-relaxed">
                      <span
                        className={`w-5 h-5 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                          isBeckham ? "bg-[#FCEEE7] text-[#F15F22]" : "bg-[#E9F5F0] text-[#0E6245]"
                        }`}
                      >
                        <Check className="w-3 h-3" aria-hidden="true" />
                      </span>
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>

                <div className="p-4 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs sm:text-sm text-[#334155] leading-relaxed">
                  <strong className="text-[#032C48]">{isRTL ? "الأنسب لمن؟ " : "Best suited for: "}</strong>
                  {cleanVerdict(active.verdict)}
                </div>
              </>
            );
          })()}
        </div>
      )}
    </div>
  );
}

/**
 * 4. Interactive 2-Tab Audience Showcase (GCC Residents | Egypt Freelancers).
 */
export function TailoredTrackTabs({ isRTL = true, tracks = [], whatsappUrl, proofCallout }) {
  const [activeKey, setActiveKey] = useState(tracks[0]?.key || "gulf");
  const active = tracks.find((tr) => tr.key === activeKey) || tracks[0];
  const pointIcons = [Clock, Users, ShieldCheck];
  const egyptIcons = [FileCheck2, Briefcase, Globe];

  if (!active) return null;
  const icons = active.key === "gulf" ? pointIcons : egyptIcons;

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-lg border border-[#E2E8F0] overflow-hidden">
        {/* Clean Underline Tab Bar */}
        <div
          role="tablist"
          aria-label={isRTL ? "اختر موقعك الحالي" : "Select your current base"}
          className="flex border-b border-[#E2E8F0] bg-[#F8FAFC] px-2 sm:px-4"
        >
          {tracks.map((track) => {
            const Icon = track.key === "gulf" ? Globe : Laptop;
            const selected = track.key === activeKey;
            return (
              <button
                key={track.key}
                type="button"
                role="tab"
                id={`track-tab-${track.key}`}
                aria-selected={selected}
                aria-controls={`track-panel-${track.key}`}
                onClick={() => setActiveKey(track.key)}
                className={`relative flex items-center gap-2 px-4 sm:px-5 py-4 text-xs sm:text-sm font-bold transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#F15F22] ${
                  selected ? "text-[#032C48]" : "text-[#64748B] hover:text-[#032C48]"
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${selected ? "text-[#F15F22]" : "text-[#94A3B8]"}`}
                  aria-hidden="true"
                />
                <span>{track.tabLabel}</span>
                {selected && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 inset-x-3 h-[2.5px] bg-[#F15F22] rounded-lg"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Active Editorial Panel */}
        <div
          role="tabpanel"
          id={`track-panel-${active.key}`}
          aria-labelledby={`track-tab-${active.key}`}
          className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-7 items-start"
        >
          <div className="md:col-span-5 space-y-4">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#64748B] bg-[#F1F5F9] px-3 py-1 rounded-lg">
              <Building2 className="w-3.5 h-3.5 text-[#F15F22]" aria-hidden="true" />
              <span>{active.regionLabel}</span>
            </span>
            <h3 className={`text-lg sm:text-xl font-extrabold text-[#032C48] leading-snug ${isRTL ? "font-cairo" : "font-heading"}`}>
              {active.title}
            </h3>
            <p className="text-sm text-[#475569] leading-relaxed">{active.subtitle}</p>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#032C48] hover:bg-[#083D61] text-white text-xs sm:text-sm font-bold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F15F22] focus-visible:ring-offset-2"
            >
              <WhatsAppIcon className="w-4 h-4 text-[#25D366] shrink-0" />
              <span>{active.ctaLabel}</span>
            </a>
          </div>

          <div className="md:col-span-7 divide-y divide-[#E2E8F0] md:border-s md:border-[#E2E8F0] md:ps-7">
            {active.points.map((pt, idx) => {
              const Icon = icons[idx] || Check;
              return (
                <div key={idx} className="flex items-start gap-3.5 py-4 first:pt-0 last:pb-0">
                  <span className="w-8 h-8 rounded-lg bg-[#FCEEE7] text-[#F15F22] flex items-center justify-center shrink-0 mt-0.5">
                    <Icon className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 space-y-1">
                    <h4 className="text-sm font-bold text-[#032C48] leading-snug">{pt.title}</h4>
                    <p className="text-xs sm:text-[13px] text-[#475569] leading-relaxed">{pt.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {proofCallout && (
        <a
          href="#proofs"
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#032C48] hover:text-[#F15F22] transition-colors"
        >
          <ShieldCheck className="w-4 h-4 text-[#0E6245] shrink-0" aria-hidden="true" />
          <span>{proofCallout}</span>
          <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        </a>
      )}
    </div>
  );
}

/**
 * 5. Document-First Official Approvals Gallery inside a warm linen folio frame.
 */
export function ApprovalsGallery({ isRTL = true, currentLang = "ar", proofs = [], onInspect }) {
  return (
    <div className="bg-[#EEF4F8]/75 rounded-lg p-4 sm:p-6 border border-[#E2E8F0]">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {proofs.map((proof) => (
          <article
            key={proof.id}
            className="group bg-white rounded-lg border border-[#E2E8F0] p-3 shadow-[0_1px_2px_rgba(3,44,72,0.04)] hover:shadow-[0_12px_28px_-14px_rgba(3,44,72,0.2)] transition-shadow flex flex-col"
          >
            {/* Paper Sheet Preview */}
            <button
              type="button"
              onClick={() => onInspect(proof)}
              aria-label={`${isRTL ? "معاينة" : "Inspect"}: ${proof.title}`}
              className="relative w-full aspect-[4/3] rounded-lg overflow-hidden bg-[#F8FAFC] border border-[#E2E8F0] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F15F22]"
            >
              <img
                src={getOptimizedImageUrl(proof.image, { variant: "thumb", width: 520 })}
                alt={proof.alt}
                loading="lazy"
                decoding="async"
                width="320"
                height="240"
                className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none"
              />
              <span className="sr-only">{isRTL ? "تكبير الوثيقة" : "View document"}</span>
              <div className="absolute inset-0 bg-[#032C48]/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white text-[#032C48] text-xs font-bold shadow-md">
                  <ZoomIn className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{isRTL ? "تكبير الوثيقة" : "View document"}</span>
                </span>
              </div>
            </button>

            <div className="pt-3 px-1 flex-1 flex flex-col justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold text-[#64748B] truncate">
                  <bdi dir="ltr">{proof.authority}</bdi> · {proof.validity}
                </p>
                <h3 className={`text-sm font-bold text-[#032C48] mt-1 leading-snug line-clamp-2 ${isRTL ? "font-cairo" : "font-heading"}`}>
                  {proof.title}
                </h3>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-[#EEF2F6] text-xs">
                <button
                  type="button"
                  onClick={() => onInspect(proof)}
                  className="font-bold text-[#032C48] hover:text-[#F15F22] transition-colors cursor-pointer"
                >
                  {isRTL ? "معاينة" : "Inspect"}
                </button>
                <Link
                  to={`/${currentLang}/article/${proof.articleSlug}/`}
                  className="inline-flex items-center gap-0.5 font-semibold text-[#F15F22] hover:text-[#032C48] transition-colors"
                >
                  <span>{isRTL ? "اقرأ القصة" : "Case study"}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

/**
 * 6. Open-Canvas Hairline FAQ Accordion (zero boxy card clutter).
 */
export function HairlineFaq({ faqs = [], openFaq, onToggle, isRTL = true }) {
  return (
    <div className="border-t border-[#CBD5E1] divide-y divide-[#CBD5E1]">
      {faqs.map((faq, idx) => {
        const isOpen = openFaq === idx;
        return (
          <div key={idx}>
            <button
              type="button"
              id={`faq-button-${idx}`}
              aria-expanded={isOpen}
              aria-controls={`faq-answer-${idx}`}
              onClick={() => onToggle(idx)}
              className="w-full py-5 flex items-start justify-between gap-4 text-start font-bold text-[15px] sm:text-[17px] text-[#032C48] hover:text-[#F15F22] transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F15F22] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F8FAFB]"
            >
              <span className={`leading-snug ${isRTL ? "font-cairo" : "font-heading"}`}>{faq.q}</span>
              <span
                aria-hidden="true"
                className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border transition-colors mt-0.5 ${
                  isOpen
                    ? "bg-[#032C48] border-[#032C48] text-white"
                    : "bg-white border-[#CBD5E1] text-[#032C48]"
                }`}
              >
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-200 motion-reduce:transition-none ${
                    isOpen ? "rotate-180" : ""
                  }`}
                />
              </span>
            </button>
            {isOpen && (
              <div
                id={`faq-answer-${idx}`}
                role="region"
                aria-labelledby={`faq-button-${idx}`}
                className="pb-5 pe-8 text-sm sm:text-[15px] text-[#475569] leading-[1.75] max-w-[66ch]"
              >
                {faq.a}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

/**
 * 7. Filterable Guides Reading Shelf (all 12 internal SEO links stay in DOM under "All").
 */
export function GuidesShelf({ isRTL = true, currentLang = "ar", guides = [] }) {
  const [group, setGroup] = useState("all");

  const filters = [
    { id: "all", label: isRTL ? `الكل (${guides.length})` : `All (${guides.length})` },
    { id: "requirements", label: isRTL ? "الشروط والضرائب" : "Income & Tax" },
    { id: "process", label: isRTL ? "التقديم والتجديد" : "Filing & Renewal" },
    { id: "life", label: isRTL ? "العائلة والمعيشة" : "Family & Living" },
  ];

  const visible = useMemo(
    () => (group === "all" ? guides : guides.filter((g) => g.group === group)),
    [group, guides]
  );

  return (
    <div className="bg-white rounded-lg border border-[#E2E8F0] overflow-hidden">
      <div className="px-5 sm:px-6 py-4 bg-[#F8FAFC] border-b border-[#E2E8F0] flex flex-wrap items-center gap-2">
        {filters.map((f) => {
          const active = group === f.id;
          return (
            <button
              key={f.id}
              type="button"
              aria-pressed={active}
              onClick={() => setGroup(f.id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F15F22] ${
                active
                  ? "bg-[#032C48] text-white"
                  : "bg-white border border-[#E2E8F0] text-[#475569] hover:border-[#032C48] hover:text-[#032C48]"
              }`}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2">
        {visible.map((guide, idx) => (
          <Link
            key={guide.slug}
            to={`/${currentLang}/article/${guide.slug}/`}
            className={`group flex items-start justify-between gap-3 p-4 sm:p-5 hover:bg-[#F8FAFC] transition-colors border-[#E2E8F0] ${
              idx >= 1 ? "border-t" : ""
            } ${idx === 1 ? "sm:border-t-0" : ""} ${
              idx % 2 === 1 ? "sm:border-s" : ""
            }`}
          >
            <div className="min-w-0 space-y-1">
              <span className="text-[11px] font-semibold text-[#F15F22] block">{guide.tag}</span>
              <h3 className={`text-sm font-bold text-[#032C48] group-hover:text-[#F15F22] transition-colors leading-snug ${isRTL ? "font-cairo" : "font-heading"}`}>
                {guide.title}
              </h3>
              <p className="text-xs text-[#64748B] leading-relaxed line-clamp-1">{guide.desc}</p>
            </div>
            <ArrowUpRight
              className="w-4 h-4 text-[#94A3B8] group-hover:text-[#F15F22] shrink-0 mt-1 transition-colors"
              aria-hidden="true"
            />
          </Link>
        ))}
      </div>
    </div>
  );
}
