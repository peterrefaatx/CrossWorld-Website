import React, { useState, useEffect, useRef } from "react";
import {
  X,
  ArrowRight,
  Copy,
  ExternalLink,
  Bookmark,
  BookmarkCheck,
  PlusCircle,
  CheckCircle2,
  FileDown,
  ShieldAlert,
  ShieldCheck,
  Stamp,
  Languages,
  Calendar,
  MapPin,
  Link2,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  User,
  Lock,
  FileText,
  Globe,
  GraduationCap,
  MoreHorizontal,
  ChevronLeft,
} from "lucide-react";
import { toast } from "sonner";
import { AdminButton } from "@/components/admin";
import { VERIFICATION_LABELS_AR, ADMISSION_STATUS_LABELS_AR } from "@/data/datacenter/schema";
import { DEGREE_PROGRAMS_CATALOG } from "@/data/datacenter/universitiesData";
import {
  FP_REGIONAL_CALENDARS_2026,
  FP_PUBLIC_CENTERS,
  FP_PRIVATE_CENTERS,
} from "@/data/datacenter/fpData";
import {
  GENERAL_EQUIVALENCY_RULES,
  USA_SUBJECT_EQUIVALENCIES,
} from "@/data/datacenter/equivalencyCountries";
import { exportConsultationPdf } from "./exportConsultationPdf";
import { UniversityRegionList } from "./UniversityRegionList";
import {
  useDataCenterStore,
  buildRecordBrief,
  formatRecordSummaryText,
} from "./useDataCenterStore";

