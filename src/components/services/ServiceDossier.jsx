import React, { memo, useState, useMemo, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Check,
  Minus,
  Plus,
  Users,
  Info,
  MessageCircle,
  Mail,
  MapPin,
  Clock,
  ArrowUpRight,
  ChevronDown,
} from "lucide-react";
import { CONTACT } from "@/config/constants";

/**
 * Shared section heading matching the finalized Digital Nomad dossier system.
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
      <div className="h-[3px] w-10 bg-[#F15F22] rounded-lg mt-1" aria-hidden="true" />
    </div>
  );
}

/**
 * Hairline key-terms ledger (flat bordered, rounded-lg, tabular-nums).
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
              <dd className="text-lg sm:text-[20px] font-extrabold text-[#032C48] leading-tight tabular-nums tracking-[-0.01em]">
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
 * Open-canvas 2-column benefits list with crisp bottom hairlines (zero nested boxes).
 */
export function OpenBenefitsList({ items = [] }) {
  return (
    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5 pt-2">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <li
            key={item.title}
            className="flex items-start gap-3.5 pb-5 border-b border-[#E2E8F0]"
          >
            {Icon && (
              <Icon className="w-5 h-5 text-[#F15F22] shrink-0 mt-0.5" aria-hidden="true" />
            )}
            <div className="min-w-0">
              <h3 className="text-sm sm:text-[15px] font-bold text-[#032C48] leading-snug">
                {item.title}
              </h3>
              <p className="text-xs sm:text-[13.5px] text-[#475569] leading-relaxed mt-1">
                {item.desc}
              </p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/**
 * Calm warm-parchment legal notice matching CrossWorld's #FFF8F0 alert surface.
 */
export function CalmNotice({ id, title, text, isRTL = true, children }) {
  return (
    <div
      id={id}
      className="scroll-mt-28 flex items-start gap-3 p-4 sm:p-5 rounded-lg bg-[#FFF8F0] border border-orange-200/80 text-[#334155]"
    >
      <Info className="w-4 h-4 text-[#F15F22] shrink-0 mt-1" aria-hidden="true" />
      <div className="text-xs sm:text-[13.5px] leading-relaxed min-w-0 flex-1 space-y-2">
        <div>
          {title && (
            <strong className={`text-[#032C48] font-bold me-1.5 ${isRTL ? "font-cairo" : "font-heading"}`}>
              {title}
            </strong>
          )}
          {text}
        </div>
        {children}
      </div>
    </div>
  );
}

/**
 * Clean borderless soft-well numbered process timeline (matches the single dossier surface).
 */
export function DossierStepsList({ steps = [], isRTL = true }) {
  return (
    <div className="bg-[#F8FAFC] rounded-lg px-5 py-2 sm:px-6 divide-y divide-[#E2E8F0]">
      {steps.map((step, idx) => (
        <div key={step.title || idx} className="flex items-start gap-4 py-4">
          <span className="w-7 h-7 rounded-lg bg-[#032C48] text-white font-extrabold text-xs flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
            {idx + 1}
          </span>
          <div className="min-w-0 flex-1 space-y-1">
            <h3 className={`font-bold text-sm sm:text-[15px] text-[#032C48] leading-snug ${isRTL ? "font-cairo" : "font-heading"}`}>
              {step.title}
            </h3>
            <p className="text-xs sm:text-[13.5px] text-[#475569] leading-relaxed">
              {step.desc}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Clean mobile/tablet mid-page advisory prompt (warm parchment, rounded-lg).
 */
export function ServiceMobileCta({
  title,
  desc,
  ctaLabel,
  ctaTo,
  whatsappUrl,
  whatsappLabel,
  isRTL = true,
}) {
  return (
    <div className="lg:hidden bg-[#FFF8F0] border border-orange-200/80 rounded-lg p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="space-y-1">
        <h3 className={`text-base font-bold text-[#032C48] ${isRTL ? "font-cairo" : "font-heading"}`}>
          {title}
        </h3>
        <p className="text-xs text-[#334155]">{desc}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2.5 shrink-0">
        <Link
          to={ctaTo}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#F15F22] hover:bg-[#d94f18] text-white text-xs font-bold rounded-lg transition-colors"
        >
          <span>{ctaLabel}</span>
          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
        </Link>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-white hover:bg-[#F8FAFC] text-[#032C48] border border-[#E2E8F0] text-xs font-bold rounded-lg transition-colors"
        >
          <MessageCircle className="w-3.5 h-3.5 text-[#0E6245]" aria-hidden="true" />
          <span>{whatsappLabel || (isRTL ? "واتساب" : "WhatsApp")}</span>
        </a>
      </div>
    </div>
  );
}

/**
 * Open borderless hairline FAQ accordion matching the dossier aesthetic.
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
              className="w-full py-5 flex items-start justify-between gap-4 text-start font-bold text-[15px] sm:text-[17px] text-[#032C48] hover:text-[#F15F22] transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F15F22] focus-visible:ring-offset-2"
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
 * Compact 2-column reading shelf keeping every SEO article link visible in DOM.
 * Supports optional `filters` array (`[{ id, label }]`) when guides define `group`.
 */
export function GuidesShelf({ isRTL = true, currentLang = "ar", guides = [], filters = null }) {
  const [group, setGroup] = useState("all");

  const visible = useMemo(
    () => (filters && group !== "all" ? guides.filter((g) => g.group === group) : guides),
    [filters, group, guides]
  );

  return (
    <div className="bg-white rounded-lg border border-[#E2E8F0] overflow-hidden">
      {filters && filters.length > 0 && (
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
      )}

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
              {guide.tag && (
                <span className="text-[11px] font-semibold text-[#F15F22] block">
                  {guide.tag}
                </span>
              )}
              <h3 className={`text-sm font-bold text-[#032C48] group-hover:text-[#F15F22] transition-colors leading-snug ${isRTL ? "font-cairo" : "font-heading"}`}>
                {guide.title}
              </h3>
              {guide.desc && (
                <p className="text-xs text-[#64748B] leading-relaxed line-clamp-2">
                  {guide.desc}
                </p>
              )}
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

/**
 * Interactive IPREM Financial Calculator for Spain's Non-Lucrative Visa (400% + 100% per dependent).
 * IPREM 2026 = €600/mo (€7,200/yr).
 */
const IPREM_MONTHLY = 600;
const IPREM_ANNUAL = 7200;

export function IpremCalculator({ isRTL = true, tipText }) {
  const [dependents, setDependents] = useState(0);

  const calc = useMemo(() => {
    const baseMonthly = IPREM_MONTHLY * 4; // €2,400
    const baseAnnual = IPREM_ANNUAL * 4; // €28,800
    const depMonthly = dependents * IPREM_MONTHLY;
    const depAnnual = dependents * IPREM_ANNUAL;
    const totalMonthly = baseMonthly + depMonthly;
    const totalAnnual = baseAnnual + depAnnual;
    const percent = 400 + dependents * 100;
    return {
      baseMonthly,
      depMonthly,
      totalMonthly,
      totalAnnual,
      percent,
      baseShare: (baseAnnual / totalAnnual) * 100,
      depShare: (depAnnual / totalAnnual) * 100,
    };
  }, [dependents]);

  const formatEuro = (n) => {
    const num = new Intl.NumberFormat("en-US").format(n);
    return isRTL ? `${num} €` : `€${num}`;
  };

  const rows = [
    {
      label: isRTL ? "المتقدم الرئيسي فقط" : "Main applicant only",
      rule: "400% IPREM",
      monthly: formatEuro(2400),
      annual: formatEuro(28800),
    },
    {
      label: isRTL ? "مع الزوج أو مُعال واحد" : "With spouse or 1 dependent",
      rule: "500% IPREM",
      monthly: formatEuro(3000),
      annual: formatEuro(36000),
    },
    {
      label: isRTL ? "عن كل مُعال إضافي" : "Each additional dependent",
      rule: "+100% IPREM",
      monthly: `+ ${formatEuro(600)}`,
      annual: `+ ${formatEuro(7200)}`,
    },
  ];

  return (
    <div className="bg-white rounded-lg border border-[#E2E8F0] overflow-hidden">
      <div className="grid grid-cols-1 md:grid-cols-12">
        <div className="md:col-span-7 p-6 sm:p-7 space-y-4 bg-[#F8FAFC]">
          <div className="space-y-1">
            <h3 className={`text-base sm:text-lg font-bold text-[#032C48] ${isRTL ? "font-cairo" : "font-heading"}`}>
              {isRTL ? "احسب الملاءة المالية المطلوبة" : "Calculate required savings"}
            </h3>
            <p className="text-xs sm:text-[13px] text-[#64748B] leading-relaxed">
              {isRTL
                ? "استناداً إلى مؤشر IPREM الرسمي (600 € شهرياً / 7,200 € سنوياً)."
                : "Based on Spain's IPREM benchmark (€600/month, €7,200/year)."}
            </p>
          </div>

          <div className="w-full flex items-center justify-between gap-3 p-4 rounded-lg bg-white border border-[#E2E8F0]">
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-9 h-9 rounded-lg bg-[#EEF4F8] text-[#032C48] flex items-center justify-center shrink-0">
                <Users className="w-4 h-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <div className="text-sm font-bold text-[#032C48]">
                  {isRTL ? "أفراد الأسرة المرافقون" : "Accompanying dependents"}
                </div>
                <div className="text-xs text-[#64748B] tabular-nums">
                  <bdi dir="ltr">+100% IPREM</bdi> ·{" "}
                  <bdi dir="ltr">{isRTL ? "+7,200 €" : "+€7,200"}</bdi>
                  {isRTL ? " سنوياً" : "/yr"}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setDependents((d) => Math.max(0, d - 1))}
                disabled={dependents === 0}
                aria-label={isRTL ? "إنقاص عدد المرافقين" : "Decrease dependents"}
                className="w-8 h-8 rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] text-[#032C48] flex items-center justify-center hover:border-[#032C48] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F15F22]"
              >
                <Minus className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <span className="w-6 text-center text-sm font-extrabold text-[#032C48] tabular-nums" aria-live="polite">
                {dependents}
              </span>
              <button
                type="button"
                onClick={() => setDependents((d) => Math.min(6, d + 1))}
                disabled={dependents === 6}
                aria-label={isRTL ? "زيادة عدد المرافقين" : "Increase dependents"}
                className="w-8 h-8 rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] text-[#032C48] flex items-center justify-center hover:border-[#032C48] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F15F22]"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        <div
          className="md:col-span-5 p-6 sm:p-7 bg-[#032C48] text-white flex flex-col justify-between gap-5 relative overflow-hidden"
          aria-live="polite"
        >
          <div className="relative z-10 space-y-1.5">
            <div className="text-xs font-semibold text-white/75">
              {isRTL ? "الرصيد السنوي المطلوب للسنة الأولى" : "Required annual funds (Year 1)"}
            </div>
            <div className="flex items-baseline gap-2.5 flex-wrap">
              <span className="text-3xl sm:text-[40px] font-extrabold tracking-[-0.025em] leading-none text-white tabular-nums">
                <bdi dir="ltr">{formatEuro(calc.totalAnnual)}</bdi>
              </span>
              <span className="text-xs font-semibold text-[#FDE6D8] bg-[#F15F22]/25 border border-[#F15F22]/40 px-2.5 py-1 rounded-lg tabular-nums">
                <bdi dir="ltr">{calc.percent}% IPREM</bdi>
              </span>
            </div>
            <p className="text-sm text-white/80 tabular-nums pt-1">
              {isRTL ? "يعادل شهرياً: " : "Monthly equivalent: "}
              <strong className="text-white font-bold">
                <bdi dir="ltr">{formatEuro(calc.totalMonthly)}</bdi>
              </strong>
            </p>
          </div>

          <div className="relative z-10 space-y-2">
            <div className="h-2.5 w-full rounded-lg bg-white/15 overflow-hidden flex gap-0.5">
              <div
                style={{ width: `${calc.baseShare}%` }}
                className="h-full bg-white transition-[width] duration-300 motion-reduce:transition-none"
              />
              {dependents > 0 && (
                <div
                  style={{ width: `${calc.depShare}%` }}
                  className="h-full bg-[#F15F22] transition-[width] duration-300 motion-reduce:transition-none"
                />
              )}
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-white/85 tabular-nums">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-white" aria-hidden="true" />
                {isRTL ? "الأساسي" : "Applicant"} <bdi dir="ltr">{formatEuro(calc.baseMonthly)}</bdi>
              </span>
              {dependents > 0 && (
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#F15F22]" aria-hidden="true" />
                  {isRTL ? `${dependents} مرافق` : `${dependents} dependent${dependents > 1 ? "s" : ""}`}{" "}
                  <bdi dir="ltr">+{formatEuro(calc.depMonthly)}</bdi>
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-[#E2E8F0] overflow-x-auto">
        <table className="w-full text-xs sm:text-sm border-collapse">
          <thead>
            <tr className="bg-[#F1F5F9] text-[#64748B]">
              <th scope="col" className="py-2.5 px-5 text-start font-semibold">
                {isRTL ? "تكوين الأسرة" : "Household tier"}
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
            {rows.map((row) => (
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
 * Shared sticky advisory sidebar matching NomadasDigitales 1:1.
 */
export const ServiceSidebar = memo(function ServiceSidebar({
  tocItems = [],
  activeSection,
  isRTL = true,
  ctaTitle,
  ctaDesc,
  ctaLabel,
  ctaTo,
  whatsappUrl,
  whatsappLabel,
  timeframeLabel,
}) {
  return (
    <aside className="space-y-7 hidden lg:block">
      {/* Primary Consultation Card */}
      <div className="bg-[#032C48] text-white p-6 rounded-lg shadow-[0_18px_42px_-16px_rgba(3,44,72,0.45)] relative overflow-hidden">
        <div
          className="absolute -bottom-12 -end-12 w-40 h-40 opacity-[0.09] pointer-events-none select-none"
          aria-hidden="true"
        >
          <img
            src="/images/logostencil.svg"
            alt=""
            width="160"
            height="160"
            decoding="async"
            className="w-full h-full object-contain"
          />
        </div>
        <div
          className="absolute -top-16 -start-12 w-40 h-40 rounded-full bg-[#F15F22]/15 blur-3xl pointer-events-none"
          aria-hidden="true"
        />

        <div className="relative z-10 space-y-5">
          <div className="space-y-2">
            <h3 className={`text-xl font-extrabold text-white leading-snug ${isRTL ? "font-cairo" : "font-heading"}`}>
              {ctaTitle}
            </h3>
            <p className="text-sm text-white/80 leading-relaxed">{ctaDesc}</p>
          </div>

          <div className="space-y-2.5">
            <Link
              to={ctaTo}
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 bg-[#F15F22] hover:bg-[#d94f18] text-white font-bold text-sm transition-colors rounded-lg shadow-[0_8px_20px_-6px_rgba(241,95,34,0.6)] focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#032C48]"
            >
              <span>{ctaLabel}</span>
              <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </Link>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 bg-white/10 hover:bg-white/20 text-white border border-white/20 font-bold text-sm transition-colors rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <MessageCircle className="w-4 h-4 text-[#34D399] shrink-0" aria-hidden="true" />
              <span>{whatsappLabel || (isRTL ? "راسلنا على واتساب" : "Message on WhatsApp")}</span>
            </a>
          </div>

          <div className="pt-4 border-t border-white/15 flex items-center justify-between text-[11px] text-white/75">
            <span>{isRTL ? "العربية · English · Español" : "English · العربية · Español"}</span>
            {timeframeLabel && <span className="tabular-nums">{timeframeLabel}</span>}
          </div>
        </div>
      </div>

      {/* Borderless Vertical Outline TOC */}
      {tocItems.length > 0 && (
        <nav aria-label={isRTL ? "محتويات الصفحة" : "Page contents"} className="px-1">
          <div className="text-xs font-bold text-[#64748B] mb-3">
            {isRTL ? "في هذه الصفحة" : "On this page"}
          </div>
          <ul className="border-s border-[#CBD5E1] space-y-0.5">
            {tocItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    aria-current={isActive ? "location" : undefined}
                    className={`block ps-4 py-1.5 -ms-px border-s-2 text-[13px] leading-snug transition-colors ${
                      isActive
                        ? "border-[#F15F22] text-[#032C48] font-bold"
                        : "border-transparent text-[#64748B] hover:text-[#032C48] hover:border-[#032C48]/30 font-medium"
                    }`}
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      )}

      {/* Quiet Madrid Office Info */}
      <div className="pt-5 border-t border-[#E2E8F0] px-1 space-y-2.5 text-xs text-[#64748B]">
        <div className="flex items-center gap-2 font-bold text-[#032C48]">
          <MapPin className="w-3.5 h-3.5 text-[#F15F22] shrink-0" aria-hidden="true" />
          <span>{isRTL ? "مكتب مدريد" : "Madrid office"}</span>
        </div>
        <p className="leading-relaxed">{CONTACT.address}</p>
        <div className="flex items-center gap-2">
          <Clock className="w-3.5 h-3.5 text-[#F15F22] shrink-0" aria-hidden="true" />
          <span>{isRTL ? CONTACT.workingHours : CONTACT.workingHoursEn}</span>
        </div>
        <div className="flex items-center gap-2">
          <Mail className="w-3.5 h-3.5 text-[#F15F22] shrink-0" aria-hidden="true" />
          <a
            href={`mailto:${CONTACT.email}`}
            dir="ltr"
            className="text-[#032C48] hover:text-[#F15F22] transition-colors font-medium"
          >
            {CONTACT.email}
          </a>
        </div>
      </div>
    </aside>
  );
});

/**
 * Shared 8/4 layout shell with mobile jump links, single white dossier container, and scroll-spy sidebar.
 */
export function ServiceDossierShell({
  tocItems = [],
  sidebarProps = {},
  isRTL = true,
  children,
}) {
  const [activeSection, setActiveSection] = useState(tocItems[0]?.id || "");

  useEffect(() => {
    const ids = tocItems.map((item) => item.id);
    if (!ids.length) return undefined;
    const updateActive = () => {
      if (window.scrollY < 260) {
        setActiveSection(ids[0]);
        return;
      }
      const threshold = 160;
      let current = ids[0];
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= threshold) {
          current = id;
        }
      }
      setActiveSection(current);
    };
    updateActive();
    window.addEventListener("scroll", updateActive, { passive: true });
    return () => window.removeEventListener("scroll", updateActive);
  }, [tocItems]);

  return (
    <section className="py-10 sm:py-14 lg:py-20 bg-[#F8FAFB] relative">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Mobile / Tablet Jump Links */}
        {tocItems.length > 0 && (
          <nav
            aria-label={isRTL ? "انتقل إلى قسم" : "Jump to section"}
            className="lg:hidden mb-8 -mx-4 px-4 overflow-x-auto no-scrollbar"
          >
            <div className="flex items-center gap-2 w-max">
              {tocItems.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className="px-3.5 py-2 rounded-lg bg-white border border-[#E2E8F0] text-xs font-semibold text-[#032C48] hover:border-[#F15F22] hover:text-[#F15F22] transition-colors whitespace-nowrap"
                >
                  {item.label}
                </a>
              ))}
            </div>
          </nav>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_310px] xl:grid-cols-[minmax(0,1fr)_320px] gap-8 lg:gap-10 items-start">
          {/* Unified Single White Dossier Container */}
          <div className="min-w-0">
            <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-[0_1px_2px_rgba(3,44,72,0.04),0_14px_34px_-18px_rgba(3,44,72,0.1)] px-5 py-7 sm:p-8 lg:p-10 divide-y divide-[#E2E8F0]">
              {children}
            </div>
          </div>

          {/* Sticky Sidebar Column */}
          <div className="lg:sticky lg:top-24 self-start">
            <ServiceSidebar
              tocItems={tocItems}
              activeSection={activeSection}
              isRTL={isRTL}
              {...sidebarProps}
            />
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * Check icon bullet row helper for clean eligibility lists.
 */
export function CheckBullet({ title, children }) {
  return (
    <div className="flex items-start gap-3">
      <span className="w-6 h-6 rounded-lg bg-[#E9F5F0] text-[#0E6245] flex items-center justify-center shrink-0 mt-0.5">
        <Check className="w-3.5 h-3.5" aria-hidden="true" />
      </span>
      <div className="text-sm text-[#334155] leading-relaxed min-w-0">
        {title && <strong className="text-[#032C48] block">{title}</strong>}
        {children}
      </div>
    </div>
  );
}
