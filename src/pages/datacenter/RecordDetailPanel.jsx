import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import {
  X,
  ArrowRight,
  ArrowLeft,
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
  ChevronRight,
  StickyNote,
  Check,
} from "lucide-react";
import { toast } from "sonner";
import { AdminButton } from "@/components/admin";
import { useBodyScrollLock } from "@/lib/useBodyScrollLock";
import { useOverlayHistory } from "@/lib/useOverlayHistory";
import { useSwipeDismiss } from "@/lib/useSwipeDismiss";
import {
  VERIFICATION_LABELS_AR,
  VERIFICATION_LABELS_EN,
  ADMISSION_STATUS_LABELS_AR,
  ADMISSION_STATUS_LABELS_EN,
} from "@/data/datacenter/schema";
import { findRelatedRecords } from "./searchIndex";
import {
  CATEGORY_LABELS_EN,
  DEGREE_EN_MAP,
  FP_CYCLE_EN_MAP,
  getCountryNameEn,
  getRecordDisplayTitle,
  getRecordDisplaySubtitle,
  getRecordLocationLabel,
} from "./dcI18n";
import { trEn } from "./dcDataTranslations";
import { DEGREE_PROGRAMS_CATALOG } from "@/data/datacenter/universitiesData";
import {
  FP_REGIONAL_CALENDARS_2026,
  FP_PUBLIC_CENTERS,
  FP_PRIVATE_CENTERS,
} from "@/data/datacenter/fpData";
import { FP_CAMPUS_REGISTRY } from "@/data/datacenter/fpCampusesData";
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
  buildClientDocsMessage,
  buildCountryLegalizationMessage,
  getCountryClientDocs,
  copyTextToClipboard,
} from "./useDataCenterStore";

export function CopyDocsPill({
  subject,
  docs = [],
  note = "",
  lang = "ar",
  label,
  ariaLabel,
  toastSuccess,
  textOverride,
}) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef(null);
  const isEn = lang === "en";

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = async () => {
    const text =
      typeof textOverride === "string"
        ? textOverride
        : buildClientDocsMessage({ subject, docs, note, lang });
    if (!text) return;
    try {
      await copyTextToClipboard(text);
      setCopied(true);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopied(false), 1800);
      toast.success(
        toastSuccess ||
          (isEn ? "Required documents copied for client" : "تم نسخ الأوراق المطلوبة لإرسالها للعميل")
      );
    } catch {
      toast.error(isEn ? "Failed to copy documents" : "تعذر نسخ قائمة الأوراق");
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={ariaLabel || label || (isEn ? "Copy required documents" : "نسخ الأوراق المطلوبة للعميل")}
      className="relative after:content-[''] after:absolute after:-inset-1.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white dark:bg-[#303134] border border-[#DADCE0] dark:border-[#3C4043] text-[#1967D2] dark:text-[#8AB4F8] hover:bg-[#E8F0FE] dark:hover:bg-[#3C4043] transition-colors cursor-pointer touch-manipulation shrink-0"
    >
      {copied ? <Check className="w-3 h-3 text-[#137333] dark:text-[#81C995]" /> : <Copy className="w-3 h-3" />}
      <span>{copied ? (isEn ? "Copied" : "تم النسخ") : label || (isEn ? "Copy Docs" : "نسخ الأوراق")}</span>
    </button>
  );
}

