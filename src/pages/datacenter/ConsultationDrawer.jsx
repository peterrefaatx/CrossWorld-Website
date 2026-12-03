import React from "react";
import { X, Copy, FileDown, Trash2, ClipboardList, ExternalLink } from "lucide-react";
import { AdminButton } from "@/components/admin";
import { useDataCenterStore } from "./useDataCenterStore";

export function ConsultationDrawer({ open, onClose, onInspectRecord }) {
  const {
    consultationRecords,
    removeFromConsultation,
    clearConsultation,
    copyConsultationSummary,
    exportConsultationBundlePdf,
  } = useDataCenterStore();

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[120] flex justify-end bg-black/50 backdrop-blur-xs" onClick={onClose}>
      <div
        className="w-full max-w-md h-[100dvh] bg-white dark:bg-[#282A2C] border-0 flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="px-4 pb-3.5 border-b border-[#E8EAED] dark:border-[#3C4043] flex items-center justify-between bg-[#F0F4F9] dark:bg-[#202124] text-[#202124] dark:text-[#E8EAED]"
          style={{ paddingTop: "calc(1rem + env(safe-area-inset-top, 0px))" }}
        >
          <div className="flex items-center gap-2">
            <ClipboardList className="w-4 h-4 text-[#1A73E8] dark:text-[#8AB4F8]" />
            <div>
              <div className="text-sm font-bold">مُعدّ الاستشارة السريع</div>
              <div className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6]">
                {consultationRecords.length} عناصر مجمّعة للاستشارة
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
            aria-label="إغلاق"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          {consultationRecords.length === 0 ? (
            <div className="py-12 text-center text-xs text-[#64748B] dark:text-[#94A3B8] space-y-2">
              <p>لم تضف أي سجلات إلى الاستشارة بعد.</p>
              <p>استخدم زر &quot;أضف للاستشارة&quot; بجانب أي جامعة أو تخصص أو دولة لتجهيز ملخص واحد متكامل.</p>
            </div>
          ) : (
            consultationRecords.map((rec, idx) => (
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
                  className="text-right flex-1 min-w-0 cursor-pointer"
                >
                  <div className="text-[10px] font-bold text-[#1A73E8] dark:text-[#8AB4F8]">
                    {idx + 1}. {rec.categoryLabel}
                  </div>
                  <div className="text-xs font-bold text-[#0F172A] dark:text-white truncate">
                    {rec.titleAr}
                  </div>
                  {rec.titleEs && rec.titleEs !== rec.titleAr && (
                    <div className="text-[11px] text-[#64748B] dark:text-[#94A3B8] truncate">
                      <bdi dir="ltr">{rec.titleEs}</bdi>
                    </div>
                  )}
                </button>
                <div className="flex items-center gap-1 shrink-0">
                  {rec.officialUrl && (
                    <a
                      href={rec.officialUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="p-1.5 rounded-lg text-[#032C48] dark:text-[#93C5FD] hover:bg-[#E2E8F0] dark:hover:bg-[#062840]"
                      title="المصدر الرسمي"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => removeFromConsultation(rec.id)}
                    className="p-1.5 rounded-lg text-[#C5221F] hover:bg-[#FCE8E6] dark:hover:bg-[#3C1E1E] cursor-pointer"
                    title="حذف"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <div
          className="px-4 pt-3 border-t border-[#E8EAED] dark:border-[#3C4043] space-y-2 bg-[#F8F9FA] dark:bg-[#202124]"
          style={{ paddingBottom: "max(1rem, env(safe-area-inset-bottom, 0px))" }}
        >
          <div className="grid grid-cols-2 gap-2">
            <AdminButton
              variant="primary"
              size="sm"
              icon={Copy}
              onClick={copyConsultationSummary}
              disabled={!consultationRecords.length}
            >
              نسخ الاستشارة
            </AdminButton>
            <AdminButton
              variant="outline"
              size="sm"
              icon={FileDown}
              onClick={exportConsultationBundlePdf}
              disabled={!consultationRecords.length}
            >
              تصدير PDF
            </AdminButton>
          </div>
          {consultationRecords.length > 0 && (
            <button
              type="button"
              onClick={clearConsultation}
              className="w-full py-1.5 text-[11px] font-semibold text-[#C5221F] hover:underline cursor-pointer"
            >
              تفريغ القائمة الحالية
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
