import React, { useState, useMemo } from "react";
import { Calendar, ExternalLink, Search, Info, X, Copy } from "lucide-react";
import { toast } from "sonner";
import { AdminCard, AdminButton } from "@/components/admin";
import { REGIONAL_ADMISSION_CALENDARS_2026 } from "@/data/datacenter/universitiesData";
import { FP_REGIONAL_CALENDARS_2026 } from "@/data/datacenter/fpData";
import { ADMISSION_STATUS_LABELS_AR } from "@/data/datacenter/schema";
import { formatRtlClipboardMessage } from "./useDataCenterStore";

export default function AdmissionsHub() {
  const [tab, setTab] = useState("universities");
  const [query, setQuery] = useState("");

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    const source =
      tab === "universities"
        ? Object.values(REGIONAL_ADMISSION_CALENDARS_2026)
        : Object.values(FP_REGIONAL_CALENDARS_2026);
    if (!q) return source;
    return source.filter((c) => {
      const name = `${c.nameAr || ""} ${c.regionAr || ""} ${c.nameEs || ""} ${c.regionEs || ""} ${c.portalName || ""}`.toLowerCase();
      return name.includes(q);
    });
  }, [tab, query]);

  const copyRegionCalendar = (cal, isUniv) => {
    const titleAr = isUniv ? cal.nameAr : cal.regionAr;
    const titleEs = isUniv ? cal.nameEs : cal.regionEs;
    const text = formatRtlClipboardMessage({
      title: `مواعيد القبول — ${titleAr} (${titleEs})`,
      subtitle: cal.portalName ? `البوابة: ${cal.portalName}` : undefined,
      sections: [
        {
          heading: "حالة دورة 2027–2028",
          lines: [cal.nextCycleNote],
        },
        {
          heading: "مرجع الدورة السابقة (2026–2027)",
          lines: isUniv
            ? [
                `العادية: ${cal.ordinaria}`,
                `الاستثنائية: ${cal.extraordinaria}`,
                `الرسوم الحكومية التقديرية: ${cal.gradoTuitionNote}`,
              ]
            : [
                `Grado Medio: ${cal.medio}`,
                `Grado Superior: ${cal.superior}`,
                `التعليم عن بُعد (A Distancia): ${cal.distancia}`,
                cal.publicFeeNote,
              ],
        },
      ],
    });
    navigator.clipboard?.writeText(text);
    toast.success(`تم نسخ تقويم ${titleAr} للعميل`);
  };

  return (
    <div className="space-y-4">
      <AdminCard className="p-4 sm:p-5 space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#E8F0FE] dark:bg-[#004A77] text-[#1A73E8] dark:text-[#C2E7FF] flex items-center justify-center shrink-0">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#202124] dark:text-[#E8EAED]">
                مواعيد القبول الإقليمية للجامعات والتكوين المهني
              </h2>
              <p className="text-xs text-[#5F6368] dark:text-[#9AA0A6] mt-0.5">
                تمييز زمني صريح بين دورات 2026–2027 المغلقة ودورة 2027–2028 المنتظر نشرها في ربيع 2027.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:inline-flex rounded-full bg-[#F1F3F4] dark:bg-[#202124] p-1 w-full sm:w-auto shrink-0">
            <button
              type="button"
              onClick={() => setTab("universities")}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer truncate ${
                tab === "universities"
                  ? "bg-[#1A73E8] text-white"
                  : "text-[#5F6368] dark:text-[#9AA0A6]"
              }`}
            >
              الجامعات الحكومية (18)
            </button>
            <button
              type="button"
              onClick={() => setTab("fp")}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer truncate ${
                tab === "fp"
                  ? "bg-[#1A73E8] text-white"
                  : "text-[#5F6368] dark:text-[#9AA0A6]"
              }`}
            >
              التكوين المهني (15)
            </button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#5F6368] dark:text-[#9AA0A6] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="تصفية حسب الإقليم أو اسم البوابة..."
              className="w-full h-10 pr-10 pl-9 rounded-full bg-[#E9EEF6] dark:bg-[#303134] text-xs text-[#202124] dark:text-[#E8EAED] placeholder:text-[#5F6368] dark:placeholder:text-[#9AA0A6] focus:outline-none focus:bg-white dark:focus:bg-[#202124] focus:ring-2 focus:ring-[#1A73E8]/30"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="absolute left-3 top-1/2 -translate-y-1/2 p-1 text-[#5F6368] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <div className="px-3.5 py-2 rounded-xl bg-[#E8F0FE] dark:bg-[#004A77]/40 text-[11px] flex items-center gap-2 text-[#1967D2] dark:text-[#C2E7FF]">
            <Info className="w-3.5 h-3.5 shrink-0" />
            <span>دورات سبتمبر 2026 مغلقة — تُنشر مواعيد 2027 بين مارس ومايو 2027</span>
          </div>
        </div>
      </AdminCard>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {items.map((cal) => {
          const isUniv = tab === "universities";
          const titleAr = isUniv ? cal.nameAr : cal.regionAr;
          const titleEs = isUniv ? cal.nameEs : cal.regionEs;
          const badgeCls =
            cal.nextCycle2027Status === "upcoming"
              ? "bg-[#E6F4EA] dark:bg-[#1E8E3E]/20 text-[#137333] dark:text-[#81C995]"
              : "bg-[#E8F0FE] dark:bg-[#004A77] text-[#1967D2] dark:text-[#C2E7FF]";

          return (
            <AdminCard key={cal.id} className="p-4 sm:p-5 space-y-2.5 text-xs">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-[#202124] dark:text-[#E8EAED]">{titleAr}</h3>
                  <div className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6]">
                    <bdi dir="ltr">{titleEs}</bdi>
                    {cal.portalName ? ` · ${cal.portalName}` : ""}
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <AdminButton
                    variant="secondary"
                    size="icon-sm"
                    icon={Copy}
                    onClick={() => copyRegionCalendar(cal, isUniv)}
                    title="نسخ ملخص الإقليم"
                  />
                  <a
                    href={cal.portalUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 h-7 rounded-full bg-[#F1F3F4] dark:bg-[#303134] text-[11px] font-semibold text-[#1A73E8] dark:text-[#8AB4F8] hover:underline"
                  >
                    <span>البوابة</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${badgeCls}`}>
                  2027–2028: {ADMISSION_STATUS_LABELS_AR[cal.nextCycle2027Status]}
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#F1F3F4] dark:bg-[#303134] text-[#5F6368] dark:text-[#9AA0A6]">
                  2026–2027: {ADMISSION_STATUS_LABELS_AR[cal.cycle2026Status]}
                </span>
              </div>

              <p className="text-[#B06000] dark:text-[#FDD663] font-medium">{cal.nextCycleNote}</p>

              <div className="p-3 rounded-xl bg-[#F8F9FA] dark:bg-[#202124] space-y-1 text-[11px] text-[#5F6368] dark:text-[#9AA0A6]">
                {isUniv ? (
                  <>
                    <div>
                      <strong>العادية (2026 مرجع):</strong> {cal.ordinaria}
                    </div>
                    <div>
                      <strong>الاستثنائية / القادمة:</strong> {cal.extraordinaria}
                    </div>
                    <div>
                      <strong>الرسوم الحكومية:</strong> {cal.gradoTuitionNote}
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <strong>Grado Medio (2026 مرجع):</strong> {cal.medio}
                    </div>
                    <div>
                      <strong>Grado Superior (2026 مرجع):</strong> {cal.superior}
                    </div>
                    <div>
                      <strong>A Distancia:</strong> {cal.distancia}
                    </div>
                    <div>{cal.publicFeeNote}</div>
                  </>
                )}
              </div>
            </AdminCard>
          );
        })}
      </div>
    </div>
  );
}