export function VerificationBadge({ status, lang: langProp }) {
  const { lang: storeLang } = useDataCenterStore();
  const activeLang = langProp || storeLang || "ar";
  const styles = {
    verified: "bg-[#E6F4EA] dark:bg-[#1E8E3E]/20 text-[#137333] dark:text-[#81C995]",
    partially_verified: "bg-[#FEF7E0] dark:bg-[#3F2E12] text-[#B06000] dark:text-[#FDD663]",
    awaiting_publication: "bg-[#E8F0FE] dark:bg-[#004A77] text-[#1967D2] dark:text-[#C2E7FF]",
    outdated: "bg-[#FCE8E6] dark:bg-[#3C1E1E] text-[#C5221F] dark:text-[#F28B82]",
    conflicting: "bg-[#FCE8E6] dark:bg-[#3C1E1E] text-[#C5221F] dark:text-[#F28B82]",
    archived: "bg-[#F1F3F4] dark:bg-[#303134] text-[#5F6368] dark:text-[#9AA0A6]",
    unverified: "bg-[#F1F3F4] dark:bg-[#303134] text-[#5F6368] dark:text-[#9AA0A6]",
  };
  const labels = activeLang === "en" ? VERIFICATION_LABELS_EN : VERIFICATION_LABELS_AR;
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold ${
        styles[status] || styles.unverified
      }`}
    >
      {labels[status] || status}
    </span>
  );
}

const CLAIM_KEY_EN_LABELS = {
  institution_existence: "Official Institution Existence",
  existence: "Official Registry Status (RUCT)",
  country_route: "Legalization Route",
  translation_requirement: "Official Spanish Translation",
  official_regulation: "Regulated Profession Status",
  regulation: "Profession Regulatory Classification",
  availability: "Listed Universities",
  admission_tracks: "Admission Tracks & Language",
  language_policy: "Language & Admission Policy",
  language: "Language Policy",
  admission_cycle_2027: "2027-2028 Admission Dates",
  dates_2027: "2027-2028 Admission Dates",
  admission_2027: "Admission Requirements & Cycle",
  reference_2026: "2026-2027 Historical Reference",
  tuition_public: "Indicative Public Tuition",
  tuition: "Indicative Tuition",
  visa_eligibility: "Student Visa Eligibility (RD 1155/2024)",
  rcd_registration: "Official Registry Verification (RCD)",
  study_modality: "Study Modality & Attendance",
  program_availability: "Programme Availability",
  tuition_fees: "Indicative Tuition Range",
};

export function RecordDetailPanel({
  record,
  onClose,
  backLabel,
  onSelectRecordId,
  isMobileOverlay = false,
  historyDepth = 0,
}) {
  const {
    lang,
    isEn,
    isSaved,
    toggleSave,
    addToConsultation,
    isInConsultation,
    getRecordNote,
    saveRecordNote,
  } = useDataCenterStore();
  const [equivTableOpen, setEquivTableOpen] = useState(false);
  const [usTableOpen, setUsTableOpen] = useState(false);
  const [auditOpen, setAuditOpen] = useState(!isMobileOverlay);
  const [menuOpen, setMenuOpen] = useState(false);
  const [noteDraft, setNoteDraft] = useState("");
  const menuRef = useRef(null);
  const overlayRef = useRef(null);
  useBodyScrollLock(isMobileOverlay, 1023);
  useOverlayHistory(isMobileOverlay ? 1 + Math.max(0, historyDepth) : 0, onClose);
  useSwipeDismiss({
    enabled: isMobileOverlay,
    direction: "edge-back",
    isRtl: !isEn,
    containerRef: overlayRef,
    onDismiss: onClose,
    maxWidthPx: 1023,
  });

  const storedNote = record?.id ? getRecordNote(record.id) : "";

  useEffect(() => {
    setMenuOpen(false);
    setEquivTableOpen(false);
    setUsTableOpen(false);
    setAuditOpen(!isMobileOverlay);
  }, [record?.id, isMobileOverlay]);

  useEffect(() => {
    setNoteDraft(storedNote);
  }, [record?.id, storedNote]);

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
  const relatedRecords = findRelatedRecords(record);

  const displayTitle = getRecordDisplayTitle(record, lang);
  const displaySubtitle = getRecordDisplaySubtitle(record, lang);
  const displayLocation = getRecordLocationLabel(record, lang);
  const categoryLabel = isEn
    ? CATEGORY_LABELS_EN[record.type] || record.categoryLabel
    : record.categoryLabel;
  const resolvedBackLabel = backLabel || (isEn ? "Back" : "رجوع");

  const handleCopySummary = () => {
    const text = formatRecordSummaryText(record, lang);
    navigator.clipboard?.writeText(text);
    toast.success(isEn ? "Summary copied for client" : "تم نسخ ملخص السجل للعميل");
  };

  const handleCopyUrl = () => {
    if (!record.officialUrl) return;
    navigator.clipboard?.writeText(record.officialUrl);
    setMenuOpen(false);
    toast.success(isEn ? "Official URL copied" : "تم نسخ الرابط الرسمي");
  };

  const handleExportPdf = () => {
    setMenuOpen(false);
    const brief = buildRecordBrief(record, { lang });
    exportConsultationPdf({
      title: brief.title,
      subtitle: brief.subtitle,
      sections: brief.sections,
      fileNamePrefix: record.id,
      lang,
    });
  };

  const containerClass = isMobileOverlay
    ? "fixed inset-0 h-[100dvh] z-[110] bg-[#F0F4F9] dark:bg-[#202124] flex flex-col overflow-hidden overscroll-contain animate-mobile-overlay"
    : "bg-white dark:bg-[#282A2C] rounded-2xl border-0 shadow-none flex flex-col overflow-hidden";

  return (
    <aside
      ref={isMobileOverlay ? overlayRef : undefined}
      dir={isEn ? "ltr" : "rtl"}
      className={containerClass}
      aria-label={
        isMobileOverlay
          ? isEn
            ? "Mobile Record Details"
            : "تفاصيل السجل على الموبايل"
          : isEn
          ? "Record Details"
          : "تفاصيل السجل"
      }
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
                icon={isEn ? ArrowLeft : ArrowRight}
                onClick={onClose}
                className={`${isEn ? "mr-1" : "ml-1"} relative after:content-[''] after:absolute after:-inset-y-2 after:-inset-x-1 touch-manipulation`}
              >
                {resolvedBackLabel}
              </AdminButton>
            )}
            <span className="text-[11px] font-semibold text-[#5F6368] dark:text-[#9AA0A6]">
              {categoryLabel}
            </span>
            <VerificationBadge status={record.verificationStatus} lang={lang} />
            {record.lastVerifiedAt && (
              <span className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6] tabular-nums">
                · <bdi dir="ltr">{record.lastVerifiedAt}</bdi>
              </span>
            )}
          </div>

          {!isMobileOverlay && onClose && (
            <button
              type="button"
              onClick={onClose}
              className="relative after:content-[''] after:absolute after:-inset-2 p-1.5 rounded-full hover:bg-[#E8EAED] dark:hover:bg-[#303134] text-[#5F6368] dark:text-[#9AA0A6] cursor-pointer shrink-0 touch-manipulation"
              aria-label={isEn ? "Close panel" : "إغلاق اللوحة"}
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Title */}
        <div>
          <h2 className="text-base sm:text-lg font-bold text-[#202124] dark:text-[#E8EAED] leading-snug">
            {displayTitle}
          </h2>
          {displaySubtitle && (
            <div className="text-xs text-[#5F6368] dark:text-[#9AA0A6] mt-0.5">
              <bdi dir="ltr">{displaySubtitle}</bdi>
            </div>
          )}
          {displayLocation && (
            <div className="flex items-center gap-1 text-[11px] text-[#5F6368] dark:text-[#9AA0A6] mt-1">
              <MapPin className="w-3 h-3 shrink-0" />
              <span>{displayLocation}</span>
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
              {isEn ? "Copy Client Summary" : "نسخ ملخص للعميل"}
            </AdminButton>

            <AdminButton
              variant={inConsultation ? "secondary" : "outline"}
              size="sm"
              icon={inConsultation ? CheckCircle2 : PlusCircle}
              onClick={() => addToConsultation(record.id)}
            >
              {inConsultation
                ? isEn
                  ? "In Consultation"
                  : "في الاستشارة"
                : isEn
                ? "Add to Consultation"
                : "أضف للاستشارة"}
            </AdminButton>

            <div className={`relative ${isEn ? "ml-auto" : "mr-auto"}`} ref={menuRef}>
              <AdminButton
                variant="secondary"
                size="sm"
                icon={MoreHorizontal}
                onClick={() => setMenuOpen((v) => !v)}
                aria-label={isEn ? "More actions" : "المزيد من الإجراءات"}
              >
                <span className="hidden sm:inline">{isEn ? "Actions" : "إجراءات"}</span>
              </AdminButton>

              {menuOpen && (
                <div
                  className={`absolute ${
                    isEn ? "right-0" : "left-0"
                  } mt-1.5 w-48 rounded-xl bg-white dark:bg-[#303134] shadow-xl p-1.5 z-30 text-xs space-y-0.5`}
                >
                  <button
                    type="button"
                    onClick={handleExportPdf}
                    className={`w-full px-3 py-2 rounded-lg ${
                      isEn ? "text-left" : "text-right"
                    } flex items-center gap-2 hover:bg-[#F1F3F4] dark:hover:bg-[#3C4043] text-[#202124] dark:text-[#E8EAED] cursor-pointer`}
                  >
                    <FileDown className="w-3.5 h-3.5 text-[#1A73E8] dark:text-[#8AB4F8]" />
                    <span>{isEn ? "Export PDF Brief" : "تصدير PDF للاستشارة"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      toggleSave(record.id);
                      setMenuOpen(false);
                    }}
                    className={`w-full px-3 py-2 rounded-lg ${
                      isEn ? "text-left" : "text-right"
                    } flex items-center gap-2 hover:bg-[#F1F3F4] dark:hover:bg-[#3C4043] text-[#202124] dark:text-[#E8EAED] cursor-pointer`}
                  >
                    {saved ? (
                      <BookmarkCheck className="w-3.5 h-3.5 text-[#1A73E8] dark:text-[#8AB4F8]" />
                    ) : (
                      <Bookmark className="w-3.5 h-3.5 text-[#5F6368] dark:text-[#9AA0A6]" />
                    )}
                    <span>
                      {saved
                        ? isEn
                          ? "Remove from Saved"
                          : "إزالة من المحفوظات"
                        : isEn
                        ? "Save Record"
                        : "حفظ السجل"}
                    </span>
                  </button>
                  {record.officialUrl && (
                    <>
                      <button
                        type="button"
                        onClick={handleCopyUrl}
                        className={`w-full px-3 py-2 rounded-lg ${
                          isEn ? "text-left" : "text-right"
                        } flex items-center gap-2 hover:bg-[#F1F3F4] dark:hover:bg-[#3C4043] text-[#202124] dark:text-[#E8EAED] cursor-pointer`}
                      >
                        <Link2 className="w-3.5 h-3.5 text-[#5F6368] dark:text-[#9AA0A6]" />
                        <span>{isEn ? "Copy Official URL" : "نسخ الرابط الرسمي"}</span>
                      </button>
                      <a
                        href={record.officialUrl}
                        target="_blank"
                        rel="noreferrer"
                        onClick={() => setMenuOpen(false)}
                        className={`w-full px-3 py-2 rounded-lg ${
                          isEn ? "text-left" : "text-right"
                        } flex items-center gap-2 hover:bg-[#F1F3F4] dark:hover:bg-[#3C4043] text-[#1A73E8] dark:text-[#8AB4F8] font-semibold`}
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>{isEn ? "Open Official Source" : "فتح المصدر الرسمي"}</span>
                      </a>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Body (Scrollable only inside mobile fullscreen overlay; full natural height on desktop) */}
      <div
        className={`p-4 sm:p-5 space-y-4 text-xs bg-white dark:bg-[#282A2C] ${
          isMobileOverlay ? "flex-1 min-h-0 overflow-y-auto overscroll-y-contain touch-pan-y" : ""
        }`}
        style={isMobileOverlay ? { WebkitOverflowScrolling: "touch" } : undefined}
      >
        {record.type === "country" && m.country && (
          <CountryDetailBody
            country={m.country}
            record={record}
            equivTableOpen={equivTableOpen}
            setEquivTableOpen={setEquivTableOpen}
            usTableOpen={usTableOpen}
            setUsTableOpen={setUsTableOpen}
            isEn={isEn}
            lang={lang}
          />
        )}

        {record.type === "degree" && m.degree && (
          <DegreeDetailBody
            degree={m.degree}
            pubUnis={m.pubUnis}
            privUnis={m.privUnis}
            onSelectRecordId={onSelectRecordId}
            isEn={isEn}
            lang={lang}
          />
        )}

        {(record.type === "public_university" || record.type === "private_university") && m.university && (
          <UniversityDetailBody
            uni={m.university}
            isPublic={m.isPublic}
            calendar={m.calendar}
            onSelectRecordId={onSelectRecordId}
            isEn={isEn}
          />
        )}

        {record.type === "fp_program" && m.cycle && (
          <FpCycleDetailBody
            cycle={m.cycle}
            record={record}
            onSelectRecordId={onSelectRecordId}
            isEn={isEn}
            lang={lang}
            isMobileOverlay={isMobileOverlay}
          />
        )}

        {record.type === "public_fp_portal" && m.portal && (
          <FpPortalDetailBody
            portal={m.portal}
            calendar={m.calendar}
            record={record}
            isEn={isEn}
            lang={lang}
            isMobileOverlay={isMobileOverlay}
          />
        )}

        {record.type === "private_fp" && m.provider && (
          <FpPrivateDetailBody
            provider={m.provider}
            campuses={m.campuses}
            record={record}
            onSelectRecordId={onSelectRecordId}
            isEn={isEn}
            lang={lang}
            isMobileOverlay={isMobileOverlay}
          />
        )}

        {record.type === "fp_campus" && m.campus && (
          <FpCampusDetailBody
            campus={m.campus}
            record={record}
            onSelectRecordId={onSelectRecordId}
            isEn={isEn}
            lang={lang}
            isMobileOverlay={isMobileOverlay}
          />
        )}

        {record.type === "fp_familia" && m.familia && (
          <div className="p-3.5 rounded-xl bg-[#F8F9FA] dark:bg-[#202124] space-y-2">
            <div className="font-bold text-[#202124] dark:text-white">
              {isEn ? "Official FP Professional Family" : "مجال مهني رسمي"} —{" "}
              <bdi dir="ltr">{m.familia.code}</bdi>
            </div>
            <p className="text-[#5F6368] dark:text-[#9AA0A6]">
              {isEn
                ? "One of the 26 official Spanish vocational families on TodoFP (covering grades A through E)."
                : "أحد المجالات المهنية الـ 26 الرسمية في إسبانيا على بوابة TodoFP. يشمل تخصصات بدرجات A إلى E."}
            </p>
          </div>
        )}

        {record.type === "procedure" && (
          <ProcedureDetailBody meta={m} record={record} isEn={isEn} />
        )}

        {record.type === "admission_calendar" && m.calendar && (
          <CalendarDetailBody kind={m.kind} calendar={m.calendar} isEn={isEn} />
        )}

        {record.type === "profession" && (
          <div className="p-3.5 rounded-xl bg-[#E8F0FE] dark:bg-[#004A77]/45 text-[#1967D2] dark:text-[#C2E7FF] space-y-2">
            <div className="font-bold flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>
                {isEn ? "Statutorily Regulated Profession in Spain" : "مهنة منظمة قانوناً في إسبانيا"}
              </span>
            </div>
            <p className="text-[#3C4043] dark:text-[#E8EAED]">
              {m.isFutureUpdate
                ? m.detail?.note
                : isEn
                ? "Requires official Homologación or a qualifying Spanish degree, mandatory Máster Habilitante, or Professional Association (Colegio) registration before practicing."
                : "تستلزم معادلة مهنية (Homologación) أو الحصول على الدرجة الإسبانية المؤهِّلة والماجستير الإلزامي أو القيد النقابي قبل مزاولة العمل."}
            </p>
            {m.detail?.effectiveFrom && (
              <div className="font-semibold">
                {isEn ? "Expected effective date:" : "تاريخ النفاذ المرتقب:"}{" "}
                <bdi dir="ltr">{m.detail.effectiveFrom}</bdi>
              </div>
            )}
          </div>
        )}

        {/* Related Records & Cross-Links */}
        {relatedRecords.length > 0 && onSelectRecordId && (
          <div className="p-3.5 rounded-xl bg-[#F8F9FA] dark:bg-[#202124] space-y-2">
            <div className="font-bold text-[#202124] dark:text-[#E8EAED] text-[11px] flex items-center gap-1.5">
              <Link2 className="w-3.5 h-3.5 text-[#1A73E8] dark:text-[#8AB4F8]" />
              <span>{isEn ? "Related Guides & Records" : "سجلات وإجراءات مرتبطة"}</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {relatedRecords.map((rel) => (
                <button
                  key={rel.id}
                  type="button"
                  onClick={() => onSelectRecordId(rel.id)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#282A2C] hover:bg-[#D3E3FD]/60 dark:hover:bg-[#004A77]/60 text-[11px] font-medium text-[#1A73E8] dark:text-[#8AB4F8] transition-colors cursor-pointer"
                >
                  <span>{getRecordDisplayTitle(rel, lang)}</span>
                  {isEn ? (
                    <ChevronRight className="w-3 h-3 shrink-0" />
                  ) : (
                    <ChevronLeft className="w-3 h-3 shrink-0" />
                  )}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Official Sources Card for Equivalency / Country / Procedure / Profession */}
        {(record.type === "country" ||
          record.type === "procedure" ||
          record.type === "profession") &&
          ((Array.isArray(record.sources) && record.sources.length > 0) ||
            record.officialUrl) && (
            <FpOfficialSourcesCard record={record} isEn={isEn} lang={lang} />
          )}

        {/* Confidential Team Internal Notes (Never Included in Client Reports) */}
        <div className="p-3.5 rounded-xl bg-[#F8F9FA] dark:bg-[#202124] space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="font-bold text-[#202124] dark:text-[#E8EAED] flex items-center gap-1.5 text-[11px]">
              <StickyNote className="w-3.5 h-3.5 text-[#1A73E8] dark:text-[#8AB4F8]" />
              <span>{isEn ? "Internal Team Notes" : "ملاحظات الفريق الداخلية"}</span>
            </div>
            <span className="text-[11px] font-medium text-[#B06000] dark:text-[#FDD663]">
              {isEn ? "Confidential · Internal only" : "سري · للفريق فقط"}
            </span>
          </div>
          {record.internalNotes && (
            <div className="p-2 rounded-lg bg-white dark:bg-[#282A2C] text-[11px] text-[#5F6368] dark:text-[#9AA0A6]">
              <bdi dir="auto">{trEn(record.internalNotes, isEn)}</bdi>
            </div>
          )}
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={noteDraft}
              onChange={(e) => setNoteDraft(e.target.value)}
              placeholder={
                isEn
                  ? "Add a private team research note on this record..."
                  : "أضف ملاحظة بحثية خاصة بالفريق على هذا السجل..."
              }
              className="flex-1 h-9 px-3 rounded-xl bg-white dark:bg-[#282A2C] border border-[#DADCE0] dark:border-[#3C4043] text-xs text-[#202124] dark:text-[#E8EAED]"
            />
            <AdminButton
              variant="secondary"
              size="sm"
              onClick={() => saveRecordNote(record.id, noteDraft)}
            >
              {isEn ? "Save Note" : "حفظ الملاحظة"}
            </AdminButton>
          </div>
        </div>

        {/* Claim-Level Verification Matrix (Collapsible on Mobile Overlay for cleaner hierarchy) */}
        {Array.isArray(record.claims) && record.claims.length > 0 && (
          <div className="space-y-3">
            {isMobileOverlay && (
              <button
                type="button"
                onClick={() => setAuditOpen((v) => !v)}
                className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] dark:bg-[#202124] text-xs font-semibold text-[#202124] dark:text-[#E8EAED] cursor-pointer"
              >
                <span>
                  {isEn ? "Verification Audit" : "تدقيق التحقق"}
                </span>
                {auditOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
            )}

            {auditOpen && (
              <div className="p-3.5 rounded-xl bg-[#F8F9FA] dark:bg-[#202124] space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="font-bold text-[#202124] dark:text-[#E8EAED]">
                    {isEn
                      ? "Claim-Level Verification Matrix"
                      : "حالة التحقق على مستوى كل بند (Claim Verification)"}
                  </div>
                  <span className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6] tabular-nums">
                    {isEn ? "Next review:" : "مراجعة مقبلة:"}{" "}
                    <bdi dir="ltr">{record.nextReviewAt || "2027-03-01"}</bdi>
                  </span>
                </div>
                <div className="rounded-lg bg-white dark:bg-[#282A2C] divide-y divide-[#F1F3F4] dark:divide-[#3C4043]">
                  {record.claims.map((cl) => (
                    <div
                      key={cl.key}
                      className="px-3 py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="font-semibold text-[11px] text-[#202124] dark:text-[#E8EAED]">
                          {isEn
                            ? CLAIM_KEY_EN_LABELS[cl.key] || trEn(cl.labelAr, true) || cl.labelEn || cl.key
                            : cl.labelAr}
                        </div>
                        <div className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6] break-words">
                          <bdi dir="auto">{trEn(cl.value, isEn)}</bdi>
                        </div>
                        {cl.notes && (
                          <div className="text-[11px] text-[#B06000] dark:text-[#FDD663]">
                            <bdi dir="auto">{trEn(cl.notes, isEn)}</bdi>
                          </div>
                        )}
                      </div>
                      <div className="shrink-0 self-start sm:self-center">
                        <VerificationBadge status={cl.status} lang={lang} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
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
            {isEn ? "Copy Client Summary" : "نسخ ملخص للعميل"}
          </AdminButton>

          <AdminButton
            variant={inConsultation ? "secondary" : "outline"}
            size="md"
            icon={inConsultation ? CheckCircle2 : PlusCircle}
            onClick={() => addToConsultation(record.id)}
          >
            {inConsultation ? (isEn ? "Added" : "مضاف") : isEn ? "Consult" : "استشارة"}
          </AdminButton>

          <div className="relative" ref={menuRef}>
            <AdminButton
              variant="secondary"
              size="icon"
              icon={MoreHorizontal}
              onClick={() => setMenuOpen((v) => !v)}
              aria-label={isEn ? "More actions" : "المزيد من الإجراءات"}
              className="relative after:content-[''] after:absolute after:-inset-1 h-9 w-9 touch-manipulation"
            />

            {menuOpen && (
              <div
                className={`absolute bottom-full ${
                  isEn ? "right-0" : "left-0"
                } mb-2 w-52 rounded-2xl bg-white dark:bg-[#303134] shadow-2xl border border-[#E8EAED] dark:border-[#3C4043] p-1.5 z-40 text-xs space-y-0.5`}
              >
                <button
                  type="button"
                  onClick={handleExportPdf}
                  className={`w-full px-3 py-2.5 rounded-xl ${
                    isEn ? "text-left" : "text-right"
                  } flex items-center gap-2 hover:bg-[#F1F3F4] dark:hover:bg-[#3C4043] text-[#202124] dark:text-[#E8EAED] cursor-pointer`}
                >
                  <FileDown className="w-4 h-4 text-[#1A73E8] dark:text-[#8AB4F8]" />
                  <span>{isEn ? "Export PDF Brief" : "تصدير PDF للاستشارة"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    toggleSave(record.id);
                    setMenuOpen(false);
                  }}
                  className={`w-full px-3 py-2.5 rounded-xl ${
                    isEn ? "text-left" : "text-right"
                  } flex items-center gap-2 hover:bg-[#F1F3F4] dark:hover:bg-[#3C4043] text-[#202124] dark:text-[#E8EAED] cursor-pointer`}
                >
                  {saved ? (
                    <BookmarkCheck className="w-4 h-4 text-[#1A73E8] dark:text-[#8AB4F8]" />
                  ) : (
                    <Bookmark className="w-4 h-4 text-[#5F6368] dark:text-[#9AA0A6]" />
                  )}
                  <span>
                    {saved
                      ? isEn
                        ? "Remove from Saved"
                        : "إزالة من المحفوظات"
                      : isEn
                      ? "Save Record"
                      : "حفظ السجل"}
                  </span>
                </button>
                {record.officialUrl && (
                  <>
                    <button
                      type="button"
                      onClick={handleCopyUrl}
                      className={`w-full px-3 py-2.5 rounded-xl ${
                        isEn ? "text-left" : "text-right"
                      } flex items-center gap-2 hover:bg-[#F1F3F4] dark:hover:bg-[#3C4043] text-[#202124] dark:text-[#E8EAED] cursor-pointer`}
                    >
                      <Link2 className="w-4 h-4 text-[#5F6368] dark:text-[#9AA0A6]" />
                      <span>{isEn ? "Copy Official URL" : "نسخ الرابط الرسمي"}</span>
                    </button>
                    <a
                      href={record.officialUrl}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => setMenuOpen(false)}
                      className={`w-full px-3 py-2.5 rounded-xl ${
                        isEn ? "text-left" : "text-right"
                      } flex items-center gap-2 hover:bg-[#F1F3F4] dark:hover:bg-[#3C4043] text-[#1A73E8] dark:text-[#8AB4F8] font-semibold`}
                    >
                      <ExternalLink className="w-4 h-4" />
                      <span>{isEn ? "Open Official Source" : "فتح المصدر الرسمي"}</span>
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
  record,
  equivTableOpen,
  setEquivTableOpen,
  usTableOpen,
  setUsTableOpen,
  isEn,
  lang = "ar",
}) {
  const isDiplomatic = country.legalizationType === "diplomatic";
  const isEu = country.legalizationType === "eu_exempt";

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <Link
          to={`/datacenter/equivalency?country=${encodeURIComponent(country.id)}`}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#E8F0FE] dark:bg-[#004A77] text-[#1967D2] dark:text-[#C2E7FF] text-[11px] font-semibold hover:bg-[#D3E3FD] dark:hover:bg-[#005B94] transition-colors"
        >
          <ExternalLink className="w-3.5 h-3.5 shrink-0" />
          <span>
            {isEn ? "Open in Full Equivalency Center" : "فتح في مركز المعادلات الكامل"}
          </span>
        </Link>
        {(country.legalizationSource || record?.officialUrl) && (
          <a
            href={country.legalizationSource || record.officialUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F8F9FA] dark:bg-[#202124] text-[#1A73E8] dark:text-[#8AB4F8] text-[11px] font-semibold hover:bg-[#E8EAED] dark:hover:bg-[#303134] transition-colors"
          >
            <Globe className="w-3.5 h-3.5 shrink-0" />
            <span>{isEn ? "Legalization Reference" : "المرجع الرسمي للتصديق"}</span>
          </a>
        )}
      </div>
      <div
        className={`p-3.5 rounded-xl space-y-1.5 ${
          isDiplomatic
            ? "bg-[#FEF7E0] dark:bg-[#3F2E12] text-[#B06000] dark:text-[#FDD663]"
            : "bg-[#E6F4EA] dark:bg-[#1E8E3E]/20 text-[#137333] dark:text-[#81C995]"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="font-bold flex items-center gap-1.5">
            <Stamp className="w-4 h-4 shrink-0" />
            <span>{trEn(country.legalizationLabel, isEn)}</span>
          </div>
          <CopyDocsPill
            label={isEn ? "Copy Procedure" : "نسخ المسار"}
            ariaLabel={isEn ? "Copy legalization and procedure" : "نسخ مسار التصديق والجهة المختصة"}
            toastSuccess={
              isEn ? "Legalization & procedure copied" : "تم نسخ مسار التصديق والجهة المختصة"
            }
            textOverride={buildCountryLegalizationMessage({
              subject: isEn
                ? `${getCountryNameEn(country)} (${country.nameEs})`
                : `${country.nameAr} (${country.nameEs})`,
              legalizationLabel: trEn(country.legalizationLabel, isEn),
              legalizationSteps: country.legalizationSteps.map((step) => trEn(step, isEn)),
              lang: isEn ? "en" : "ar",
            })}
            lang={isEn ? "en" : "ar"}
          />
        </div>
        <ul className="space-y-1">
          {country.legalizationSteps.map((step) => (
            <li key={step} className="flex items-start gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <bdi dir="auto">{trEn(step, isEn)}</bdi>
            </li>
          ))}
        </ul>
      </div>

      <div className="p-3 rounded-xl bg-[#F8F9FA] dark:bg-[#202124] space-y-1">
        <div className="font-bold flex items-center gap-1.5">
          <Languages className="w-4 h-4 text-[#1A73E8] dark:text-[#8AB4F8]" />
          <span>
            {isEn
              ? `Official Spanish Translation: ${country.translationRequired ? "Mandatory" : "Not Required"}`
              : `الترجمة الرسمية للإسبانية: ${country.translationRequired ? "إلزامية" : "غير مطلوبة"}`}
          </span>
        </div>
        <p className="text-[#5F6368] dark:text-[#9AA0A6]">
          <bdi dir="auto">{trEn(country.translationNote, isEn)}</bdi>
        </p>
      </div>

      <div className="space-y-1.5">
        {(() => {
          const clientDocs = getCountryClientDocs(isEn);
          const docIcons = [User, GraduationCap, FileText, Lock, Stamp];
          const docRows = clientDocs.map((text, idx) => ({
            Icon: docIcons[idx] || FileText,
            text,
          }));
          return (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-bold text-[#202124] dark:text-[#E8EAED]">
                  {isEn
                    ? "Required Documents for Equivalency (Secondary / Bachillerato):"
                    : "الأوراق المطلوبة للمعادلة (الثانوية العامة / ما قبل الجامعي):"}
                </div>
                <CopyDocsPill
                  subject={
                    isEn
                      ? `${getCountryNameEn(country)} (${country.nameEs})`
                      : `${country.nameAr} (${country.nameEs})`
                  }
                  docs={clientDocs}
                  lang={lang}
                />
              </div>
              <div className="rounded-xl bg-[#F8F9FA] dark:bg-[#202124] divide-y divide-[#E8EAED] dark:divide-[#3C4043]">
                {docRows.map((row, idx) => (
                  <div key={idx} className="flex items-start gap-2.5 p-2.5">
                    <row.Icon className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#1A73E8] dark:text-[#8AB4F8]" />
                    <span className="text-[#202124] dark:text-[#E8EAED]">{row.text}</span>
                  </div>
                ))}
              </div>
            </>
          );
        })()}
      </div>

      {country.secondaryTable?.length > 0 && (
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={() => setEquivTableOpen((v) => !v)}
            className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] dark:bg-[#202124] font-semibold text-[#202124] dark:text-[#E8EAED] cursor-pointer"
          >
            <span>
              {isEn
                ? `Spanish System Equivalency Table (LOE) — ${
                    country.inPdf ? `Decree p. ${country.pdfPage}` : "General Rules"
                  }`
                : `جدول مكافئات النظام الإسباني (LOE) — ${
                    country.inPdf ? `مرسوم ص ${country.pdfPage}` : "معايير عامة"
                  }`}
            </span>
            {equivTableOpen ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </button>
          {equivTableOpen && (
            <div className="overflow-x-auto rounded-xl bg-[#F8F9FA] dark:bg-[#202124]">
              <table className={`w-full text-xs ${isEn ? "text-left" : "text-right"}`}>
                <thead className="bg-[#E9EEF6] dark:bg-[#303134] text-[#5F6368] dark:text-[#9AA0A6]">
                  <tr>
                    <th className="p-2.5">{isEn ? "Foreign Qualification" : "الشهادة الأجنبية"}</th>
                    <th className="p-2.5">{isEn ? "Spanish Equivalent" : "المكافئ الإسباني"}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8EAED] dark:divide-[#3C4043]">
                  {country.secondaryTable.map((r, i) => (
                    <tr key={i}>
                      <td className="p-2.5">
                        <bdi dir="auto">{trEn(r.foreign, isEn)}</bdi>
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
        <div className="p-3.5 rounded-xl bg-[#FEF7E0] dark:bg-[#3F2E12] text-[#B06000] dark:text-[#FDD663] space-y-1">
          <div className="font-bold flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            <span>{isEn ? "Country-Specific Notes:" : "تنبيهات خاصة بالدولة:"}</span>
          </div>
          {country.specialNotes.map((n) => (
            <div key={n} className="text-[#3C4043] dark:text-[#E8EAED]">
              • <bdi dir="auto">{trEn(n, isEn)}</bdi>
            </div>
          ))}
          {country.hasUsSubjectTable && (
            <button
              type="button"
              onClick={() => setUsTableOpen((v) => !v)}
              className="mt-1 underline font-semibold cursor-pointer"
            >
              {usTableOpen
                ? isEn
                  ? "Hide US Subject Equivalency Table"
                  : "إخفاء جدول المواد الأمريكية"
                : isEn
                ? "Show US Subject Equivalency Table (pp. 26–28)"
                : "عرض جدول المواد الأمريكية (ص 26–28)"}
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

function DegreeDetailBody({ degree, pubUnis, privUnis, onSelectRecordId, isEn, lang }) {
  const [sectorTab, setSectorTab] = useState(pubUnis.length > 0 ? "public" : "private");

  return (
    <div className="space-y-3">
      <div
        className={`p-3.5 rounded-xl space-y-1 ${
          degree.isRegulated
            ? "bg-[#E8F0FE] dark:bg-[#004A77]/45 text-[#1967D2] dark:text-[#C2E7FF]"
            : "bg-[#E6F4EA] dark:bg-[#1E8E3E]/20 text-[#137333] dark:text-[#81C995]"
        }`}
      >
        <div className="font-bold flex items-center gap-1.5">
          {degree.isRegulated ? <ShieldAlert className="w-4 h-4 shrink-0" /> : <ShieldCheck className="w-4 h-4 shrink-0" />}
          <span>
            {isEn
              ? DEGREE_EN_MAP[degree.id]?.regulatedEn ||
                (degree.isRegulated
                  ? `Regulated Profession: ${degree.regulatedProfession}`
                  : "Non-Regulated Degree")
              : degree.isRegulated
              ? `تخصص منظم: ${degree.regulatedProfession}`
              : "تخصص غير منظم"}
          </span>
        </div>
        <p className={degree.isRegulated ? "text-[#3C4043] dark:text-[#E8EAED]" : ""}>
          <bdi dir="auto">{trEn(degree.anecaNote, isEn)}</bdi>
        </p>
        {degree.requiresMasterHabilitante && degree.masterName && (
          <div className="font-semibold">
            {isEn ? "Qualifying Master:" : "الماجستير المؤهِّل:"}{" "}
            <bdi dir="ltr">{degree.masterName}</bdi>
          </div>
        )}
      </div>

      <div className="p-3.5 rounded-xl bg-[#F8F9FA] dark:bg-[#202124] space-y-1">
        <div className="font-bold flex items-center gap-1.5">
          <Languages className="w-3.5 h-3.5 text-[#1A73E8] dark:text-[#8AB4F8]" />
          <span>{isEn ? "Language Requirements" : "متطلبات اللغة"}</span>
        </div>
        <p className="text-[#5F6368] dark:text-[#9AA0A6]">
          <bdi dir="auto">{trEn(degree.languageReq, isEn)}</bdi>
        </p>
      </div>

      <div className="grid grid-cols-1 gap-2.5">
        <div className="p-3.5 rounded-xl bg-[#F8F9FA] dark:bg-[#202124] space-y-1">
          <div className="font-bold text-[#202124] dark:text-white">
            {isEn ? "Admission Tracks" : "مسارات القبول"}
          </div>
          {degree.tracks.map((t) => (
            <div key={t}>
              • <bdi dir="auto">{trEn(t, isEn)}</bdi>
            </div>
          ))}
        </div>
        <div className="p-3.5 rounded-xl bg-[#F8F9FA] dark:bg-[#202124] space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="font-bold text-[#202124] dark:text-white">
              {isEn ? "Required Documents" : "الأوراق المطلوبة"}
            </div>
            <CopyDocsPill
              subject={
                isEn
                  ? `${DEGREE_EN_MAP[degree.id]?.titleEn || degree.titleEs} (${degree.titleEs})`
                  : `${degree.titleAr} (${degree.titleEs})`
              }
              docs={degree.requiredDocs.map((d) => trEn(d, isEn))}
              lang={lang}
            />
          </div>
          {degree.requiredDocs.map((d) => (
            <div key={d} className="flex items-start gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#137333] dark:text-[#81C995] shrink-0 mt-0.5" />
              <bdi dir="auto">{trEn(d, isEn)}</bdi>
            </div>
          ))}
        </div>
      </div>

      {/* Region-Grouped University Directory */}
      <div className="space-y-2 pt-1">
        <div className="flex items-center justify-between gap-2">
          <div className="font-bold text-[#202124] dark:text-white">
            {isEn ? "Universities Offering This Degree:" : "الجامعات التي توفر هذا التخصص:"}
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
              {isEn ? `Public (${pubUnis.length})` : `حكومي (${pubUnis.length})`}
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
              {isEn ? `Private (${privUnis.length})` : `خاص (${privUnis.length})`}
            </button>
          </div>
        </div>

        <UniversityRegionList
          universities={sectorTab === "public" ? pubUnis : privUnis}
          sector={sectorTab}
          lang={lang}
          onSelect={(u) =>
            onSelectRecordId?.(`${sectorTab === "public" ? "pub_uni" : "priv_uni"}_${u.id}`)
          }
        />
      </div>
    </div>
  );
}

function UniversityDetailBody({ uni, isPublic, calendar, onSelectRecordId, isEn }) {
  const offeredDegrees = DEGREE_PROGRAMS_CATALOG.filter((d) =>
    (isPublic ? d.publicUniversityIds : d.privateUniversityIds).includes(uni.id)
  );
  const statusLabels = isEn ? ADMISSION_STATUS_LABELS_EN : ADMISSION_STATUS_LABELS_AR;

  return (
    <div className="space-y-3">
      {/* 1. Key Operational Facts Strip */}
      <div className="rounded-xl bg-[#F8F9FA] dark:bg-[#202124] p-3.5 space-y-2.5">
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-[11px]">
          <div>
            <div className="text-[#5F6368] dark:text-[#9AA0A6]">{isEn ? "Sector" : "القطاع"}</div>
            <div className="font-semibold text-[#202124] dark:text-[#E8EAED]">
              {isPublic ? (isEn ? "Public (RUCT)" : "حكومية (RUCT)") : isEn ? "Private (RUCT)" : "خاصة (RUCT)"}
            </div>
          </div>
          <div>
            <div className="text-[#5F6368] dark:text-[#9AA0A6]">{isEn ? "City & Region" : "المدينة والإقليم"}</div>
            <div className="font-semibold text-[#202124] dark:text-[#E8EAED] truncate">
              {trEn(uni.city, isEn)} · {uni.regionEs}
            </div>
          </div>
          {!isPublic && (
            <div>
              <div className="text-[#5F6368] dark:text-[#9AA0A6]">{isEn ? "Modality" : "النمط"}</div>
              <div className="font-semibold text-[#202124] dark:text-[#E8EAED]">
                <bdi dir="ltr">{uni.modality}</bdi>
              </div>
            </div>
          )}
          {!isPublic && (
            <div>
              <div className="text-[#5F6368] dark:text-[#9AA0A6]">{isEn ? "Tuition (Est.)" : "الرسوم (تقديري)"}</div>
              <div className="font-semibold text-[#202124] dark:text-[#E8EAED]">
                <bdi dir="auto">{trEn(uni.tuitionRange, isEn)}</bdi>
              </div>
            </div>
          )}
          {!isPublic && (
            <div className="col-span-2 sm:col-span-2">
              <div className="text-[#5F6368] dark:text-[#9AA0A6]">{isEn ? "Admission Cycle" : "دورة القبول"}</div>
              <div className="font-semibold text-[#202124] dark:text-[#E8EAED]">
                <bdi dir="auto">{trEn(uni.admissionCycle, isEn)}</bdi>
              </div>
            </div>
          )}
        </div>

        <div className="pt-2 border-t border-[#E8EAED] dark:border-[#3C4043] space-y-1 text-xs">
          <div className="font-bold text-[#202124] dark:text-white">
            {isEn ? "Language & Admission Policy" : "سياسة اللغة والقبول"}
          </div>
          <p>
            <bdi dir="auto">{trEn(uni.languagePolicy, isEn)}</bdi>
          </p>
          {!isPublic && uni.admissionReq && (
            <p className="text-[#5F6368] dark:text-[#9AA0A6]">
              <strong>{isEn ? "Requirements:" : "شروط التقديم:"}</strong>{" "}
              <bdi dir="auto">{trEn(uni.admissionReq, isEn)}</bdi>
            </p>
          )}
          {!isPublic && uni.tuitionVerifiedNote && (
            <p className="text-[11px] text-[#B06000] dark:text-[#FDD663]">
              <bdi dir="auto">{trEn(uni.tuitionVerifiedNote, isEn)}</bdi>
            </p>
          )}
        </div>
      </div>

      {calendar && (
        <div className="p-3.5 rounded-xl bg-[#F8F9FA] dark:bg-[#202124] space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#1A73E8] dark:text-[#8AB4F8]" />
              <span>
                {isEn ? "Calendar:" : "تقويم"} <bdi dir="ltr">{trEn(calendar.portalName, isEn)}</bdi>
              </span>
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#D3E3FD] dark:bg-[#004A77] text-[#202124] dark:text-[#C2E7FF]">
              {statusLabels[calendar.nextCycle2027Status] || calendar.nextCycle2027Status}
            </span>
          </div>
          <p className="text-[#B06000] dark:text-[#FDD663] font-medium">
            <bdi dir="auto">{trEn(calendar.nextCycleNote, isEn)}</bdi>
          </p>
          <div className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6] space-y-0.5 pt-1">
            <div>
              {isEn ? "2026-2027 Ref (Closed): Ordinaria" : "مرجع 2026-2027 (مغلق): العادية"}{" "}
              <bdi dir="auto">{trEn(calendar.ordinaria, isEn)}</bdi>
            </div>
            <div>
              {isEn ? "Extraordinaria 2026:" : "الاستثنائية 2026:"}{" "}
              <bdi dir="auto">{trEn(calendar.extraordinaria, isEn)}</bdi>
            </div>
            <div>
              <bdi dir="auto">{trEn(calendar.gradoTuitionNote, isEn)}</bdi>
            </div>
          </div>
        </div>
      )}

      {offeredDegrees.length > 0 && (
        <div className="space-y-1.5">
          <div className="font-bold text-[#202124] dark:text-white">
            {isEn
              ? `Indexed Degrees at This University (${offeredDegrees.length}):`
              : `التخصصات المفهرسة بهذه الجامعة (${offeredDegrees.length}):`}
          </div>
          <div className="rounded-xl bg-[#F8F9FA] dark:bg-[#202124] divide-y divide-[#E8EAED] dark:divide-[#3C4043] overflow-hidden">
            {offeredDegrees.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => onSelectRecordId?.(`deg_${d.id}`)}
                className={`w-full px-3.5 py-2.5 flex items-center justify-between gap-2 ${
                  isEn ? "text-left" : "text-right"
                } hover:bg-[#E1E8F5]/60 dark:hover:bg-[#303134] transition-colors cursor-pointer`}
              >
                <span className="font-semibold text-[#202124] dark:text-[#E8EAED]">
                  {isEn ? DEGREE_EN_MAP[d.id]?.titleEn || d.titleEs : d.titleAr}{" "}
                  <span className="text-[11px] font-normal text-[#5F6368] dark:text-[#9AA0A6]">
                    (<bdi dir="ltr">{d.titleEs}</bdi>)
                  </span>
                </span>
                {isEn ? (
                  <ChevronRight className="w-3.5 h-3.5 text-[#5F6368] dark:text-[#9AA0A6] shrink-0" />
                ) : (
                  <ChevronLeft className="w-3.5 h-3.5 text-[#5F6368] dark:text-[#9AA0A6] shrink-0" />
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function FpCollapsibleSection({ title, defaultOpenDesktop = true, defaultOpenMobile = false, isMobileOverlay, children }) {
  const [open, setOpen] = useState(isMobileOverlay ? defaultOpenMobile : defaultOpenDesktop);
  if (!isMobileOverlay) {
    return <div className="space-y-1.5">{children}</div>;
  }
  return (
    <div className="rounded-xl bg-[#F8F9FA] dark:bg-[#202124] overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs font-bold text-[#202124] dark:text-[#E8EAED] cursor-pointer"
      >
        <span>{title}</span>
        {open ? <ChevronUp className="w-4 h-4 shrink-0" /> : <ChevronDown className="w-4 h-4 shrink-0" />}
      </button>
      {open && <div className="px-3.5 pb-3.5 pt-0.5 space-y-2">{children}</div>}
    </div>
  );
}

function FpOfficialSourcesCard({ record, isEn, lang }) {
  if (!record) return null;
  const sources = Array.isArray(record.sources) && record.sources.length > 0
    ? record.sources
    : record.officialUrl
    ? [{ title: isEn ? "Official Reference" : "المرجع الرسمي", url: record.officialUrl, publisher: "Official" }]
    : [];
  if (sources.length === 0) return null;
  return (
    <div className="p-3.5 rounded-xl bg-[#F8F9FA] dark:bg-[#202124] text-[11px] text-[#5F6368] dark:text-[#9AA0A6] space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="font-bold text-[#202124] dark:text-[#E8EAED]">
            {isEn ? "Official Sources" : "المصادر الرسمية"}
          </span>
          <VerificationBadge status={record.verificationStatus} lang={lang} />
        </div>
        <span className="tabular-nums">
          {isEn ? "Last verified:" : "آخر تحقق:"}{" "}
          <bdi dir="ltr">{record.lastVerifiedAt || "2026-11-30"}</bdi>
        </span>
      </div>
      <div className="rounded-lg bg-white dark:bg-[#282A2C] divide-y divide-[#F1F3F4] dark:divide-[#3C4043]">
        {sources.map((src, idx) => (
          <div key={`${src.url}_${idx}`} className="px-3 py-2 flex flex-col gap-0.5">
            <span className="font-semibold text-[#202124] dark:text-[#E8EAED] truncate">
              {src.title || src.publisher}
            </span>
            <a
              href={src.url}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1 text-[#1A73E8] dark:text-[#8AB4F8] hover:underline break-all"
            >
              <ExternalLink className="w-3 h-3 shrink-0" />
              <bdi dir="ltr">{src.url}</bdi>
            </a>
          </div>
        ))}
      </div>
    </div>
  );
}

function FpCycleDetailBody({ cycle, record, onSelectRecordId, isEn, lang, isMobileOverlay }) {
  const [placeTab, setPlaceTab] = useState("public");
  const providers = cycle.privateProviderIds
    .map((id) => FP_PRIVATE_CENTERS.find((p) => p.id === id))
    .filter(Boolean);
  return (
    <div className="space-y-3">
      {/* Overview & Legal Status */}
      <div
        className={`p-3.5 rounded-xl space-y-1.5 ${
          cycle.isRegulated
            ? "bg-[#E8F0FE] dark:bg-[#004A77]/45 text-[#1967D2] dark:text-[#C2E7FF]"
            : "bg-[#E6F4EA] dark:bg-[#1E8E3E]/20 text-[#137333] dark:text-[#81C995]"
        }`}
      >
        <div className="font-bold flex items-center gap-1.5">
          {cycle.isRegulated ? <ShieldAlert className="w-4 h-4 shrink-0" /> : <ShieldCheck className="w-4 h-4 shrink-0" />}
          <span>
            {isEn
              ? cycle.isRegulated
                ? "Regulated Qualification"
                : "Non-Regulated Qualification"
              : cycle.isRegulated
              ? "مهنة منظمة"
              : "تخصص غير منظم"}
          </span>
        </div>
        <p className="text-[#3C4043] dark:text-[#E8EAED]">
          <bdi dir="auto">{trEn(cycle.regulatedNote, isEn)}</bdi>
        </p>
        <p className="font-medium text-[#1967D2] dark:text-[#8AB4F8]">
          <bdi dir="auto">{trEn(cycle.arraigoCompatible, isEn)}</bdi>
        </p>
        <p className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6]">
          {isEn
            ? "Visa rule (RD 1155/2024): Requires an RCD-registered campus and >=50% on-campus attendance."
            : "قاعدة التأشيرة (RD 1155/2024): تتطلب مركزاً مرخصاً في RCD وحضوراً فعلياً لا يقل عن 50%."}
        </p>
      </div>

      {/* Study & Admission Information */}
      <FpCollapsibleSection
        title={isEn ? "Study & Admission Information" : "بيانات الدراسة ومسارات القبول"}
        defaultOpenMobile={true}
        isMobileOverlay={isMobileOverlay}
      >
        <div className="p-3.5 rounded-xl bg-white dark:bg-[#282A2C] sm:bg-[#F8F9FA] sm:dark:bg-[#202124] space-y-1.5">
          {!isMobileOverlay && (
            <div className="font-bold text-[#202124] dark:text-[#E8EAED]">
              {isEn ? "Study Information & Admission Tracks" : "بيانات الدراسة ومسارات القبول"}
            </div>
          )}
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-[#5F6368] dark:text-[#9AA0A6]">
            <span>
              <strong>{isEn ? "Level & Duration:" : "المستوى والمدة:"}</strong>{" "}
              <bdi dir="auto">{trEn(cycle.level, isEn)}</bdi>
            </span>
            <span>
              <strong>{isEn ? "Family:" : "المجال:"}</strong> <bdi dir="ltr">{cycle.familiaEs}</bdi>
            </span>
          </div>
          {cycle.tracks.map((t) => (
            <div key={t}>
              • <bdi dir="auto">{trEn(t, isEn)}</bdi>
            </div>
          ))}
          <div className="pt-1">
            <strong>{isEn ? "Language:" : "اللغة:"}</strong>{" "}
            <bdi dir="auto">{trEn(cycle.languageReq, isEn)}</bdi>
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-white dark:bg-[#282A2C] sm:bg-[#F8F9FA] sm:dark:bg-[#202124] space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="font-bold">{isEn ? "Required Documents" : "الأوراق المطلوبة"}</div>
            <CopyDocsPill
              subject={
                isEn
                  ? `${FP_CYCLE_EN_MAP[cycle.id] || cycle.titleEs}`
                  : `${cycle.titleAr} (${cycle.titleEs})`
              }
              docs={cycle.requiredDocs.map((d) => trEn(d, isEn))}
              lang={lang}
            />
          </div>
          {cycle.requiredDocs.map((d) => (
            <div key={d} className="flex items-start gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#137333] dark:text-[#81C995] shrink-0 mt-0.5" />
              <bdi dir="auto">{trEn(d, isEn)}</bdi>
            </div>
          ))}
        </div>
      </FpCollapsibleSection>

      {/* Centres & Regional Portals */}
      <FpCollapsibleSection
        title={isEn ? "Centres & Regional Admissions" : "المراكز وبوابات القبول"}
        defaultOpenMobile={false}
        isMobileOverlay={isMobileOverlay}
      >
        <div className="space-y-2 pt-0.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            {!isMobileOverlay && (
              <div className="font-bold text-[#202124] dark:text-white">
                {isEn ? "Centres & Regional Admissions" : "أماكن وبوابات دراسة التخصص"}
              </div>
            )}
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
                {isEn ? `Public (${cycle.publicRegions.length})` : `حكومي (${cycle.publicRegions.length})`}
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
                {isEn ? `Private (${providers.length})` : `خاص (${providers.length})`}
              </button>
            </div>
          </div>

          <p className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6]">
            {isEn
              ? "Seat availability and annual course opening must be confirmed directly for each academic year."
              : "إدراج المركز يوضح المسار المتاح ويلزم تأكيد فتح الشعبة وتوفر المقاعد لكل عام دراسي."}
          </p>

          <div className="rounded-xl bg-white dark:bg-[#282A2C] sm:bg-[#F8F9FA] sm:dark:bg-[#202124] divide-y divide-[#E8EAED] dark:divide-[#3C4043] overflow-hidden">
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
                    className={`w-full px-3.5 py-2.5 flex items-center justify-between gap-2 ${
                      isEn ? "text-left" : "text-right"
                    } hover:bg-[#E1E8F5]/60 dark:hover:bg-[#303134] transition-colors cursor-pointer`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-semibold text-[#202124] dark:text-[#E8EAED] truncate">
                        {isEn
                          ? portal
                            ? portal.nameEs
                            : `Public FP Admissions Portal — ${cal?.regionEs || regId}`
                          : portal
                          ? portal.nameAr
                          : `بوابة القبول الحكومية — ${cal?.regionAr || regId}`}
                      </div>
                      <div className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6] truncate">
                        {trEn(portal?.cities || cal?.regionEs, isEn)}
                      </div>
                    </div>
                    {isEn ? (
                      <ChevronRight className="w-3.5 h-3.5 text-[#5F6368] dark:text-[#9AA0A6] shrink-0" />
                    ) : (
                      <ChevronLeft className="w-3.5 h-3.5 text-[#5F6368] dark:text-[#9AA0A6] shrink-0" />
                    )}
                  </button>
                );
              })
            ) : (
              providers.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onSelectRecordId?.(`fp_priv_${p.id}`)}
                  className={`w-full px-3.5 py-2.5 flex items-center justify-between gap-2 ${
                    isEn ? "text-left" : "text-right"
                  } hover:bg-[#E1E8F5]/60 dark:hover:bg-[#303134] transition-colors cursor-pointer`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold text-[#202124] dark:text-[#E8EAED] truncate">
                      {isEn ? p.nameEs || p.nameAr : p.nameAr}
                    </div>
                    <div className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6] truncate">
                      <bdi dir="ltr">{p.modality}</bdi> · {trEn(p.cities, isEn)}
                    </div>
                  </div>
                  {isEn ? (
                    <ChevronRight className="w-3.5 h-3.5 text-[#5F6368] dark:text-[#9AA0A6] shrink-0" />
                  ) : (
                    <ChevronLeft className="w-3.5 h-3.5 text-[#5F6368] dark:text-[#9AA0A6] shrink-0" />
                  )}
                </button>
              ))
            )}
          </div>
        </div>
      </FpCollapsibleSection>

      {/* Official Sources */}
      <FpCollapsibleSection
        title={isEn ? "Official Sources" : "المصادر الرسمية"}
        defaultOpenMobile={false}
        isMobileOverlay={isMobileOverlay}
      >
        <FpOfficialSourcesCard record={record} isEn={isEn} lang={lang} />
      </FpCollapsibleSection>
    </div>
  );
}

function FpPortalDetailBody({ portal, calendar, record, isEn, lang, isMobileOverlay }) {
  return (
    <div className="space-y-3">
      <div className="p-3.5 rounded-xl bg-[#E8F0FE] dark:bg-[#004A77]/35 space-y-1.5">
        <div className="font-bold text-[#1967D2] dark:text-[#C2E7FF]">
          {isEn ? "Regional Public FP Admissions Portal" : "بوابة قبول إقليمية للمعاهد الحكومية"}
        </div>
        <p>
          <strong>{isEn ? "Main Cities:" : "المدن الرئيسية:"}</strong> {trEn(portal.cities, isEn)}
        </p>
        <p>
          <strong>{isEn ? "Admission System:" : "نظام القبول:"}</strong>{" "}
          <bdi dir="auto">{trEn(portal.admissionModel, isEn)}</bdi>
        </p>
        <p>
          <strong>{isEn ? "Language:" : "اللغة:"}</strong>{" "}
          <bdi dir="auto">{trEn(portal.languageReq, isEn)}</bdi>
        </p>
        <p>
          <strong>{isEn ? "Tuition:" : "الرسوم:"}</strong>{" "}
          <bdi dir="auto">{trEn(portal.tuition, isEn)}</bdi>
        </p>
      </div>
      {calendar && (
        <FpCollapsibleSection
          title={isEn ? "Admissions Timeline" : "مواعيد القبول"}
          defaultOpenMobile={true}
          isMobileOverlay={isMobileOverlay}
        >
          <CalendarDetailBody kind="fp" calendar={calendar} isEn={isEn} />
        </FpCollapsibleSection>
      )}
      <FpCollapsibleSection
        title={isEn ? "Official Sources" : "المصادر الرسمية"}
        defaultOpenMobile={false}
        isMobileOverlay={isMobileOverlay}
      >
        <FpOfficialSourcesCard record={record} isEn={isEn} lang={lang} />
      </FpCollapsibleSection>
    </div>
  );
}

function FpPrivateDetailBody({ provider, campuses = [], record, onSelectRecordId, isEn, lang, isMobileOverlay }) {
  const providerCampuses = campuses.length > 0 ? campuses : FP_CAMPUS_REGISTRY.filter((c) => c.providerId === provider.id);
  return (
    <div className="space-y-3">
      {centerShortcut}
      <div className="p-3.5 rounded-xl bg-[#F8F9FA] dark:bg-[#202124] space-y-1.5">
        <div className="font-bold">
          {isEn
            ? "Network Brand vs Official RCD Campus Distinction (RD 1155/2024)"
            : "تمييز الشبكة التعليمية عن الفروع الرسمية (RD 1155/2024)"}
        </div>
        <p>
          <bdi dir="auto">{trEn(provider.officialStatus, isEn)}</bdi>
        </p>
        <p className="text-[#1967D2] dark:text-[#8AB4F8] font-medium">
          <bdi dir="auto">{trEn(provider.visaCompatible, isEn)}</bdi>
        </p>
        <p>
          <strong>{isEn ? "Modality:" : "النمط:"}</strong> <bdi dir="ltr">{provider.modality}</bdi>
        </p>
        <p>
          <strong>{isEn ? "Admission:" : "القبول:"}</strong>{" "}
          <bdi dir="auto">{trEn(provider.admissionCycle, isEn)}</bdi>
        </p>
        <p>
          <strong>{isEn ? "Language:" : "اللغة:"}</strong>{" "}
          <bdi dir="auto">{trEn(provider.languageReq, isEn)}</bdi>
        </p>
        <p>
          <strong>{isEn ? "Indicative Tuition (Estimate):" : "الرسوم الاسترشادية (تقديرية):"}</strong>{" "}
          <bdi dir="auto">{trEn(provider.tuitionRange, isEn)}</bdi>
        </p>
      </div>

      {providerCampuses.length > 0 && (
        <FpCollapsibleSection
          title={
            isEn
              ? `Campuses & RCD Verification (${providerCampuses.length})`
              : `الفروع والتحقق في RCD (${providerCampuses.length})`
          }
          defaultOpenMobile={true}
          isMobileOverlay={isMobileOverlay}
        >
          <div className="space-y-1.5">
            {!isMobileOverlay && (
              <div className="font-bold text-[#202124] dark:text-white">
                {isEn
                  ? `Campus & RCD Verification Status (${providerCampuses.length})`
                  : `حالة الفروع ومقار الدراسة التابعة (${providerCampuses.length})`}
              </div>
            )}
            <div className="rounded-xl bg-white dark:bg-[#282A2C] sm:bg-[#F8F9FA] sm:dark:bg-[#202124] divide-y divide-[#E8EAED] dark:divide-[#3C4043] overflow-hidden">
              {providerCampuses.map((camp) => (
                <button
                  key={camp.id}
                  type="button"
                  onClick={() => onSelectRecordId?.(`fp_camp_${camp.id}`)}
                  className={`w-full px-3.5 py-2.5 flex items-center justify-between gap-2 ${
                    isEn ? "text-left" : "text-right"
                  } hover:bg-[#E1E8F5]/60 dark:hover:bg-[#303134] transition-colors cursor-pointer`}
                >
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-xs font-semibold text-[#202124] dark:text-[#E8EAED]">
                        {isEn ? trEn(camp.officialCentreName || camp.campusNameAr, true) : camp.campusNameAr}
                      </span>
                      <VerificationBadge status={camp.verificationStatus} lang={lang} />
                    </div>
                    <div className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6] truncate">
                      <bdi dir="ltr">{camp.modality}</bdi> ·{" "}
                      {camp.rcdCode
                        ? `RCD ${camp.rcdCode}`
                        : isEn
                        ? "Pending RCD check"
                        : "بانتظار فحص RCD"}
                    </div>
                  </div>
                  {isEn ? (
                    <ChevronRight className="w-3.5 h-3.5 text-[#5F6368] dark:text-[#9AA0A6] shrink-0" />
                  ) : (
                    <ChevronLeft className="w-3.5 h-3.5 text-[#5F6368] dark:text-[#9AA0A6] shrink-0" />
                  )}
                </button>
              ))}
            </div>
          </div>
        </FpCollapsibleSection>
      )}

      <FpCollapsibleSection
        title={isEn ? "Official Sources" : "المصادر الرسمية"}
        defaultOpenMobile={false}
        isMobileOverlay={isMobileOverlay}
      >
        <FpOfficialSourcesCard record={record} isEn={isEn} lang={lang} />
      </FpCollapsibleSection>
    </div>
  );
}

function FpCampusDetailBody({ campus, record, onSelectRecordId, isEn, lang, isMobileOverlay }) {
  return (
    <div className="space-y-3">
      <div
        className={`p-3.5 rounded-xl space-y-1.5 ${
          campus.visaEligibility === "ineligible"
            ? "bg-[#FCE8E6] dark:bg-[#3C1E1E] text-[#C5221F] dark:text-[#F28B82]"
            : "bg-[#E8F0FE] dark:bg-[#004A77]/45 text-[#1967D2] dark:text-[#C2E7FF]"
        }`}
      >
        <div className="font-bold">
          {isEn
            ? "Campus Student Visa Eligibility Assessment (RD 1155/2024)"
            : "تقييم أهلية الفرع لإقامة الدراسة (RD 1155/2024)"}
        </div>
        <p className={campus.visaEligibility === "ineligible" ? "" : "text-[#3C4043] dark:text-[#E8EAED]"}>
          <bdi dir="auto">{trEn(campus.visaNote, isEn)}</bdi>
        </p>
      </div>

      <FpCollapsibleSection
        title={isEn ? "Centre & RCD Registry Details" : "تفاصيل المركز والسجل الوطني RCD"}
        defaultOpenMobile={true}
        isMobileOverlay={isMobileOverlay}
      >
        <div className="p-3.5 rounded-xl bg-white dark:bg-[#282A2C] sm:bg-[#F8F9FA] sm:dark:bg-[#202124] space-y-1.5">
          {!isMobileOverlay && (
            <div className="font-bold">
              {isEn ? "Centre & National RCD Registry Details" : "تفاصيل المركز والسجل الوطني RCD"}
            </div>
          )}
          <p>
            <strong>{isEn ? "Network Provider:" : "المزود (الشبكة):"}</strong>{" "}
            <button
              type="button"
              onClick={() => onSelectRecordId?.(`fp_priv_${campus.providerId}`)}
              className="text-[#1A73E8] dark:text-[#8AB4F8] hover:underline cursor-pointer"
            >
              {campus.providerNameEs}
            </button>
          </p>
          <p>
            <strong>{isEn ? "Official Centre:" : "المركز التعليمي:"}</strong>{" "}
            <bdi dir="ltr">{trEn(campus.officialCentreName, isEn)}</bdi>
          </p>
          <p>
            <strong>{isEn ? "RCD Registry Code:" : "الرمز في RCD:"}</strong>{" "}
            {campus.rcdCode ? (
              <bdi dir="ltr">{campus.rcdCode}</bdi>
            ) : (
              <span className="text-[#1967D2] dark:text-[#8AB4F8] font-semibold">
                {isEn
                  ? "Not yet confirmed — manual verification in official RCD required before enrolment"
                  : "غير مثبت بعد — يلزم التحقق اليدوي من سجل RCD قبل التعاقد"}
              </span>
            )}
          </p>
          <p>
            <strong>{isEn ? "City & Region:" : "المدينة والإقليم:"}</strong> {campus.city} —{" "}
            {trEn(campus.regionEs, isEn)}
          </p>
          <p>
            <strong>{isEn ? "Modality & Attendance:" : "النمط ونسبة الحضور:"}</strong>{" "}
            <bdi dir="ltr">{campus.modality}</bdi> ({trEn(campus.attendanceRatio, isEn)})
          </p>
          <p>
            <strong>{isEn ? "Sample Programmes:" : "أبرز البرامج المتداولة:"}</strong>{" "}
            {(campus.programmesSample || []).join(" · ")}
          </p>
        </div>
      </FpCollapsibleSection>

      <FpCollapsibleSection
        title={isEn ? "Official Sources" : "المصادر الرسمية"}
        defaultOpenMobile={false}
        isMobileOverlay={isMobileOverlay}
      >
        <FpOfficialSourcesCard record={record} isEn={isEn} lang={lang} />
      </FpCollapsibleSection>
    </div>
  );
}

function CalendarDetailBody({ kind, calendar, isEn }) {
  const statusLabels = isEn ? ADMISSION_STATUS_LABELS_EN : ADMISSION_STATUS_LABELS_AR;
  return (
    <div className="p-3.5 rounded-xl bg-[#F8F9FA] dark:bg-[#202124] space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="font-bold">
          {isEn ? "Current Cycle Status (2027–2028)" : "حالة الدورة الحالية (2027–2028)"}
        </span>
        <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#D3E3FD] dark:bg-[#004A77] text-[#202124] dark:text-[#C2E7FF]">
          {statusLabels[calendar.nextCycle2027Status] ||
            (isEn ? "Awaiting Publication" : "بانتظار النشر")}
        </span>
      </div>
      <p className="font-medium text-[#1967D2] dark:text-[#8AB4F8]">
        <bdi dir="auto">{trEn(calendar.nextCycleNote, isEn)}</bdi>
      </p>
      <div className="p-2.5 rounded-lg bg-white dark:bg-[#282A2C] space-y-1 text-[11px]">
        <div className="font-bold text-[#5F6368] dark:text-[#9AA0A6]">
          {isEn ? "Past Cycle Reference (2026-2027 — Closed):" : "مرجع الدورة السابقة (2026-2027 — مغلقة):"}
        </div>
        {kind === "university" ? (
          <>
            <div>
              {isEn ? "Ordinaria:" : "العادية:"} <bdi dir="auto">{trEn(calendar.ordinaria, isEn)}</bdi>
            </div>
            <div>
              {isEn ? "Extraordinaria:" : "الاستثنائية:"} <bdi dir="auto">{trEn(calendar.extraordinaria, isEn)}</bdi>
            </div>
            <div>
              {isEn ? "Tuition:" : "الرسوم:"} <bdi dir="auto">{trEn(calendar.gradoTuitionNote, isEn)}</bdi>
            </div>
          </>
        ) : (
          <>
            <div>Básico: {trEn(calendar.basico, isEn)}</div>
            <div>Medio: {trEn(calendar.medio, isEn)}</div>
            <div>Superior: {trEn(calendar.superior, isEn)}</div>
            <div>A Distancia: {trEn(calendar.distancia, isEn)}</div>
          </>
        )}
      </div>
    </div>
  );
}

function ProcedureDetailBody({ meta, record, isEn }) {
  const centerShortcut = (
    <div className="flex flex-wrap items-center gap-2">
      <Link
        to="/datacenter/equivalency"
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#E8F0FE] dark:bg-[#004A77] text-[#1967D2] dark:text-[#C2E7FF] text-[11px] font-semibold hover:bg-[#D3E3FD] dark:hover:bg-[#005B94] transition-colors"
      >
        <ExternalLink className="w-3.5 h-3.5 shrink-0" />
        <span>
          {isEn ? "Open Full Equivalency Center" : "فتح مركز المعادلات الكامل"}
        </span>
      </Link>
      {record?.officialUrl && (
        <a
          href={record.officialUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F8F9FA] dark:bg-[#202124] text-[#1A73E8] dark:text-[#8AB4F8] text-[11px] font-semibold hover:bg-[#E8EAED] dark:hover:bg-[#303134] transition-colors"
        >
          <Globe className="w-3.5 h-3.5 shrink-0" />
          <span>{isEn ? "Official Source" : "المصدر الرسمي"}</span>
        </a>
      )}
    </div>
  );

  if (meta.kind === "non_univ") {
    const d = GENERAL_EQUIVALENCY_RULES.nonUniversityBachillerato;
    return (
      <div className="space-y-3">
        {centerShortcut}
        <div className="p-3.5 rounded-xl bg-[#E8F0FE] dark:bg-[#004A77]/45 text-[#1967D2] dark:text-[#C2E7FF] space-y-1.5">
          <div className="font-bold">
            {isEn
              ? "High School & Secondary Equivalency (Homologación al Título de Bachiller)"
              : d.title}
          </div>
          <p className="text-[#3C4043] dark:text-[#E8EAED]">
            <bdi dir="auto">{trEn(d.privateVsPublicFpNote, isEn)}</bdi>
          </p>
        </div>
        <div className="p-3.5 rounded-xl bg-[#F8F9FA] dark:bg-[#202124] space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="font-bold">
              {isEn ? "Required Documents for Secondary Equivalency" : "الأوراق المطلوبة لمعادلة الثانوية العامة"}
            </div>
            <CopyDocsPill
              subject={isEn ? "Bachillerato Equivalency" : "معادلة الثانوية العامة"}
              docs={getCountryClientDocs(isEn)}
              lang={isEn ? "en" : "ar"}
            />
          </div>
          {getCountryClientDocs(isEn).map((doc) => (
            <div key={doc}>
              • <bdi dir="auto">{doc}</bdi>
            </div>
          ))}
        </div>
      </div>
    );
  }
  if (meta.kind === "rd1074") {
    const d = meta.data;
    return (
      <div className="space-y-3">
        {centerShortcut}
        <div className="p-3.5 rounded-xl bg-[#E8F0FE] dark:bg-[#004A77]/45 text-[#1967D2] dark:text-[#C2E7FF] space-y-1">
          <div className="font-bold">
            {isEn ? "Published Legislation — Effective on" : "تشريع منشور — يدخل حيز التنفيذ يوم"}{" "}
            <bdi dir="ltr">{d.inForceFrom}</bdi>
          </div>
          <p className="text-[#3C4043] dark:text-[#E8EAED]">
            <bdi dir="auto">{d.transitionalNote}</bdi>
          </p>
        </div>
        <div className="p-3.5 rounded-xl bg-[#F8F9FA] dark:bg-[#202124] space-y-1">
          <div className="font-bold">
            {isEn ? `Central Authority & Key Changes (${d.boeId})` : `الجهة المركزية وأبرز التعديلات (${d.boeId})`}
          </div>
          <p className="font-medium">{d.onrNaric}</p>
          {d.keyChanges.map((item) => (
            <div key={item}>
              • <bdi dir="auto">{item}</bdi>
            </div>
          ))}
        </div>
      </div>
    );
  }
  if (meta.kind === "rd889" || meta.kind === "convalidacion") {
    const d = GENERAL_EQUIVALENCY_RULES.universityRD889_2022;
    return (
      <div className="space-y-3">
        {centerShortcut}
        <div className="p-3.5 rounded-xl bg-[#E6F4EA] dark:bg-[#1E8E3E]/20 text-[#137333] dark:text-[#81C995]">
          <div className="font-bold">
            {isEn
              ? "Active Legal Framework (Until 16 January 2027)"
              : "الإطار الساري حالياً حتى 16 يناير 2027"}
          </div>
          <p className="mt-1">
            <bdi dir="auto">{d.note}</bdi>
          </p>
        </div>
        {d.procedures.map((p) => (
          <div
            key={p.type}
            className="p-3.5 rounded-xl bg-[#F8F9FA] dark:bg-[#202124] space-y-1"
          >
            <div className="font-bold text-[#1A73E8] dark:text-[#8AB4F8]">{p.type}</div>
            <div>
              <bdi dir="auto">{p.when}</bdi>
            </div>
            <div className="text-[#5F6368] dark:text-[#9AA0A6]">
              <bdi dir="auto">{p.result}</bdi>
            </div>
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
          <div className="font-bold">
            {isEn ? `Grades Structure A–E (${f.lawRef})` : `هيكل الدرجات A–E (${f.lawRef})`}
          </div>
          {f.grades.map((g) => (
            <div
              key={g.grade}
              className="p-2.5 rounded-lg bg-white dark:bg-[#282A2C]"
            >
              <div className="font-bold">
                {g.grade}: {isEn ? g.titleEs : g.titleAr} (<bdi dir="ltr">{g.titleEs}</bdi>)
              </div>
              <div className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6]">
                <bdi dir="auto">{g.scaleNote}</bdi>
              </div>
            </div>
          ))}
        </div>
        <div className="p-3.5 rounded-xl bg-[#E8F0FE] dark:bg-[#004A77]/45 text-[#1967D2] dark:text-[#C2E7FF] space-y-1">
          <div className="font-bold">
            <bdi dir="auto">{f.immigrationNoteRD1155_2024.title}</bdi>
          </div>
          <div className="text-[#3C4043] dark:text-[#E8EAED] space-y-1">
            {f.immigrationNoteRD1155_2024.rules.map((r) => (
              <div key={r}>
                • <bdi dir="auto">{r}</bdi>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="space-y-3">
      {centerShortcut}
      <div className="p-3.5 rounded-xl bg-[#F8F9FA] dark:bg-[#202124] space-y-1.5">
        <div className="font-bold">
          {isEn ? "Distinction by Document Type" : "التمييز حسب نوع الوثيقة"}
        </div>
        {GENERAL_EQUIVALENCY_RULES.legalizationDocumentTypes.map((dt) => (
          <div key={dt.docType}>
            <strong><bdi dir="auto">{trEn(dt.docType, isEn)}</bdi>:</strong>{" "}
            <bdi dir="auto">{trEn(dt.rule, isEn)}</bdi>
          </div>
        ))}
      </div>
      <div className="p-3.5 rounded-xl bg-[#F8F9FA] dark:bg-[#202124] space-y-1">
        <div className="font-bold">{isEn ? "Accepted Sworn Translations" : "الترجمة المعتمدة"}</div>
        {GENERAL_EQUIVALENCY_RULES.acceptedTranslations.map((t) => (
          <div key={t}>
            • <bdi dir="auto">{trEn(t, isEn)}</bdi>
          </div>
        ))}
      </div>
    </div>
  );
}
