import React, { useState, useMemo } from "react";
import { ExternalLink, Search, X, Copy } from "lucide-react";
import { toast } from "sonner";
import { AdminCard, AdminButton, AdminSelect } from "@/components/admin";
import { REGIONAL_ADMISSION_CALENDARS_2026 } from "@/data/datacenter/universitiesData";
import { FP_REGIONAL_CALENDARS_2026 } from "@/data/datacenter/fpData";
import { ADMISSION_STATUS_LABELS_AR, ADMISSION_STATUS_LABELS_EN } from "@/data/datacenter/schema";
import { useDataCenterStore, formatClipboardMessage } from "./useDataCenterStore";
import { trEn } from "./dcDataTranslations";

export default function AdmissionsHub() {
  const { lang, isEn } = useDataCenterStore();
  const [tab, setTab] = useState("universities");
  const [query, setQuery] = useState("");
  const [lifecycleFilter, setLifecycleFilter] = useState("all");

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    const source =
      tab === "universities"
        ? Object.values(REGIONAL_ADMISSION_CALENDARS_2026)
        : Object.values(FP_REGIONAL_CALENDARS_2026);
    return source.filter((c) => {
      if (lifecycleFilter !== "all" && c.nextCycle2027Status !== lifecycleFilter) return false;
      if (!q) return true;
      const name = `${c.nameAr || ""} ${c.regionAr || ""} ${c.nameEs || ""} ${c.regionEs || ""} ${c.portalName || ""}`.toLowerCase();
      return name.includes(q);
    });
  }, [tab, query, lifecycleFilter]);

  const copyRegionCalendar = (cal, isUniv) => {
    const titleAr = isUniv ? cal.nameAr : cal.regionAr;
    const titleEs = isUniv ? cal.nameEs : cal.regionEs;
    const text = formatClipboardMessage({
      lang,
      title: isEn
        ? `Admission Dates — ${titleEs}`
        : `مواعيد القبول — ${titleAr} (${titleEs})`,
      subtitle: cal.portalName
        ? isEn
          ? `Portal: ${cal.portalName}`
          : `البوابة: ${cal.portalName}`
        : undefined,
      sections: [
        {
          heading: isEn ? "2027–2028 Cycle Status" : "حالة دورة 2027–2028",
          lines: [trEn(cal.nextCycleNote, isEn)],
        },
        {
          heading: isEn ? "Past Cycle Reference (2026–2027)" : "مرجع الدورة السابقة (2026–2027)",
          lines: isUniv
            ? [
                isEn ? `Ordinaria: ${trEn(cal.ordinaria, true)}` : `العادية: ${cal.ordinaria}`,
                isEn ? `Extraordinaria: ${trEn(cal.extraordinaria, true)}` : `الاستثنائية: ${cal.extraordinaria}`,
                isEn
                  ? `Estimated Public Tuition: ${trEn(cal.gradoTuitionNote, true)}`
                  : `الرسوم الحكومية التقديرية: ${cal.gradoTuitionNote}`,
              ]
            : [
                `Grado Medio: ${trEn(cal.medio, isEn)}`,
                `Grado Superior: ${trEn(cal.superior, isEn)}`,
                isEn
                  ? `Distance / Online (A Distancia): ${trEn(cal.distancia, true)}`
                  : `التعليم عن بُعد (A Distancia): ${cal.distancia}`,
                trEn(cal.publicFeeNote, isEn),
              ],
        },
      ],
    });
    navigator.clipboard?.writeText(text);
    toast.success(
      isEn ? `${titleEs} calendar copied for client` : `تم نسخ تقويم ${titleAr} للعميل`
    );
  };

  return (
    <div className="space-y-4">
      <AdminCard className="p-4 sm:p-5 space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="grid grid-cols-2 sm:inline-flex rounded-full bg-[#F1F3F4] dark:bg-[#081726] p-1 w-full sm:w-auto shrink-0">
            <button
              type="button"
              onClick={() => setTab("universities")}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer truncate ${
                tab === "universities"
                  ? "bg-[#1A73E8] text-white"
                  : "text-[#5F6368] dark:text-[#94ADC7]"
              }`}
            >
              {isEn ? "Public Universities (18)" : "الجامعات الحكومية (18)"}
            </button>
            <button
              type="button"
              onClick={() => setTab("fp")}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer truncate ${
                tab === "fp"
                  ? "bg-[#1A73E8] text-white"
                  : "text-[#5F6368] dark:text-[#94ADC7]"
              }`}
            >
              {isEn ? "Vocational FP (15)" : "التكوين المهني (15)"}
            </button>
          </div>

          <span className="text-[11px] font-medium text-[#1967D2] dark:text-[#C2E7FF]">
            {isEn
              ? "2026 cycles are closed reference; 2027 dates publish in Spring 2027."
              : "دورات 2026 مغلقة (للمرجع فقط) — مواعيد 2027 تُنشر في ربيع 2027."}
          </span>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search
              className={`w-4 h-4 text-[#5F6368] dark:text-[#94ADC7] absolute ${
                isEn ? "left-3.5" : "right-3.5"
              } top-1/2 -translate-y-1/2 pointer-events-none`}
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                isEn ? "Filter by region or portal name..." : "تصفية حسب الإقليم أو اسم البوابة..."
              }
              className={`w-full h-10 ${
                isEn ? "pl-10 pr-9" : "pr-10 pl-9"
              } rounded-full bg-[#E9EEF6] dark:bg-[#162C46] text-xs text-[#202124] dark:text-[#E8F0F8] placeholder:text-[#5F6368] dark:placeholder:text-[#94ADC7] border-0 focus:outline-none focus:bg-white dark:focus:bg-[#081726] focus:ring-2 focus:ring-[#1A73E8]/30 dark:focus:ring-[#8AB4F8]/40 transition-all`}
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label={isEn ? "Clear search" : "مسح البحث"}
                className={`absolute ${
                  isEn ? "right-3" : "left-3"
                } top-1/2 -translate-y-1/2 after:content-[''] after:absolute after:-inset-2 p-1 text-[#5F6368] cursor-pointer touch-manipulation`}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <div className="sm:w-56 shrink-0">
            <AdminSelect
              inModal
              value={lifecycleFilter}
              onChange={(e) => setLifecycleFilter(e.target.value)}
              options={[
                { value: "all", label: isEn ? "2027–2028 Status: All" : "حالة 2027–2028: الكل" },
                {
                  value: "awaiting_publication",
                  label: isEn ? "Awaiting Official Publication" : "بانتظار النشر الرسمي",
                },
                {
                  value: "upcoming",
                  label: isEn ? "Upcoming / Opening (UNED)" : "قادم / قيد الفتح (UNED)",
                },
              ]}
            />
          </div>
        </div>
      </AdminCard>

      {/* Desktop Compact Scannable Table */}
      <AdminCard className="hidden md:block overflow-hidden">
        <div className="overflow-x-auto">
          <table className={`w-full text-xs ${isEn ? "text-left" : "text-right"}`}>
            <thead className="bg-[#F8F9FA] dark:bg-[#081726] border-b border-[#E8EAED] dark:border-[#213D5D] text-[11px] font-semibold text-[#5F6368] dark:text-[#94ADC7]">
              <tr>
                <th className="py-3 px-4">{isEn ? "Region / Portal" : "الإقليم / البوابة"}</th>
                <th className="py-3 px-4">{isEn ? "2027–2028 Status & Notes" : "حالة دورة 2027–2028"}</th>
                <th className="py-3 px-4">{isEn ? "2026 Historical Reference" : "مرجع دورة 2026 (مغلق)"}</th>
                <th className="py-3 px-4 text-end">{isEn ? "Actions" : "إجراءات"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F3F4] dark:divide-[#213D5D]">
              {items.map((cal) => {
                const isUniv = tab === "universities";
                const titleAr = isUniv ? cal.nameAr : cal.regionAr;
                const titleEs = isUniv ? cal.nameEs : cal.regionEs;
                const badgeCls =
                  cal.nextCycle2027Status === "upcoming"
                    ? "bg-[#E6F4EA] dark:bg-[#1E8E3E]/20 text-[#137333] dark:text-[#81C995]"
                    : "bg-[#E8F0FE] dark:bg-[#0E4B82] text-[#1967D2] dark:text-[#C2E7FF]";
                const statusMap = isEn ? ADMISSION_STATUS_LABELS_EN : ADMISSION_STATUS_LABELS_AR;

                return (
                  <tr
                    key={cal.id}
                    className="hover:bg-[#F8F9FA] dark:hover:bg-[#162C46]/50 transition-colors align-top"
                  >
                    <td className="py-3 px-4 min-w-[200px]">
                      <div className="font-bold text-[#202124] dark:text-[#E8F0F8]">
                        {isEn ? titleEs : titleAr}
                      </div>
                      <div className="text-[11px] text-[#5F6368] dark:text-[#94ADC7]">
                        <bdi dir="auto">{isEn ? trEn(cal.portalName || titleAr, isEn) : titleEs}</bdi>
                        {!isEn && cal.portalName ? ` · ${cal.portalName}` : ""}
                      </div>
                    </td>

                    <td className="py-3 px-4 min-w-[220px] space-y-1">
                      <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold ${badgeCls}`}>
                        {statusMap[cal.nextCycle2027Status]}
                      </span>
                      <div className="text-[11px] text-[#B06000] dark:text-[#FDD663]">
                        <bdi dir="auto">{trEn(cal.nextCycleNote, isEn)}</bdi>
                      </div>
                    </td>

                    <td className="py-3 px-4 text-[11px] text-[#5F6368] dark:text-[#94ADC7] space-y-0.5 min-w-[240px]">
                      {isUniv ? (
                        <>
                          <div>
                            <strong>{isEn ? "Ordinaria:" : "العادية:"}</strong>{" "}
                            <bdi dir="auto">{trEn(cal.ordinaria, isEn)}</bdi>
                          </div>
                          <div>
                            <strong>{isEn ? "Extraordinaria:" : "الاستثنائية:"}</strong>{" "}
                            <bdi dir="auto">{trEn(cal.extraordinaria, isEn)}</bdi>
                          </div>
                          <div>
                            <bdi dir="auto">{trEn(cal.gradoTuitionNote, isEn)}</bdi>
                          </div>
                        </>
                      ) : (
                        <>
                          <div>
                            <strong>Medio:</strong> <bdi dir="auto">{trEn(cal.medio, isEn)}</bdi>
                          </div>
                          <div>
                            <strong>Superior:</strong> <bdi dir="auto">{trEn(cal.superior, isEn)}</bdi>
                          </div>
                          <div>
                            <strong>A Distancia:</strong> <bdi dir="auto">{trEn(cal.distancia, isEn)}</bdi>
                          </div>
                        </>
                      )}
                    </td>

                    <td className="py-3 px-4 text-end whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <AdminButton
                          variant="secondary"
                          size="icon-sm"
                          icon={Copy}
                          onClick={() => copyRegionCalendar(cal, isUniv)}
                          title={isEn ? "Copy summary" : "نسخ الملخص"}
                          aria-label={isEn ? "Copy summary" : "نسخ الملخص"}
                          className="relative after:content-[''] after:absolute after:-inset-y-2 after:-inset-x-1 touch-manipulation"
                        />
                        <a
                          href={cal.portalUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="relative after:content-[''] after:absolute after:-inset-y-2 after:inset-x-0 inline-flex items-center gap-1 px-2.5 h-7 rounded-full bg-[#F1F3F4] dark:bg-[#162C46] text-[11px] font-semibold text-[#1A73E8] dark:text-[#8AB4F8] hover:underline touch-manipulation"
                        >
                          <span>{isEn ? "Portal" : "البوابة"}</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </AdminCard>

      {/* Mobile Compact Cards */}
      <div className="grid md:hidden grid-cols-1 gap-3">
        {items.map((cal) => {
          const isUniv = tab === "universities";
          const titleAr = isUniv ? cal.nameAr : cal.regionAr;
          const titleEs = isUniv ? cal.nameEs : cal.regionEs;
          const badgeCls =
            cal.nextCycle2027Status === "upcoming"
              ? "bg-[#E6F4EA] dark:bg-[#1E8E3E]/20 text-[#137333] dark:text-[#81C995]"
              : "bg-[#E8F0FE] dark:bg-[#0E4B82] text-[#1967D2] dark:text-[#C2E7FF]";
          const statusMap = isEn ? ADMISSION_STATUS_LABELS_EN : ADMISSION_STATUS_LABELS_AR;

          return (
            <AdminCard key={cal.id} className="p-4 space-y-2.5 text-xs">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-[#202124] dark:text-[#E8F0F8]">
                    {isEn ? titleEs : titleAr}
                  </h3>
                  <div className="text-[11px] text-[#5F6368] dark:text-[#94ADC7]">
                    <bdi dir="auto">{isEn ? trEn(cal.portalName || titleAr, isEn) : titleEs}</bdi>
                    {!isEn && cal.portalName ? ` · ${cal.portalName}` : ""}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <AdminButton
                    variant="secondary"
                    size="icon-sm"
                    icon={Copy}
                    onClick={() => copyRegionCalendar(cal, isUniv)}
                    title={isEn ? "Copy regional summary" : "نسخ ملخص الإقليم"}
                    aria-label={isEn ? "Copy regional summary" : "نسخ ملخص الإقليم"}
                    className="relative after:content-[''] after:absolute after:-inset-y-2 after:-inset-x-1 touch-manipulation"
                  />
                  <a
                    href={cal.portalUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="relative after:content-[''] after:absolute after:-inset-y-2 after:inset-x-0 inline-flex items-center gap-1 px-2.5 h-7 rounded-full bg-[#F1F3F4] dark:bg-[#162C46] text-[11px] font-semibold text-[#1A73E8] dark:text-[#8AB4F8] hover:underline touch-manipulation"
                  >
                    <span>{isEn ? "Portal" : "البوابة"}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${badgeCls}`}>
                  2027–2028: {statusMap[cal.nextCycle2027Status]}
                </span>
              </div>

              <p className="text-[#B06000] dark:text-[#FDD663] font-medium">
                <bdi dir="auto">{trEn(cal.nextCycleNote, isEn)}</bdi>
              </p>

              <div className="p-3 rounded-xl bg-[#F8F9FA] dark:bg-[#081726] space-y-1 text-[11px] text-[#5F6368] dark:text-[#94ADC7]">
                {isUniv ? (
                  <>
                    <div>
                      <strong>{isEn ? "Ordinaria (2026 Ref):" : "العادية (2026 مرجع):"}</strong>{" "}
                      <bdi dir="auto">{trEn(cal.ordinaria, isEn)}</bdi>
                    </div>
                    <div>
                      <strong>{isEn ? "Extraordinaria / Upcoming:" : "الاستثنائية / القادمة:"}</strong>{" "}
                      <bdi dir="auto">{trEn(cal.extraordinaria, isEn)}</bdi>
                    </div>
                    <div>
                      <strong>{isEn ? "Public Tuition:" : "الرسوم الحكومية:"}</strong>{" "}
                      <bdi dir="auto">{trEn(cal.gradoTuitionNote, isEn)}</bdi>
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <strong>{isEn ? "Grado Medio (2026 Ref):" : "Grado Medio (2026 مرجع):"}</strong>{" "}
                      <bdi dir="auto">{trEn(cal.medio, isEn)}</bdi>
                    </div>
                    <div>
                      <strong>{isEn ? "Grado Superior (2026 Ref):" : "Grado Superior (2026 مرجع):"}</strong>{" "}
                      <bdi dir="auto">{trEn(cal.superior, isEn)}</bdi>
                    </div>
                    <div>
                      <strong>A Distancia:</strong> <bdi dir="auto">{trEn(cal.distancia, isEn)}</bdi>
                    </div>
                    <div>
                      <bdi dir="auto">{trEn(cal.publicFeeNote, isEn)}</bdi>
                    </div>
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