export function VerificationBadge({ status }) {
  const styles = {
    verified: "bg-[#E6F4EA] dark:bg-[#1E8E3E]/20 text-[#137333] dark:text-[#81C995]",
    partially_verified: "bg-[#FEF7E0] dark:bg-[#3F2E12] text-[#B06000] dark:text-[#FDD663]",
    awaiting_publication: "bg-[#E8F0FE] dark:bg-[#004A77] text-[#1967D2] dark:text-[#C2E7FF]",
    outdated: "bg-[#FCE8E6] dark:bg-[#3C1E1E] text-[#C5221F] dark:text-[#F28B82]",
    unverified: "bg-[#F1F3F4] dark:bg-[#303134] text-[#5F6368] dark:text-[#9AA0A6]",
  };
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold ${
        styles[status] || styles.unverified
      }`}
    >
      {VERIFICATION_LABELS_AR[status] || status}
    </span>
  );
}

export function RecordDetailPanel({
  record,
  onClose,
  backLabel = "رجوع",
  onSelectRecordId,
  isMobileOverlay = false,
}) {
  const {
    isSaved,
    toggleSave,
    addToConsultation,
    isInConsultation,
  } = useDataCenterStore();
  const [equivTableOpen, setEquivTableOpen] = useState(false);
  const [usTableOpen, setUsTableOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    setMenuOpen(false);
    setEquivTableOpen(false);
    setUsTableOpen(false);
  }, [record?.id]);

  useEffect(() => {
    if (!menuOpen) return;
    const handleOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleEsc);
    };
  }, [menuOpen]);

  if (!record) return null;

  const saved = isSaved(record.id);
  const inConsultation = isInConsultation(record.id);
  const m = record.meta || {};

  const handleCopySummary = () => {
    const text = formatRecordSummaryText(record);
    navigator.clipboard?.writeText(text);
    toast.success("تم نسخ ملخص السجل للعميل");
  };

  const handleCopyUrl = () => {
    if (!record.officialUrl) return;
    navigator.clipboard?.writeText(record.officialUrl);
    setMenuOpen(false);
    toast.success("تم نسخ الرابط الرسمي");
  };

  const handleExportPdf = () => {
    setMenuOpen(false);
    const brief = buildRecordBrief(record);
    exportConsultationPdf({
      title: brief.title,
      subtitle: brief.subtitle,
      sections: brief.sections,
      fileNamePrefix: record.id,
    });
  };

  const containerClass = isMobileOverlay
    ? "fixed inset-0 h-[100dvh] z-[110] bg-[#F0F4F9] dark:bg-[#202124] flex flex-col overflow-hidden"
    : "bg-white dark:bg-[#282A2C] rounded-2xl border-0 shadow-none flex flex-col max-h-[calc(100vh-6rem)] overflow-hidden";

  return (
    <aside
      className={containerClass}
      aria-label={isMobileOverlay ? "تفاصيل السجل على الموبايل" : "تفاصيل السجل"}
    >
      {/* Clean Header Strip (Matches AdminCardSubStrip with iOS safe-area-inset-top clearance) */}
      <div
        className="px-4 pb-3.5 sm:p-5 bg-[#F8F9FA] dark:bg-[#282A2C] border-b border-[#E8EAED] dark:border-[#3C4043] shrink-0 space-y-2.5"
        style={
          isMobileOverlay
            ? { paddingTop: "calc(0.85rem + env(safe-area-inset-top, 0px))" }
            : { paddingTop: "1rem" }
        }
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5 min-w-0">
            {isMobileOverlay && (
              <AdminButton
                variant="outline"
                size="xs"
                icon={ArrowRight}
                onClick={onClose}
                className="ml-1"
              >
                {backLabel}
              </AdminButton>
            )}
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#D3E3FD] dark:bg-[#004A77] text-[#202124] dark:text-[#C2E7FF]">
              {record.categoryLabel}
            </span>
            <VerificationBadge status={record.verificationStatus} />
            {record.lastVerifiedAt && (
              <span className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6] tabular-nums">
                <bdi dir="ltr">{record.lastVerifiedAt}</bdi>
              </span>
            )}
          </div>

          {!isMobileOverlay && onClose && (
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-[#E8EAED] dark:hover:bg-[#303134] text-[#5F6368] dark:text-[#9AA0A6] cursor-pointer shrink-0"
              aria-label="إغلاق اللوحة"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Title */}
        <div>
          <h2 className="text-base sm:text-lg font-bold text-[#202124] dark:text-[#E8EAED] leading-snug">
            {record.titleAr}
          </h2>
          {record.titleEs && record.titleEs !== record.titleAr && (
            <div className="text-xs text-[#5F6368] dark:text-[#9AA0A6] mt-0.5">
              <bdi dir="ltr">{record.titleEs}</bdi>
            </div>
          )}
          {record.location && (
            <div className="flex items-center gap-1 text-[11px] text-[#5F6368] dark:text-[#9AA0A6] mt-1">
              <MapPin className="w-3 h-3 shrink-0" />
              <span>{record.location}</span>
            </div>
          )}
        </div>

        {/* Desktop Action Toolbar (Hidden on mobile where sticky bottom thumb bar takes over) */}
        {!isMobileOverlay && (
          <div className="flex items-center gap-2 pt-0.5">
            <AdminButton
              variant="primary"
              size="sm"
              icon={Copy}
              onClick={handleCopySummary}
            >
              نسخ ملخص للعميل
            </AdminButton>

            <AdminButton
              variant={inConsultation ? "secondary" : "outline"}
              size="sm"
              icon={inConsultation ? CheckCircle2 : PlusCircle}
              onClick={() => addToConsultation(record.id)}
            >
              {inConsultation ? "في الاستشارة" : "أضف للاستشارة"}
            </AdminButton>

            <div className="relative mr-auto" ref={menuRef}>
              <AdminButton
                variant="secondary"
                size="sm"
                icon={MoreHorizontal}
                onClick={() => setMenuOpen((v) => !v)}
                aria-label="المزيد من الإجراءات"
              >
                <span className="hidden sm:inline">إجراءات</span>
              </AdminButton>

              {menuOpen && (
                <div className="absolute left-0 mt-1.5 w-48 rounded-xl bg-white dark:bg-[#303134] shadow-xl p-1.5 z-30 text-xs space-y-0.5">
                  <button
                    type="button"
                    onClick={handleExportPdf}
                    className="w-full px-3 py-2 rounded-lg text-right flex items-center gap-2 hover:bg-[#F1F3F4] dark:hover:bg-[#3C4043] text-[#202124] dark:text-[#E8EAED] cursor-pointer"
                  >
                    <FileDown className="w-3.5 h-3.5 text-[#1A73E8] dark:text-[#8AB4F8]" />
                    <span>تصدير PDF للاستشارة</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      toggleSave(record.id);
                      setMenuOpen(false);
                    }}
                    className="w-full px-3 py-2 rounded-lg text-right flex items-center gap-2 hover:bg-[#F1F3F4] dark:hover:bg-[#3C4043] text-[#202124] dark:text-[#E8EAED] cursor-pointer"
                  >
                    {saved ? (
                      <BookmarkCheck className="w-3.5 h-3.5 text-[#1A73E8] dark:text-[#8AB4F8]" />
                    ) : (
                      <Bookmark className="w-3.5 h-3.5 text-[#5F6368] dark:text-[#9AA0A6]" />
                    )}
                    <span>{saved ? "إزالة من المحفوظات" : "حفظ السجل"}</span>
                  </button>
                  {record.officialUrl && (
                    <>
                      <button
                        type="button"
                        onClick={handleCopyUrl}
                        className="w-full px-3 py-2 rounded-lg text-right flex items-center gap-2 hover:bg-[#F1F3F4] dark:hover:bg-[#3C4043] text-[#202124] dark:text-[#E8EAED] cursor-pointer"
                      >
                        <Link2 className="w-3.5 h-3.5 text-[#5F6368] dark:text-[#9AA0A6]" />
                        <span>نسخ الرابط الرسمي</span>
                      </button>
                      <a
                        href={record.officialUrl}
                        target="_blank"
                        rel="noreferrer"
                        onClick={() => setMenuOpen(false)}
                        className="w-full px-3 py-2 rounded-lg text-right flex items-center gap-2 hover:bg-[#F1F3F4] dark:hover:bg-[#3C4043] text-[#1A73E8] dark:text-[#8AB4F8] font-semibold"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>فتح المصدر الرسمي</span>
                      </a>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 text-xs bg-white dark:bg-[#282A2C]">
        {record.type === "country" && m.country && (
          <CountryDetailBody
            country={m.country}
            equivTableOpen={equivTableOpen}
            setEquivTableOpen={setEquivTableOpen}
            usTableOpen={usTableOpen}
            setUsTableOpen={setUsTableOpen}
          />
        )}

        {record.type === "degree" && m.degree && (
          <DegreeDetailBody
            degree={m.degree}
            pubUnis={m.pubUnis}
            privUnis={m.privUnis}
            onSelectRecordId={onSelectRecordId}
          />
        )}

        {(record.type === "public_university" || record.type === "private_university") && m.university && (
          <UniversityDetailBody
            uni={m.university}
            isPublic={m.isPublic}
            calendar={m.calendar}
            onSelectRecordId={onSelectRecordId}
          />
        )}

        {record.type === "fp_program" && m.cycle && (
          <FpCycleDetailBody cycle={m.cycle} onSelectRecordId={onSelectRecordId} />
        )}

        {record.type === "public_fp_portal" && m.portal && (
          <FpPortalDetailBody portal={m.portal} calendar={m.calendar} />
        )}

        {record.type === "private_fp" && m.provider && <FpPrivateDetailBody provider={m.provider} />}

        {record.type === "fp_familia" && m.familia && (
          <div className="p-3.5 rounded-xl bg-[#F8F9FA] dark:bg-[#202124] space-y-2">
            <div className="font-bold text-[#202124] dark:text-white">
              مجال مهني رسمي — <bdi dir="ltr">{m.familia.code}</bdi>
            </div>
            <p className="text-[#5F6368] dark:text-[#9AA0A6]">
              أحد المجالات المهنية الـ 26 الرسمية في إسبانيا على بوابة TodoFP. يشمل تخصصات بدرجات A إلى E.
            </p>
          </div>
        )}

        {record.type === "procedure" && <ProcedureDetailBody meta={m} />}

        {record.type === "admission_calendar" && m.calendar && (
          <CalendarDetailBody kind={m.kind} calendar={m.calendar} />
        )}

        {record.type === "profession" && (
          <div className="p-3.5 rounded-xl bg-[#FEF7E0] dark:bg-[#3F2E12] text-[#B06000] dark:text-[#FDD663] space-y-2">
            <div className="font-bold flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>مهنة منظمة قانوناً في إسبانيا</span>
            </div>
            <p>
              {m.isFutureUpdate
                ? m.detail?.note
                : "تستلزم معادلة مهنية (Homologación) أو الحصول على الدرجة الإسبانية المؤهِّلة والماجستير الإلزامي أو القيد النقابي قبل مزاولة العمل."}
            </p>
            {m.detail?.effectiveFrom && (
              <div className="font-semibold">
                تاريخ النفاذ المرتقب: <bdi dir="ltr">{m.detail.effectiveFrom}</bdi>
              </div>
            )}
          </div>
        )}

        {/* Legal / Verification Trace Footer */}
        <div className="p-3 rounded-xl bg-[#F8F9FA] dark:bg-[#202124] text-[11px] text-[#5F6368] dark:text-[#9AA0A6] space-y-1">
          <div className="font-semibold text-[#202124] dark:text-[#E8EAED]">
            المصدر والتحقق الرسمي
          </div>
          {record.officialUrl && (
            <a
              href={record.officialUrl}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1 text-[#1A73E8] dark:text-[#8AB4F8] hover:underline break-all"
            >
              <ExternalLink className="w-3 h-3 shrink-0" />
              <bdi dir="ltr">{record.officialUrl}</bdi>
            </a>
          )}
          <div>
            آخر مراجعة مستقلة: <bdi dir="ltr">{record.lastVerifiedAt || "2026-11-30"}</bdi>
          </div>
        </div>
      </div>

      {/* Mobile Sticky Bottom Thumb Dock */}
      {isMobileOverlay && (
        <div
          className="shrink-0 px-3.5 pt-2.5 bg-white dark:bg-[#282A2C] border-t border-[#E8EAED] dark:border-[#3C4043] flex items-center gap-2"
          style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
        >
          <AdminButton
            variant="primary"
            size="md"
            icon={Copy}
            onClick={handleCopySummary}
            className="flex-1"
          >
            نسخ ملخص للعميل
          </AdminButton>

          <AdminButton
            variant={inConsultation ? "secondary" : "outline"}
            size="md"
            icon={inConsultation ? CheckCircle2 : PlusCircle}
            onClick={() => addToConsultation(record.id)}
          >
            {inConsultation ? "مضاف" : "استشارة"}
          </AdminButton>

          <div className="relative" ref={menuRef}>
            <AdminButton
              variant="secondary"
              size="icon"
              icon={MoreHorizontal}
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="المزيد من الإجراءات"
              className="h-9 w-9"
            />

            {menuOpen && (
              <div className="absolute bottom-full left-0 mb-2 w-52 rounded-2xl bg-white dark:bg-[#303134] shadow-2xl border border-[#E8EAED] dark:border-[#3C4043] p-1.5 z-40 text-xs space-y-0.5">
                <button
                  type="button"
                  onClick={handleExportPdf}
                  className="w-full px-3 py-2.5 rounded-xl text-right flex items-center gap-2 hover:bg-[#F1F3F4] dark:hover:bg-[#3C4043] text-[#202124] dark:text-[#E8EAED] cursor-pointer"
                >
                  <FileDown className="w-4 h-4 text-[#1A73E8] dark:text-[#8AB4F8]" />
                  <span>تصدير PDF للاستشارة</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    toggleSave(record.id);
                    setMenuOpen(false);
                  }}
                  className="w-full px-3 py-2.5 rounded-xl text-right flex items-center gap-2 hover:bg-[#F1F3F4] dark:hover:bg-[#3C4043] text-[#202124] dark:text-[#E8EAED] cursor-pointer"
                >
                  {saved ? (
                    <BookmarkCheck className="w-4 h-4 text-[#1A73E8] dark:text-[#8AB4F8]" />
                  ) : (
                    <Bookmark className="w-4 h-4 text-[#5F6368] dark:text-[#9AA0A6]" />
                  )}
                  <span>{saved ? "إزالة من المحفوظات" : "حفظ السجل"}</span>
                </button>
                {record.officialUrl && (
                  <>
                    <button
                      type="button"
                      onClick={handleCopyUrl}
                      className="w-full px-3 py-2.5 rounded-xl text-right flex items-center gap-2 hover:bg-[#F1F3F4] dark:hover:bg-[#3C4043] text-[#202124] dark:text-[#E8EAED] cursor-pointer"
                    >
                      <Link2 className="w-4 h-4 text-[#5F6368] dark:text-[#9AA0A6]" />
                      <span>نسخ الرابط الرسمي</span>
                    </button>
                    <a
                      href={record.officialUrl}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => setMenuOpen(false)}
                      className="w-full px-3 py-2.5 rounded-xl text-right flex items-center gap-2 hover:bg-[#F1F3F4] dark:hover:bg-[#3C4043] text-[#1A73E8] dark:text-[#8AB4F8] font-semibold"
                    >
                      <ExternalLink className="w-4 h-4" />
                      <span>فتح المصدر الرسمي</span>
                    </a>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </aside>
  );
}

function CountryDetailBody({
  country,
  equivTableOpen,
  setEquivTableOpen,
  usTableOpen,
  setUsTableOpen,
}) {
  const isDiplomatic = country.legalizationType === "diplomatic";
  const isEu = country.legalizationType === "eu_exempt";

  return (
    <div className="space-y-3">
      <div
        className={`p-3.5 rounded-xl space-y-1.5 ${
          isDiplomatic
            ? "bg-[#FEF7E0] dark:bg-[#3F2E12] text-[#B06000] dark:text-[#FDD663]"
            : "bg-[#E6F4EA] dark:bg-[#1E8E3E]/20 text-[#137333] dark:text-[#81C995]"
        }`}
      >
        <div className="font-bold flex items-center gap-1.5">
          <Stamp className="w-4 h-4 shrink-0" />
          <span>{country.legalizationLabel}</span>
        </div>
        <ul className="space-y-1">
          {country.legalizationSteps.map((step) => (
            <li key={step} className="flex items-start gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>{step}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="p-3 rounded-xl bg-[#F8F9FA] dark:bg-[#202124] space-y-1">
        <div className="font-bold flex items-center gap-1.5">
          <Languages className="w-4 h-4 text-[#1A73E8] dark:text-[#8AB4F8]" />
          <span>
            الترجمة الرسمية للإسبانية: {country.translationRequired ? "إلزامية" : "غير مطلوبة"}
          </span>
        </div>
        <p className="text-[#5F6368] dark:text-[#9AA0A6]">{country.translationNote}</p>
      </div>

      <div className="space-y-1.5">
        <div className="font-bold text-[#202124] dark:text-[#E8EAED]">
          الأوراق المطلوبة للمعادلة (ثانوي / ما قبل الجامعي):
        </div>
        <div className="rounded-xl bg-[#F8F9FA] dark:bg-[#202124] divide-y divide-[#E8EAED] dark:divide-[#3C4043]">
          {[
            { Icon: User, text: "جواز السفر أو بطاقة الهوية سارية المفعول" },
            {
              Icon: Lock,
              text: `الشهادة الأصلية مصدقة (${
                isEu ? "معفاة EU" : isDiplomatic ? "مسار دبلوماسي" : "أبوستيل لاهاي"
              }) — في بلد الإصدار وعلى الأصل`,
            },
            { Icon: FileText, text: "كشوف الدرجات الأصلية لآخر 3 سنوات مصدقة بنفس المسار" },
            {
              Icon: Globe,
              text: country.translationRequired
                ? `ترجمة رسمية محلفة للإسبانية (${country.translationNote})`
                : "الشهادة بلغة مقبولة/إسبانية — عادةً لا تلزم ترجمة",
            },
            {
              Icon: GraduationCap,
              text: "إثبات تأهيل الشهادة لدخول الجامعات في بلدها (للتحقق الجامعي)",
            },
          ].map((row, idx) => (
            <div key={idx} className="flex items-start gap-2.5 p-2.5">
              <row.Icon className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#1A73E8] dark:text-[#8AB4F8]" />
              <span className="text-[#202124] dark:text-[#E8EAED]">{row.text}</span>
            </div>
          ))}
        </div>
      </div>

      {country.secondaryTable?.length > 0 && (
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={() => setEquivTableOpen((v) => !v)}
            className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] dark:bg-[#202124] font-semibold text-[#202124] dark:text-[#E8EAED] cursor-pointer"
          >
            <span>
              جدول مكافئات النظام الإسباني (LOE) —{" "}
              {country.inPdf ? `مرسوم ص ${country.pdfPage}` : "معايير عامة"}
            </span>
            {equivTableOpen ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </button>
          {equivTableOpen && (
            <div className="overflow-x-auto rounded-xl bg-[#F8F9FA] dark:bg-[#202124]">
              <table className="w-full text-xs text-right">
                <thead className="bg-[#E9EEF6] dark:bg-[#303134] text-[#5F6368] dark:text-[#9AA0A6]">
                  <tr>
                    <th className="p-2.5">الشهادة الأجنبية</th>
                    <th className="p-2.5">المكافئ الإسباني</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8EAED] dark:divide-[#3C4043]">
                  {country.secondaryTable.map((r, i) => (
                    <tr key={i}>
                      <td className="p-2.5">
                        <bdi dir="auto">{r.foreign}</bdi>
                      </td>
                      <td className="p-2.5 font-semibold text-[#1A73E8] dark:text-[#8AB4F8]">
                        <bdi dir="ltr">{r.spanish}</bdi>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {country.specialNotes?.length > 0 && (
        <div className="p-3.5 rounded-xl bg-[#FCE8E6] dark:bg-[#3C1E1E] text-[#D93025] dark:text-[#F28B82] space-y-1">
          <div className="font-bold flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            <span>تنبيهات خاصة بالدولة:</span>
          </div>
          {country.specialNotes.map((n) => (
            <div key={n}>• {n}</div>
          ))}
          {country.hasUsSubjectTable && (
            <button
              type="button"
              onClick={() => setUsTableOpen((v) => !v)}
              className="mt-1 underline font-semibold cursor-pointer"
            >
              {usTableOpen ? "إخفاء جدول المواد الأمريكية" : "عرض جدول المواد الأمريكية (ص 26–28)"}
            </button>
          )}
          {usTableOpen && (
            <div className="pt-2 space-y-1 text-[#202124] dark:text-[#E8EAED]">
              {USA_SUBJECT_EQUIVALENCIES.map((row) => (
                <div
                  key={row.spanish}
                  className="text-[11px] bg-white dark:bg-[#282A2C] p-2 rounded-lg"
                >
                  <strong>{row.spanish}:</strong> <bdi dir="ltr">{row.usNames.join(", ")}</bdi>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function DegreeDetailBody({ degree, pubUnis, privUnis, onSelectRecordId }) {
  const [sectorTab, setSectorTab] = useState(pubUnis.length > 0 ? "public" : "private");

  return (
    <div className="space-y-3">
      <div
        className={`p-3.5 rounded-xl space-y-1 ${
          degree.isRegulated
            ? "bg-[#FEF7E0] dark:bg-[#3F2E12] text-[#B06000] dark:text-[#FDD663]"
            : "bg-[#E6F4EA] dark:bg-[#1E8E3E]/20 text-[#137333] dark:text-[#81C995]"
        }`}
      >
        <div className="font-bold flex items-center gap-1.5">
          {degree.isRegulated ? <ShieldAlert className="w-4 h-4" /> : <ShieldCheck className="w-4 h-4" />}
          <span>{degree.isRegulated ? `تخصص منظم: ${degree.regulatedProfession}` : "تخصص غير منظم"}</span>
        </div>
        <p>{degree.anecaNote}</p>
        {degree.requiresMasterHabilitante && degree.masterName && (
          <div className="font-semibold">
            الماجستير المؤهِّل: <bdi dir="ltr">{degree.masterName}</bdi>
          </div>
        )}
      </div>

      <div className="p-3.5 rounded-xl bg-[#F8F9FA] dark:bg-[#202124] space-y-1">
        <div className="font-bold flex items-center gap-1.5">
          <Languages className="w-3.5 h-3.5 text-[#1A73E8] dark:text-[#8AB4F8]" />
          <span>متطلبات اللغة</span>
        </div>
        <p className="text-[#5F6368] dark:text-[#9AA0A6]">{degree.languageReq}</p>
      </div>

      <div className="grid grid-cols-1 gap-2.5">
        <div className="p-3.5 rounded-xl bg-[#F8F9FA] dark:bg-[#202124] space-y-1">
          <div className="font-bold text-[#202124] dark:text-white">مسارات القبول</div>
          {degree.tracks.map((t) => (
            <div key={t}>• {t}</div>
          ))}
        </div>
        <div className="p-3.5 rounded-xl bg-[#F8F9FA] dark:bg-[#202124] space-y-1">
          <div className="font-bold text-[#202124] dark:text-white">الأوراق المطلوبة</div>
          {degree.requiredDocs.map((d) => (
            <div key={d} className="flex items-start gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#137333] dark:text-[#81C995] shrink-0 mt-0.5" />
              <span>{d}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Region-Grouped University Directory */}
      <div className="space-y-2 pt-1">
        <div className="flex items-center justify-between gap-2">
          <div className="font-bold text-[#202124] dark:text-white">
            الجامعات التي توفر هذا التخصص:
          </div>
          <div className="inline-flex rounded-full bg-[#F1F3F4] dark:bg-[#303134] p-1">
            <button
              type="button"
              onClick={() => setSectorTab("public")}
              className={`px-3 py-1 rounded-full text-[11px] font-semibold cursor-pointer transition-colors ${
                sectorTab === "public"
                  ? "bg-[#1A73E8] text-white"
                  : "text-[#5F6368] dark:text-[#9AA0A6]"
              }`}
            >
              حكومي ({pubUnis.length})
            </button>
            <button
              type="button"
              onClick={() => setSectorTab("private")}
              className={`px-3 py-1 rounded-full text-[11px] font-semibold cursor-pointer transition-colors ${
                sectorTab === "private"
                  ? "bg-[#1A73E8] text-white"
                  : "text-[#5F6368] dark:text-[#9AA0A6]"
              }`}
            >
              خاص ({privUnis.length})
            </button>
          </div>
        </div>

        <UniversityRegionList
          universities={sectorTab === "public" ? pubUnis : privUnis}
          sector={sectorTab}
          onSelect={(u) =>
            onSelectRecordId?.(`${sectorTab === "public" ? "pub_uni" : "priv_uni"}_${u.id}`)
          }
        />
      </div>
    </div>
  );
}

function UniversityDetailBody({ uni, isPublic, calendar, onSelectRecordId }) {
  const offeredDegrees = DEGREE_PROGRAMS_CATALOG.filter((d) =>
    (isPublic ? d.publicUniversityIds : d.privateUniversityIds).includes(uni.id)
  );

  return (
    <div className="space-y-3">
      <div className="p-3.5 rounded-xl bg-[#F8F9FA] dark:bg-[#202124] space-y-1.5">
        <div className="font-bold text-[#202124] dark:text-white">سياسة اللغة والقبول</div>
        <p>{uni.languagePolicy}</p>
        {!isPublic && (
          <>
            <p>
              <strong>النمط:</strong> <bdi dir="ltr">{uni.modality}</bdi>
            </p>
            <p>
              <strong>شروط التقديم:</strong> {uni.admissionReq}
            </p>
            <p>
              <strong>دورة القبول:</strong> {uni.admissionCycle}
            </p>
            <p>
              <strong>الرسوم (استرشادية):</strong> {uni.tuitionRange}
            </p>
            {uni.tuitionVerifiedNote && (
              <p className="text-[11px] text-[#B06000] dark:text-[#FDD663]">
                {uni.tuitionVerifiedNote}
              </p>
            )}
          </>
        )}
      </div>

      {calendar && (
        <div className="p-3.5 rounded-xl bg-[#F8F9FA] dark:bg-[#202124] space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#1A73E8] dark:text-[#8AB4F8]" />
              <span>
                تقويم <bdi dir="ltr">{calendar.portalName}</bdi>
              </span>
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#D3E3FD] dark:bg-[#004A77] text-[#202124] dark:text-[#C2E7FF]">
              {ADMISSION_STATUS_LABELS_AR[calendar.nextCycle2027Status] ||
                calendar.nextCycle2027Status}
            </span>
          </div>
          <p className="text-[#B06000] dark:text-[#FDD663] font-medium">
            {calendar.nextCycleNote}
          </p>
          <div className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6] space-y-0.5 pt-1">
            <div>مرجع 2026-2027 (مغلق): العادية {calendar.ordinaria}</div>
            <div>الاستثنائية 2026: {calendar.extraordinaria}</div>
            <div>{calendar.gradoTuitionNote}</div>
          </div>
        </div>
      )}

      {offeredDegrees.length > 0 && (
        <div className="space-y-1.5">
          <div className="font-bold text-[#202124] dark:text-white">
            التخصصات المفهرسة بهذه الجامعة ({offeredDegrees.length}):
          </div>
          <div className="rounded-xl bg-[#F8F9FA] dark:bg-[#202124] divide-y divide-[#E8EAED] dark:divide-[#3C4043] overflow-hidden">
            {offeredDegrees.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => onSelectRecordId?.(`deg_${d.id}`)}
                className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-right hover:bg-[#E1E8F5]/60 dark:hover:bg-[#303134] transition-colors cursor-pointer"
              >
                <span className="font-semibold text-[#202124] dark:text-[#E8EAED]">
                  {d.titleAr}{" "}
                  <span className="text-[11px] font-normal text-[#5F6368] dark:text-[#9AA0A6]">
                    (<bdi dir="ltr">{d.titleEs}</bdi>)
                  </span>
                </span>
                <ChevronLeft className="w-3.5 h-3.5 text-[#5F6368] dark:text-[#9AA0A6] shrink-0" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function FpCycleDetailBody({ cycle, onSelectRecordId }) {
  const [placeTab, setPlaceTab] = useState("public");
  const providers = cycle.privateProviderIds
    .map((id) => FP_PRIVATE_CENTERS.find((p) => p.id === id))
    .filter(Boolean);
  return (
    <div className="space-y-3">
      <div className="p-3.5 rounded-xl bg-[#F8F9FA] dark:bg-[#202124] space-y-1">
        <div className="font-bold">{cycle.isRegulated ? "مهنة منظمة" : "تخصص غير منظم"}</div>
        <p>{cycle.regulatedNote}</p>
        <p className="pt-1 font-medium text-[#1A73E8] dark:text-[#8AB4F8]">
          {cycle.arraigoCompatible}
        </p>
        <p className="text-[11px] text-[#B06000] dark:text-[#FDD663]">
          تنبيه الهجرة (RD 1155/2024): فيزا/إقامة الدراسة تتطلب مركزاً مرخصاً في RCD ونظاماً حضورياً أو هجيناً بحضور لا يقل عن 50%.
        </p>
      </div>

      <div className="p-3.5 rounded-xl bg-[#F8F9FA] dark:bg-[#202124] space-y-1">
        <div className="font-bold">شروط ومسارات الدخول</div>
        {cycle.tracks.map((t) => (
          <div key={t}>• {t}</div>
        ))}
        <div className="pt-1">
          <strong>اللغة:</strong> {cycle.languageReq}
        </div>
      </div>

      <div className="p-3.5 rounded-xl bg-[#F8F9FA] dark:bg-[#202124] space-y-1">
        <div className="font-bold">الأوراق المطلوبة</div>
        {cycle.requiredDocs.map((d) => (
          <div key={d} className="flex items-start gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#137333] dark:text-[#81C995] shrink-0 mt-0.5" />
            <span>{d}</span>
          </div>
        ))}
      </div>

      {/* Interactive Clickable FP Places Directory */}
      <div className="space-y-2 pt-1">
        <div className="flex items-center justify-between gap-2">
          <div className="font-bold text-[#202124] dark:text-white">
            أماكن ومراكز دراسة هذا التخصص:
          </div>
          <div className="inline-flex rounded-full bg-[#F1F3F4] dark:bg-[#303134] p-1">
            <button
              type="button"
              onClick={() => setPlaceTab("public")}
              className={`px-3 py-1 rounded-full text-[11px] font-semibold cursor-pointer transition-colors ${
                placeTab === "public"
                  ? "bg-[#1A73E8] text-white"
                  : "text-[#5F6368] dark:text-[#9AA0A6]"
              }`}
            >
              حكومي ({cycle.publicRegions.length})
            </button>
            <button
              type="button"
              onClick={() => setPlaceTab("private")}
              className={`px-3 py-1 rounded-full text-[11px] font-semibold cursor-pointer transition-colors ${
                placeTab === "private"
                  ? "bg-[#1A73E8] text-white"
                  : "text-[#5F6368] dark:text-[#9AA0A6]"
              }`}
            >
              خاص معتمد ({providers.length})
            </button>
          </div>
        </div>

        <div className="rounded-xl bg-[#F8F9FA] dark:bg-[#202124] divide-y divide-[#E8EAED] dark:divide-[#3C4043] overflow-hidden">
          {placeTab === "public" ? (
            cycle.publicRegions.map((regId) => {
              const portal = FP_PUBLIC_CENTERS.find((p) => p.regionId === regId);
              const cal = FP_REGIONAL_CALENDARS_2026[regId];
              const targetId = portal ? `fp_pub_${portal.id}` : `cal_fp_${regId}`;
              return (
                <button
                  key={regId}
                  type="button"
                  onClick={() => onSelectRecordId?.(targetId)}
                  className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-right hover:bg-[#E1E8F5]/60 dark:hover:bg-[#303134] transition-colors cursor-pointer"
                >
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold text-[#202124] dark:text-[#E8EAED] truncate">
                      {portal ? portal.nameAr : `بوابة القبول الحكومية — ${cal?.regionAr || regId}`}
                    </div>
                    <div className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6] truncate">
                      {portal?.cities || cal?.regionEs}
                    </div>
                  </div>
                  <ChevronLeft className="w-3.5 h-3.5 text-[#5F6368] dark:text-[#9AA0A6] shrink-0" />
                </button>
              );
            })
          ) : (
            providers.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => onSelectRecordId?.(`fp_priv_${p.id}`)}
                className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-right hover:bg-[#E1E8F5]/60 dark:hover:bg-[#303134] transition-colors cursor-pointer"
              >
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-semibold text-[#202124] dark:text-[#E8EAED] truncate">
                    {p.nameAr}
                  </div>
                  <div className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6] truncate">
                    <bdi dir="ltr">{p.modality}</bdi> · {p.cities}
                  </div>
                </div>
                <ChevronLeft className="w-3.5 h-3.5 text-[#5F6368] dark:text-[#9AA0A6] shrink-0" />
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function FpPortalDetailBody({ portal, calendar }) {
  return (
    <div className="space-y-3">
      <div className="p-3.5 rounded-xl bg-[#E8F0FE] dark:bg-[#004A77]/30 space-y-1">
        <div className="font-bold">بوابة قبول إقليمية للمعاهد الحكومية</div>
        <p>المدن الرئيسية: {portal.cities}</p>
        <p>
          <strong>نظام القبول:</strong> {portal.admissionModel}
        </p>
        <p>
          <strong>اللغة:</strong> {portal.languageReq}
        </p>
        <p>
          <strong>الرسوم:</strong> {portal.tuition}
        </p>
      </div>
      {calendar && <CalendarDetailBody kind="fp" calendar={calendar} />}
    </div>
  );
}

function FpPrivateDetailBody({ provider }) {
  return (
    <div className="space-y-3">
      <div className="p-3.5 rounded-xl bg-[#F8F9FA] dark:bg-[#202124] space-y-1.5">
        <div className="font-bold">حالة الاعتماد والإقامة (RD 1155/2024)</div>
        <p>{provider.officialStatus}</p>
        <p className="text-[#B06000] dark:text-[#FDD663] font-medium">{provider.visaCompatible}</p>
        <p>
          <strong>النمط:</strong> <bdi dir="ltr">{provider.modality}</bdi>
        </p>
        <p>
          <strong>القبول:</strong> {provider.admissionCycle}
        </p>
        <p>
          <strong>اللغة:</strong> {provider.languageReq}
        </p>
        <p>
          <strong>الرسوم الاسترشادية:</strong> {provider.tuitionRange}
        </p>
      </div>
    </div>
  );
}

function CalendarDetailBody({ kind, calendar }) {
  return (
    <div className="p-3.5 rounded-xl bg-[#F8F9FA] dark:bg-[#202124] space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="font-bold">حالة الدورة الحالية (2027–2028)</span>
        <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#D3E3FD] dark:bg-[#004A77] text-[#202124] dark:text-[#C2E7FF]">
          {ADMISSION_STATUS_LABELS_AR[calendar.nextCycle2027Status] || "بانتظار النشر"}
        </span>
      </div>
      <p className="font-medium text-[#B06000] dark:text-[#FDD663]">{calendar.nextCycleNote}</p>
      <div className="p-2.5 rounded-lg bg-white dark:bg-[#282A2C] space-y-1 text-[11px]">
        <div className="font-bold text-[#5F6368] dark:text-[#9AA0A6]">مرجع الدورة السابقة (2026-2027 — مغلقة):</div>
        {kind === "university" ? (
          <>
            <div>العادية: {calendar.ordinaria}</div>
            <div>الاستثنائية: {calendar.extraordinaria}</div>
            <div>الرسوم: {calendar.gradoTuitionNote}</div>
          </>
        ) : (
          <>
            <div>Básico: {calendar.basico}</div>
            <div>Medio: {calendar.medio}</div>
            <div>Superior: {calendar.superior}</div>
            <div>A Distancia: {calendar.distancia}</div>
          </>
        )}
      </div>
    </div>
  );
}

function ProcedureDetailBody({ meta }) {
  if (meta.kind === "rd1074") {
    const d = meta.data;
    return (
      <div className="space-y-3">
        <div className="p-3.5 rounded-xl bg-[#FEF7E0] dark:bg-[#3F2E12] text-[#B06000] dark:text-[#FDD663] space-y-1">
          <div className="font-bold">
            تشريع منشور — يدخل حيز التنفيذ يوم <bdi dir="ltr">{d.inForceFrom}</bdi>
          </div>
          <p>{d.transitionalNote}</p>
        </div>
        <div className="p-3.5 rounded-xl bg-[#F8F9FA] dark:bg-[#202124] space-y-1">
          <div className="font-bold">الجهة المركزية وأبرز التعديلات ({d.boeId})</div>
          <p className="font-medium">{d.onrNaric}</p>
          {d.keyChanges.map((item) => (
            <div key={item}>• {item}</div>
          ))}
        </div>
      </div>
    );
  }
  if (meta.kind === "rd889" || meta.kind === "convalidacion") {
    const d = GENERAL_EQUIVALENCY_RULES.universityRD889_2022;
    return (
      <div className="space-y-3">
        <div className="p-3.5 rounded-xl bg-[#E6F4EA] dark:bg-[#1E8E3E]/20 text-[#137333] dark:text-[#81C995]">
          <div className="font-bold">الإطار الساري حالياً حتى 16 يناير 2027</div>
          <p className="mt-1">{d.note}</p>
        </div>
        {d.procedures.map((p) => (
          <div
            key={p.type}
            className="p-3.5 rounded-xl bg-[#F8F9FA] dark:bg-[#202124] space-y-1"
          >
            <div className="font-bold text-[#1A73E8] dark:text-[#8AB4F8]">{p.type}</div>
            <div>{p.when}</div>
            <div className="text-[#5F6368] dark:text-[#9AA0A6]">{p.result}</div>
          </div>
        ))}
      </div>
    );
  }
  if (meta.kind === "fp_system") {
    const f = meta.data;
    return (
      <div className="space-y-3">
        <div className="p-3.5 rounded-xl bg-[#F8F9FA] dark:bg-[#202124] space-y-2">
          <div className="font-bold">هيكل الدرجات A–E ({f.lawRef})</div>
          {f.grades.map((g) => (
            <div
              key={g.grade}
              className="p-2.5 rounded-lg bg-white dark:bg-[#282A2C]"
            >
              <div className="font-bold">
                {g.grade}: {g.titleAr} (<bdi dir="ltr">{g.titleEs}</bdi>)
              </div>
              <div className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6]">{g.scaleNote}</div>
            </div>
          ))}
        </div>
        <div className="p-3.5 rounded-xl bg-[#FEF7E0] dark:bg-[#3F2E12] text-[#B06000] dark:text-[#FDD663] space-y-1">
          <div className="font-bold">{f.immigrationNoteRD1155_2024.title}</div>
          {f.immigrationNoteRD1155_2024.rules.map((r) => (
            <div key={r}>• {r}</div>
          ))}
        </div>
      </div>
    );
  }
  return (
    <div className="space-y-3">
      <div className="p-3.5 rounded-xl bg-[#F8F9FA] dark:bg-[#202124] space-y-1.5">
        <div className="font-bold">التمييز حسب نوع الوثيقة</div>
        {GENERAL_EQUIVALENCY_RULES.legalizationDocumentTypes.map((dt) => (
          <div key={dt.docType}>
            <strong>{dt.docType}:</strong> {dt.rule}
          </div>
        ))}
      </div>
      <div className="p-3.5 rounded-xl bg-[#F8F9FA] dark:bg-[#202124] space-y-1">
        <div className="font-bold">الترجمة المعتمدة</div>
        {GENERAL_EQUIVALENCY_RULES.acceptedTranslations.map((t) => (
          <div key={t}>• {t}</div>
        ))}
      </div>
    </div>
  );
}
