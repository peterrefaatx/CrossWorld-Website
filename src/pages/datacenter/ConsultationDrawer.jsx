import React, { useState, useEffect, useRef } from "react";
import { X, Copy, FileDown, Trash2, ClipboardList, ExternalLink } from "lucide-react";
import { AdminButton, AdminSelect } from "@/components/admin";
import { useBodyScrollLock } from "@/lib/useBodyScrollLock";
import { useOverlayHistory } from "@/lib/useOverlayHistory";
import { useSwipeDismiss } from "@/lib/useSwipeDismiss";
import { useDataCenterStore } from "./useDataCenterStore";
import { CATEGORY_LABELS_EN, getRecordDisplayTitle } from "./dcI18n";

export function ConsultationDrawer({ open, onClose, onInspectRecord }) {
  const {
    lang,
    isEn,
    consultationRecords,
    removeFromConsultation,
    clearConsultation,
    copyConsultationSummary,
    exportConsultationBundlePdf,
    reportMeta,
    setReportMeta,
  } = useDataCenterStore();

  const [reportMode, setReportMode] = useState("client"); // 'client' | 'internal'
  const [reportLang, setReportLang] = useState(lang); // 'ar' | 'en' | 'es'
  const drawerRef = useRef(null);
  const backdropRef = useRef(null);

  useBodyScrollLock(open);
  useOverlayHistory(open, onClose);
  useSwipeDismiss({
    enabled: open,
    direction: isEn ? "drawer-right" : "drawer-left",
    containerRef: drawerRef,
    backdropRef,
    onDismiss: onClose,
  });

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  useEffect(() => {
    setReportLang(lang);
  }, [lang]);

  if (!open) return null;

  return (
    <div
      ref={backdropRef}
      dir={isEn ? "ltr" : "rtl"}
      className="fixed inset-0 z-[120] flex justify-end bg-black/50 backdrop-blur-xs overscroll-contain"
      onClick={onClose}
    >
      <div
        ref={drawerRef}
        className="w-full max-w-md h-[100dvh] bg-white dark:bg-[#282A2C] border-0 flex flex-col overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="px-4 pb-3.5 border-b border-[#E8EAED] dark:border-[#3C4043] flex items-center justify-between bg-[#F0F4F9] dark:bg-[#202124] text-[#202124] dark:text-[#E8EAED]"
          style={{ paddingTop: "calc(1rem + env(safe-area-inset-top, 0px))" }}
        >
          <div className="flex items-center gap-2">
            <ClipboardList className="w-4 h-4 text-[#1A73E8] dark:text-[#8AB4F8]" />
            <div>
              <div className="text-sm font-bold">
                {isEn ? "Quick Consultation Builder" : "مُعدّ الاستشارة السريع"}
              </div>
              <div className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6]">
                {isEn
                  ? `${consultationRecords.length} items selected for consultation`
                  : `${consultationRecords.length} عناصر مجمّعة للاستشارة`}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="relative after:content-[''] after:absolute after:-inset-2 p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer touch-manipulation"
            aria-label={isEn ? "Close" : "إغلاق"}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div
          className="flex-1 min-h-0 overflow-y-auto overscroll-y-contain touch-pan-y p-4 space-y-2.5"
          style={{ WebkitOverflowScrolling: "touch" }}
        >
          {consultationRecords.length === 0 ? (
            <div className="py-12 text-center text-xs text-[#64748B] dark:text-[#94A3B8]">
              {isEn ? "No records in consultation." : "لا توجد سجلات في الاستشارة."}
            </div>
          ) : (
            consultationRecords.map((rec, idx) => {
              const displayTitle = getRecordDisplayTitle(rec, lang);
              const catLabel = isEn
                ? CATEGORY_LABELS_EN[rec.type] || rec.categoryLabel
                : rec.categoryLabel;
              return (
                <div
                  key={rec.id}
                  className="p-3 rounded-xl bg-[#F8F9FA] dark:bg-[#202124] flex items-start justify-between gap-2"
                >
                  <button
                    type="button"
                    onClick={() => {
                      onInspectRecord?.(rec.id);
                      onClose();
                    }}
                    className={`${isEn ? "text-left" : "text-right"} flex-1 min-w-0 cursor-pointer`}
                  >
                    <div className="text-[10px] font-bold text-[#1A73E8] dark:text-[#8AB4F8]">
                      {idx + 1}. {catLabel}
                    </div>
                    <div className="text-xs font-bold text-[#0F172A] dark:text-white truncate">
                      {displayTitle}
                    </div>
                    {rec.titleEs && rec.titleEs !== displayTitle && (
                      <div className="text-[11px] text-[#64748B] dark:text-[#94A3B8] truncate">
                        <bdi dir="ltr">{rec.titleEs}</bdi>
                      </div>
                    )}
                  </button>
                  <div className="flex items-center gap-2 shrink-0">
                    {rec.officialUrl && (
                      <a
                        href={rec.officialUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="relative after:content-[''] after:absolute after:-inset-1.5 p-1.5 rounded-lg text-[#032C48] dark:text-[#93C5FD] hover:bg-[#E2E8F0] dark:hover:bg-[#062840] touch-manipulation"
                        title={isEn ? "Official Source" : "المصدر الرسمي"}
                        aria-label={isEn ? "Official Source" : "المصدر الرسمي"}
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => removeFromConsultation(rec.id)}
                      className="relative after:content-[''] after:absolute after:-inset-1.5 p-1.5 rounded-lg text-[#C5221F] hover:bg-[#FCE8E6] dark:hover:bg-[#3C1E1E] cursor-pointer touch-manipulation"
                      title={isEn ? "Remove" : "حذف"}
                      aria-label={isEn ? "Remove" : "حذف"}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div
          className="px-4 pt-3 border-t border-[#E8EAED] dark:border-[#3C4043] space-y-2.5 bg-[#F8F9FA] dark:bg-[#202124]"
          style={{ paddingBottom: "max(1rem, env(safe-area-inset-bottom, 0px))" }}
        >
          {/* Report Mode & Language & Client Profile */}
          <div className="space-y-2 text-[11px]">
            <div className="grid grid-cols-2 gap-1.5">
              <AdminSelect
                inModal
                value={reportMode}
                onChange={(e) => setReportMode(e.target.value)}
                options={[
                  {
                    value: "client",
                    label: isEn ? "Client Report (No Internal Notes)" : "تقرير للعميل (دون ملاحظات داخلية)",
                  },
                  {
                    value: "internal",
                    label: isEn ? "Internal Team Report (With Notes & Risks)" : "تقرير داخلي للفريق (مع الملاحظات والمخاطر)",
                  },
                ]}
              />
              <AdminSelect
                inModal
                value={reportLang}
                onChange={(e) => setReportLang(e.target.value)}
                options={[
                  { value: "ar", label: "العربية (RTL)" },
                  { value: "en", label: "English (LTR)" },
                  { value: "es", label: "Español (LTR)" },
                ]}
              />
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <input
                type="text"
                value={reportMeta?.name || ""}
                onChange={(e) => setReportMeta((p) => ({ ...p, name: e.target.value }))}
                placeholder={isEn ? "Client Name (Optional)" : "اسم العميل (اختياري)"}
                className="h-8 px-2.5 rounded-lg bg-white dark:bg-[#282A2C] border border-[#DADCE0] dark:border-[#3C4043] text-[#202124] dark:text-[#E8EAED]"
              />
              <input
                type="text"
                value={reportMeta?.objective || ""}
                onChange={(e) => setReportMeta((p) => ({ ...p, objective: e.target.value }))}
                placeholder={isEn ? "Consultation Goal (Optional)" : "هدف الاستشارة (اختياري)"}
                className="h-8 px-2.5 rounded-lg bg-white dark:bg-[#282A2C] border border-[#DADCE0] dark:border-[#3C4043] text-[#202124] dark:text-[#E8EAED]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <AdminButton
              variant="primary"
              size="sm"
              icon={Copy}
              onClick={copyConsultationSummary}
              disabled={!consultationRecords.length}
            >
              {isEn ? "Copy Consultation" : "نسخ الاستشارة"}
            </AdminButton>
            <AdminButton
              variant="outline"
              size="sm"
              icon={FileDown}
              onClick={() => exportConsultationBundlePdf({ mode: reportMode, language: reportLang })}
              disabled={!consultationRecords.length}
            >
              {isEn ? "Export PDF" : "تصدير PDF"}
            </AdminButton>
          </div>
          {consultationRecords.length > 0 && (
            <button
              type="button"
              onClick={clearConsultation}
              className="w-full py-1.5 text-[11px] font-semibold text-[#C5221F] hover:underline cursor-pointer"
            >
              {isEn ? "Clear Current List" : "تفريغ القائمة الحالية"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
