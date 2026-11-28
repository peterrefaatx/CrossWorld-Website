import React, { useState, useMemo, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Search,
  Wrench,
  Briefcase,
  ShieldAlert,
  ShieldCheck,
  Calendar,
  Languages,
  FileText,
  ExternalLink,
  Copy,
  X,
  CheckCircle2,
  MapPin,
  Layers,
} from "lucide-react";
import { toast } from "sonner";
import {
  AdminCard,
  AdminCardContent,
  AdminButton,
  AdminInput,
} from "@/components/admin";
import {
  FP_FAMILIAS_26,
  FP_REGIONAL_CALENDARS_2026,
  FP_PUBLIC_CENTERS,
  FP_PRIVATE_CENTERS,
  FP_CYCLES_CATALOG,
} from "@/data/datacenter/fpData";

export default function FpExplorer({ sector = "public" }) {
  const isPublic = sector === "public";
  const [searchParams] = useSearchParams();

  const [viewMode, setViewMode] = useState("by-cycle"); // 'by-cycle' | 'by-center' | 'familias'
  const [query, setQuery] = useState(() => searchParams.get("q") || "");
  const [familiaFilter, setFamiliaFilter] = useState("all");
  const [levelFilter, setLevelFilter] = useState("all"); // 'all' | 'medio' | 'superior'
  const [selectedCycle, setSelectedCycle] = useState(null);
  const [selectedRegionKey, setSelectedRegionKey] = useState("madrid");

  useEffect(() => {
    const qParam = searchParams.get("q");
    if (qParam !== null) setQuery(qParam);
  }, [searchParams]);

  const filteredCycles = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FP_CYCLES_CATALOG.filter((c) => {
      if (familiaFilter !== "all" && c.familiaId !== familiaFilter) return false;
      if (levelFilter === "medio" && !c.level.toLowerCase().includes("medio")) return false;
      if (levelFilter === "superior" && !c.level.toLowerCase().includes("superior")) return false;
      if (!q) return true;
      return (
        c.titleAr.toLowerCase().includes(q) ||
        c.titleEs.toLowerCase().includes(q) ||
        c.familiaEs.toLowerCase().includes(q) ||
        (c.aliases || []).some((a) => a.toLowerCase().includes(q))
      );
    });
  }, [query, familiaFilter, levelFilter]);

  const filteredCenters = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = isPublic ? FP_PUBLIC_CENTERS : FP_PRIVATE_CENTERS;
    if (!q) return list;
    return list.filter(
      (item) =>
        item.nameAr.toLowerCase().includes(q) ||
        item.nameEs.toLowerCase().includes(q) ||
        (item.cities || "").toLowerCase().includes(q)
    );
  }, [isPublic, query]);

  const copyFpSummary = (cycle) => {
    const cal = FP_REGIONAL_CALENDARS_2026[selectedRegionKey] || FP_REGIONAL_CALENDARS_2026.madrid;
    const providersText = isPublic
      ? `متاح في المعاهد الحكومية بـ ${cycle.publicRegions.length} إقليماً (رسوم رمزية/مجانية)`
      : `متاح في المراكز الخاصة المعتمدة: ${cycle.privateProviderIds
          .map((id) => FP_PRIVATE_CENTERS.find((p) => p.id === id)?.nameEs)
          .filter(Boolean)
          .join("، ")}`;

    const lines = [
      `🛠️ *${cycle.titleAr}* (${cycle.titleEs})`,
      `📌 القطاع: ${isPublic ? "التكوين المهني الحكومي (FP Pública)" : "التكوين المهني الخاص المعتمد (FP Privada)"}`,
      `🎓 الدرجة: ${cycle.level}`,
      `⚖️ التصنيف: ${cycle.isRegulated ? "تخصص منظم" : "غير منظم"} — ${cycle.regulatedNote}`,
      `🗣️ اللغة: ${cycle.languageReq}`,
      `🏫 الجهات: ${providersText}`,
      isPublic
        ? `📅 تقويم 2026 (${cal.regionAr}):\n- Grado Medio: ${cal.medio}\n- Grado Superior: ${cal.superior}`
        : `📅 التقديم: مفتوح طوال العام في المراكز الخاصة (فصل سبتمبر وفبراير)`,
      `🛂 الإقامة/Arraigo: ${cycle.arraigoCompatible}`,
      `📄 الأوراق:\n- ${cycle.requiredDocs.join("\n- ")}`,
    ];

    navigator.clipboard?.writeText(lines.join("\n\n"));
    toast.success("تم نسخ ملخص التكوين المهني للعميل");
  };

  return (
    <div className="space-y-4">
      {/* Banner */}
      <AdminCard>
        <AdminCardContent className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                isPublic
                  ? "bg-[#E6F4EA] dark:bg-[#1E8E3E]/20 text-[#137333] dark:text-[#81C995]"
                  : "bg-[#E8F0FE] dark:bg-[#1A73E8]/20 text-[#1967D2] dark:text-[#8AB4F8]"
              }`}
            >
              {isPublic ? <Wrench className="w-5 h-5" /> : <Briefcase className="w-5 h-5" />}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-bold text-[#202124] dark:text-[#E8EAED]">
                  {isPublic
                    ? "التكوين المهني الحكومي في إسبانيا (FP Pública)"
                    : "التكوين المهني الخاص المعتمد (FP Privada Oficial)"}
                </h2>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#E6F4EA] dark:bg-[#1E8E3E]/20 text-[#137333] dark:text-[#81C995]">
                  <CheckCircle2 className="w-3 h-3" /> TodoFP 2026
                </span>
              </div>
              <p className="text-xs text-[#5F6368] dark:text-[#9AA0A6] mt-0.5">
                {isPublic
                  ? "مجاني/رمزي عبر المفاضلة الإقليمية (مايو–يوليو 2026) — يشترط معادلة ESO أو Bachillerato."
                  : "شبكات خاصة معتمدة (ILERNA, CESUR, MEDAC, UNIVERSAE, CEU, UE) — قبول مستمر وحضوري يتيح فيزا الدراسة."}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1 bg-[#F1F3F4] dark:bg-[#202124] p-1 rounded-full self-start md:self-auto shrink-0">
            <button
              type="button"
              onClick={() => setViewMode("by-cycle")}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
                viewMode === "by-cycle"
                  ? "bg-[#1A73E8] text-white"
                  : "text-[#5F6368] dark:text-[#9AA0A6]"
              }`}
            >
              البحث بالتخصص ({filteredCycles.length})
            </button>
            <button
              type="button"
              onClick={() => setViewMode("by-center")}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
                viewMode === "by-center"
                  ? "bg-[#1A73E8] text-white"
                  : "text-[#5F6368] dark:text-[#9AA0A6]"
              }`}
            >
              {isPublic ? "المراكز والمواعيد" : "الشبكات المعتمدة"} ({filteredCenters.length})
            </button>
            <button
              type="button"
              onClick={() => setViewMode("familias")}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
                viewMode === "familias"
                  ? "bg-[#1A73E8] text-white"
                  : "text-[#5F6368] dark:text-[#9AA0A6]"
              }`}
            >
              الـ 26 مجالاً رسمياً
            </button>
          </div>
        </AdminCardContent>
      </AdminCard>

      {/* Search & Filters */}
      {viewMode !== "familias" && (
        <AdminCard>
          <AdminCardContent className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              <div className="md:col-span-6">
                <AdminInput
                  icon={Search}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="ابحث بالتخصص المهني (DAW, تمريض، أسنان، محاسبة، كهرباء) أو المدينة..."
                  rightElement={
                    query ? (
                      <button type="button" onClick={() => setQuery("")} className="text-[#5F6368]">
                        <X className="w-3.5 h-3.5" />
                      </button>
                    ) : null
                  }
                />
              </div>

              {viewMode === "by-cycle" && (
                <>
                  <div className="md:col-span-3">
                    <select
                      value={familiaFilter}
                      onChange={(e) => setFamiliaFilter(e.target.value)}
                      className="w-full h-10 px-3 text-xs rounded-xl bg-white dark:bg-[#303134] border border-[#DADCE0] dark:border-[#3C4043]"
                    >
                      <option value="all">كل المجالات المهنية (26)</option>
                      {FP_FAMILIAS_26.map((f) => (
                        <option key={f.id} value={f.id}>
                          {f.nameAr} ({f.nameEs})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="md:col-span-3">
                    <select
                      value={levelFilter}
                      onChange={(e) => setLevelFilter(e.target.value)}
                      className="w-full h-10 px-3 text-xs rounded-xl bg-white dark:bg-[#303134] border border-[#DADCE0] dark:border-[#3C4043]"
                    >
                      <option value="all">كل المستويات (Medio + Superior)</option>
                      <option value="medio">درجة متوسطة (Grado Medio — بعد الإعدادية)</option>
                      <option value="superior">درجة عليا (Grado Superior — بعد الثانوية)</option>
                    </select>
                  </div>
                </>
              )}
            </div>
          </AdminCardContent>
        </AdminCard>
      )}

      {/* View 1: Cycles Reverse Search */}
      {viewMode === "by-cycle" && (
        <div className="grid grid-cols-1 gap-3">
          {filteredCycles.map((cycle) => {
            const matchedPrivate = cycle.privateProviderIds
              .map((id) => FP_PRIVATE_CENTERS.find((p) => p.id === id))
              .filter(Boolean);

            return (
              <AdminCard key={cycle.id} className="hover:ring-1 hover:ring-[#1A73E8]/40">
                <AdminCardContent className="space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm sm:text-base font-bold text-[#202124] dark:text-[#E8EAED]">
                          {cycle.titleAr}
                        </h3>
                        <span className="text-xs text-[#5F6368] dark:text-[#9AA0A6]">
                          <bdi dir="ltr">{cycle.titleEs}</bdi>
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {cycle.isRegulated ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#FEF7E0] dark:bg-[#3F2E12] text-[#B06000] dark:text-[#FDD663]">
                            <ShieldAlert className="w-3 h-3" /> مهنة منظمة / بتصريح مهني
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#E6F4EA] dark:bg-[#1E8E3E]/20 text-[#137333] dark:text-[#81C995]">
                            <ShieldCheck className="w-3 h-3" /> غير منظم
                          </span>
                        )}
                        <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-[#F1F3F4] dark:bg-[#303134]">
                          <bdi dir="ltr">{cycle.level}</bdi>
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <AdminButton
                        variant="outline"
                        size="sm"
                        icon={Copy}
                        onClick={() => copyFpSummary(cycle)}
                      >
                        نسخ للعميل
                      </AdminButton>
                      <AdminButton
                        variant="primary"
                        size="sm"
                        onClick={() => setSelectedCycle(cycle)}
                      >
                        المواعيد والأوراق
                      </AdminButton>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
                    <div className="p-2.5 rounded-xl bg-[#F8F9FA] dark:bg-[#202124]">
                      <div className="text-[11px] font-semibold text-[#5F6368] dark:text-[#9AA0A6] flex items-center gap-1 mb-1">
                        <Languages className="w-3.5 h-3.5 text-[#1A73E8]" /> اللغة والمسار
                      </div>
                      <div>{cycle.languageReq}</div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-[#F8F9FA] dark:bg-[#202124]">
                      <div className="text-[11px] font-semibold text-[#5F6368] dark:text-[#9AA0A6] flex items-center gap-1 mb-1">
                        <FileText className="w-3.5 h-3.5 text-[#F29900]" /> الإقامة و Arraigo
                      </div>
                      <div>{cycle.arraigoCompatible}</div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-[#F8F9FA] dark:bg-[#202124]">
                      <div className="text-[11px] font-semibold text-[#5F6368] dark:text-[#9AA0A6] flex items-center gap-1 mb-1">
                        <MapPin className="w-3.5 h-3.5 text-[#1E8E3E]" /> {isPublic ? "الأقاليم المتاحة" : "المراكز الخاصة المعتمدة"}
                      </div>
                      <div>
                        {isPublic
                          ? `${cycle.publicRegions.length} أقاليم حكومية (مفاضلة يونيو)`
                          : matchedPrivate.map((p) => p.nameEs).join(" · ")}
                      </div>
                    </div>
                  </div>
                </AdminCardContent>
              </AdminCard>
            );
          })}
        </div>
      )}

      {/* View 2: Public Regional Calendars / Private Accredited Centers */}
      {viewMode === "by-center" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredCenters.map((c) => {
              const cal = isPublic ? FP_REGIONAL_CALENDARS_2026[c.regionId] : null;
              return (
                <AdminCard key={c.id}>
                  <AdminCardContent className="space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-bold">{c.nameAr}</h3>
                        <div className="text-xs text-[#5F6368] dark:text-[#9AA0A6]">
                          <bdi dir="ltr">{c.nameEs}</bdi>
                        </div>
                      </div>
                      <a
                        href={c.url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs text-[#1A73E8] dark:text-[#8AB4F8] flex items-center gap-1 shrink-0"
                      >
                        <span>البوابة</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>

                    <div className="text-xs text-[#3C4043] dark:text-[#BDC1C6]">
                      <strong>المدن:</strong> {c.cities}
                    </div>

                    {isPublic && cal ? (
                      <div className="p-2.5 rounded-xl bg-[#F8F9FA] dark:bg-[#202124] text-xs space-y-1">
                        <div><strong>Grado Medio 2026:</strong> {cal.medio}</div>
                        <div><strong>Grado Superior 2026:</strong> {cal.superior}</div>
                        <div className="text-[#5F6368] dark:text-[#9AA0A6]">{cal.publicFeeNote}</div>
                      </div>
                    ) : (
                      <div className="p-2.5 rounded-xl bg-[#F8F9FA] dark:bg-[#202124] text-xs space-y-1">
                        <div><strong>النظام:</strong> {c.modality} · {c.officialStatus}</div>
                        <div><strong>القبول:</strong> {c.admissionCycle}</div>
                        <div><strong>الرسوم:</strong> {c.tuitionRange}</div>
                        <div className="text-[#137333] dark:text-[#81C995]"><strong>الفيزا:</strong> {c.visaCompatible}</div>
                      </div>
                    )}
                  </AdminCardContent>
                </AdminCard>
              );
            })}
          </div>
        </div>
      )}

      {/* View 3: All 26 Official Familias Profesionales */}
      {viewMode === "familias" && (
        <AdminCard>
          <AdminCardContent className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="text-sm font-bold flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#1A73E8]" />
                <span>المجالات المهنية الرسمية الـ 26 في إسبانيا (TodoFP)</span>
              </div>
              <a
                href="https://www.todofp.es/que-estudiar/familias-profesionales.html"
                target="_blank"
                rel="noreferrer"
                className="text-xs text-[#1A73E8] dark:text-[#8AB4F8] flex items-center gap-1"
              >
                <span>دليل TodoFP الكامل</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {FP_FAMILIAS_26.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => {
                    setFamiliaFilter(f.id);
                    setViewMode("by-cycle");
                  }}
                  className="p-3 rounded-xl bg-[#F8F9FA] dark:bg-[#202124] hover:ring-1 hover:ring-[#1A73E8] text-right transition-all cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold">{f.nameAr}</span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#E8EAED] dark:bg-[#303134]">
                      {f.code}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6] mt-0.5">
                    <bdi dir="ltr">{f.nameEs}</bdi>
                  </div>
                </button>
              ))}
            </div>
          </AdminCardContent>
        </AdminCard>
      )}

      {/* Cycle Detail Modal */}
      {selectedCycle && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-6 bg-black/60 backdrop-blur-xs"
          onClick={() => setSelectedCycle(null)}
        >
          <div
            className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#282A2C] border border-[#DADCE0] dark:border-[#3C4043] p-4 sm:p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#DADCE0] dark:border-[#3C4043] pb-3">
              <div>
                <div className="text-xs font-semibold text-[#1A73E8] dark:text-[#8AB4F8]">
                  <bdi dir="ltr">{selectedCycle.familiaEs}</bdi> · <bdi dir="ltr">{selectedCycle.level}</bdi>
                </div>
                <h2 className="text-lg font-bold mt-0.5">{selectedCycle.titleAr}</h2>
                <div className="text-xs text-[#5F6368] dark:text-[#9AA0A6]">
                  <bdi dir="ltr">{selectedCycle.titleEs}</bdi>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCycle(null)}
                className="p-2 rounded-full hover:bg-[#F1F3F4] dark:hover:bg-[#303134]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 rounded-xl bg-[#F8F9FA] dark:bg-[#202124] text-xs space-y-1">
              <div className="font-bold">الحالة التنظيمية والمزاولة:</div>
              <p>{selectedCycle.regulatedNote}</p>
              <p className="text-[#137333] dark:text-[#81C995] font-semibold pt-1">
                {selectedCycle.arraigoCompatible}
              </p>
            </div>

            {/* Regional 2026 Calendar Switcher */}
            <div className="p-3.5 rounded-xl bg-[#F8F9FA] dark:bg-[#202124] space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-bold flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-[#1A73E8]" />
                  <span>مواعيد التكوين المهني الحكومي 2026–2027 حسب الإقليم:</span>
                </div>
                <select
                  value={selectedRegionKey}
                  onChange={(e) => setSelectedRegionKey(e.target.value)}
                  className="h-8 px-2.5 text-xs rounded-lg bg-white dark:bg-[#282A2C] border border-[#DADCE0] dark:border-[#3C4043]"
                >
                  {Object.values(FP_REGIONAL_CALENDARS_2026).map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.regionAr} ({r.regionEs})
                    </option>
                  ))}
                </select>
              </div>
              {FP_REGIONAL_CALENDARS_2026[selectedRegionKey] && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 rounded-lg bg-white dark:bg-[#282A2C]">
                    <div><strong>Grado Medio:</strong> {FP_REGIONAL_CALENDARS_2026[selectedRegionKey].medio}</div>
                    <div><strong>Grado Superior:</strong> {FP_REGIONAL_CALENDARS_2026[selectedRegionKey].superior}</div>
                  </div>
                  <div className="p-2.5 rounded-lg bg-white dark:bg-[#282A2C]">
                    <div><strong>A Distancia:</strong> {FP_REGIONAL_CALENDARS_2026[selectedRegionKey].distancia}</div>
                    <div><strong>الاستثنائية:</strong> {FP_REGIONAL_CALENDARS_2026[selectedRegionKey].extraordinaria}</div>
                  </div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-[#F8F9FA] dark:bg-[#202124] space-y-1.5">
                <div className="font-bold">شروط ومسارات القبول:</div>
                <ul className="space-y-1">
                  {selectedCycle.tracks.map((tr) => (
                    <li key={tr}>• {tr}</li>
                  ))}
                </ul>
              </div>
              <div className="p-3.5 rounded-xl bg-[#F8F9FA] dark:bg-[#202124] space-y-1.5">
                <div className="font-bold">الأوراق المطلوبة:</div>
                <ul className="space-y-1">
                  {selectedCycle.requiredDocs.map((d) => (
                    <li key={d} className="flex items-start gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#1E8E3E] shrink-0 mt-0.5" />
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#DADCE0] dark:border-[#3C4043]">
              <AdminButton
                variant="primary"
                size="sm"
                icon={Copy}
                onClick={() => copyFpSummary(selectedCycle)}
              >
                نسخ ملخص واتساب للعميل
              </AdminButton>
              <a
                href={selectedCycle.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs text-[#1A73E8] dark:text-[#8AB4F8]"
              >
                <span>المصدر الرسمي TodoFP</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
