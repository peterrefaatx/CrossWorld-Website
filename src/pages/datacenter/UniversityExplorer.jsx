import React, { useState, useMemo, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Search,
  Landmark,
  Building2,
  ShieldAlert,
  ShieldCheck,
  Calendar,
  Languages,
  FileText,
  ExternalLink,
  Copy,
  FileDown,
  X,
  MapPin,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import {
  AdminCard,
  AdminCardContent,
  AdminButton,
  AdminInput,
} from "@/components/admin";
import {
  SPANISH_PUBLIC_UNIVERSITIES,
  SPANISH_PRIVATE_UNIVERSITIES,
  DEGREE_PROGRAMS_CATALOG,
  REGIONAL_ADMISSION_CALENDARS_2026,
} from "@/data/datacenter/universitiesData";
import { exportConsultationPdf } from "./exportConsultationPdf";

export default function UniversityExplorer({ sector = "public" }) {
  const isPublic = sector === "public";
  const [searchParams] = useSearchParams();

  const [viewMode, setViewMode] = useState("by-degree"); // 'by-degree' | 'by-university'
  const [query, setQuery] = useState(() => searchParams.get("q") || "");
  const [regionFilter, setRegionFilter] = useState("all");
  const [regulatedFilter, setRegulatedFilter] = useState("all"); // 'all' | 'regulated' | 'unregulated'
  const [selectedItem, setSelectedItem] = useState(null); // { type: 'degree'|'university', data, focusedUni? }

  useEffect(() => {
    const qParam = searchParams.get("q");
    if (qParam !== null) {
      setQuery(qParam);
    }
  }, [searchParams]);

  const universities = useMemo(
    () => (isPublic ? SPANISH_PUBLIC_UNIVERSITIES : SPANISH_PRIVATE_UNIVERSITIES),
    [isPublic]
  );

  const universityMap = useMemo(() => {
    const map = {};
    universities.forEach((u) => {
      map[u.id] = u;
    });
    return map;
  }, [universities]);

  const uniqueRegions = useMemo(() => {
    const set = new Set(universities.map((u) => u.regionEs));
    return Array.from(set).sort();
  }, [universities]);

  // Filter Degrees (with live matching universities in current sector & region)
  const filteredDegrees = useMemo(() => {
    const q = query.trim().toLowerCase();
    return DEGREE_PROGRAMS_CATALOG.map((deg) => {
      const uniIds = isPublic ? deg.publicUniversityIds : deg.privateUniversityIds;
      const matchedUnis = uniIds
        .map((id) => universityMap[id])
        .filter(Boolean)
        .filter((u) => regionFilter === "all" || u.regionEs === regionFilter);

      return { ...deg, matchedUnis };
    }).filter((deg) => {
      if (deg.matchedUnis.length === 0) return false;
      if (regulatedFilter === "regulated" && !deg.isRegulated) return false;
      if (regulatedFilter === "unregulated" && deg.isRegulated) return false;
      if (!q) return true;

      const textMatch =
        deg.titleAr.toLowerCase().includes(q) ||
        deg.titleEs.toLowerCase().includes(q) ||
        deg.branch.toLowerCase().includes(q) ||
        (deg.aliases || []).some((a) => a.toLowerCase().includes(q)) ||
        deg.matchedUnis.some(
          (u) =>
            u.nameEs.toLowerCase().includes(q) ||
            u.nameAr.toLowerCase().includes(q) ||
            u.acronym.toLowerCase().includes(q) ||
            u.city.toLowerCase().includes(q)
        );
      return textMatch;
    });
  }, [query, regionFilter, regulatedFilter, isPublic, universityMap]);

  // Filter Universities directly
  const filteredUniversities = useMemo(() => {
    const q = query.trim().toLowerCase();
    return universities.filter((u) => {
      if (regionFilter !== "all" && u.regionEs !== regionFilter) return false;
      if (!q) return true;
      return (
        u.nameEs.toLowerCase().includes(q) ||
        u.nameAr.toLowerCase().includes(q) ||
        u.acronym.toLowerCase().includes(q) ||
        u.city.toLowerCase().includes(q) ||
        u.regionEs.toLowerCase().includes(q)
      );
    });
  }, [universities, query, regionFilter]);

  const copyDegreeSummary = (deg, specificUni = null) => {
    const cal = specificUni && isPublic
      ? REGIONAL_ADMISSION_CALENDARS_2026[specificUni.regionId]
      : null;

    const lines = [
      `🎓 *${deg.titleAr}* (${deg.titleEs})`,
      `🏛️ القطاع: ${isPublic ? "جامعات حكومية إسبانية" : "جامعات خاصة إسبانية"}`,
      specificUni ? `🏫 الجامعة: ${specificUni.nameAr} (${specificUni.nameEs} - ${specificUni.city})` : `🏫 متاح في ${deg.matchedUnis.length} جامعة`,
      `⚖️ التصنيف: ${deg.isRegulated ? `تخصص منظم (${deg.regulatedProfession})` : "تخصص غير منظم"}`,
      `🗣️ اللغة المطلوبة: ${deg.languageReq}`,
      `🛣️ المسارات:\n- ${deg.tracks.join("\n- ")}`,
      cal
        ? `📅 مواعيد 2026 (${cal.nameAr}):\n- العادية: ${cal.ordinaria}\n- الاستثنائية: ${cal.extraordinaria}`
        : specificUni && !isPublic
        ? `📅 القبول والرسوم:\n- ${specificUni.admissionCycle}\n- الرسوم التقديرية: ${specificUni.tuitionRange}`
        : "",
      `📄 الأوراق المطلوبة:\n- ${deg.requiredDocs.join("\n- ")}`,
    ].filter(Boolean);

    navigator.clipboard?.writeText(lines.join("\n\n"));
    toast.success("تم نسخ ملخص التخصص للعميل جاهزاً للإرسال عبر واتساب");
  };

  return (
    <div className="space-y-4">
      {/* Top Sector Banner & Stats */}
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
              {isPublic ? <Landmark className="w-5 h-5" /> : <Building2 className="w-5 h-5" />}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-bold text-[#202124] dark:text-[#E8EAED]">
                  {isPublic
                    ? "الجامعات الحكومية الإسبانية (50 جامعة رسمية)"
                    : "الجامعات الخاصة الإسبانية (42 جامعة معتمدة 2026)"}
                </h2>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#E6F4EA] dark:bg-[#1E8E3E]/20 text-[#137333] dark:text-[#81C995]">
                  <CheckCircle2 className="w-3 h-3" /> RUCT 2026
                </span>
              </div>
              <p className="text-xs text-[#5F6368] dark:text-[#9AA0A6] mt-0.5">
                {isPublic
                  ? "التقديم عبر UNEDasiss (PCE) وبوابات Distrito Único الإقليمية — المواعيد، المسارات، اللغات، والتخصصات المنظمة."
                  : "قبول مستمر (Rolling) وجولات خاصة — اختبارات داخلية، برامج إنجليزية، ورسوم سنوية محدثة."}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 bg-[#F1F3F4] dark:bg-[#202124] p-1 rounded-full self-start md:self-auto shrink-0">
            <button
              type="button"
              onClick={() => setViewMode("by-degree")}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                viewMode === "by-degree"
                  ? "bg-[#1A73E8] text-white shadow-xs"
                  : "text-[#5F6368] dark:text-[#9AA0A6]"
              }`}
            >
              البحث بالتخصص ({filteredDegrees.length})
            </button>
            <button
              type="button"
              onClick={() => setViewMode("by-university")}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                viewMode === "by-university"
                  ? "bg-[#1A73E8] text-white shadow-xs"
                  : "text-[#5F6368] dark:text-[#9AA0A6]"
              }`}
            >
              تصفح الجامعات ({filteredUniversities.length})
            </button>
          </div>
        </AdminCardContent>
      </AdminCard>

      {/* Search & Filters */}
      <AdminCard>
        <AdminCardContent className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-6">
              <AdminInput
                icon={Search}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  viewMode === "by-degree"
                    ? "ابحث عن التخصص (طب، عمارة، برمجة، Medicine, Derecho) أو اسم الجامعة..."
                    : "ابحث باسم الجامعة، الاختصار (UCM, IE, UAB)، أو المدينة..."
                }
                rightElement={
                  query ? (
                    <button
                      type="button"
                      onClick={() => setQuery("")}
                      className="text-[#5F6368] hover:text-[#202124] dark:hover:text-white"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  ) : null
                }
              />
            </div>

            <div className="md:col-span-3">
              <select
                value={regionFilter}
                onChange={(e) => setRegionFilter(e.target.value)}
                className="w-full h-10 px-3 text-xs rounded-xl bg-white dark:bg-[#303134] text-[#202124] dark:text-[#E8EAED] border border-[#DADCE0] dark:border-[#3C4043] focus:outline-none focus:ring-2 focus:ring-[#1A73E8]/40"
              >
                <option value="all">كل الأقاليم الإسبانية ({uniqueRegions.length})</option>
                {uniqueRegions.map((reg) => (
                  <option key={reg} value={reg}>
                    {reg}
                  </option>
                ))}
              </select>
            </div>

            {viewMode === "by-degree" && (
              <div className="md:col-span-3">
                <select
                  value={regulatedFilter}
                  onChange={(e) => setRegulatedFilter(e.target.value)}
                  className="w-full h-10 px-3 text-xs rounded-xl bg-white dark:bg-[#303134] text-[#202124] dark:text-[#E8EAED] border border-[#DADCE0] dark:border-[#3C4043] focus:outline-none focus:ring-2 focus:ring-[#1A73E8]/40"
                >
                  <option value="all">كل التخصصات (منظم + غير منظم)</option>
                  <option value="regulated">تخصصات منظمة فقط</option>
                  <option value="unregulated">تخصصات غير منظمة فقط</option>
                </select>
              </div>
            )}
          </div>

          {/* Quick Popular Degree Chips */}
          {viewMode === "by-degree" && (
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6] ml-1">بحث سريع:</span>
              {["طب", "أسنان", "تمريض", "عمارة", "حاسوب", "إدارة أعمال", "قانون", "ماجستير تعليم"].map(
                (chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => setQuery(chip)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition-colors cursor-pointer ${
                      query === chip
                        ? "bg-[#1A73E8] text-white"
                        : "bg-[#F1F3F4] dark:bg-[#303134] text-[#3C4043] dark:text-[#BDC1C6] hover:bg-[#E8EAED] dark:hover:bg-[#3C4043]"
                    }`}
                  >
                    {chip}
                  </button>
                )
              )}
            </div>
          )}
        </AdminCardContent>
      </AdminCard>

      {/* Results View 1: Degree-First Reverse Search */}
      {viewMode === "by-degree" ? (
        <div className="grid grid-cols-1 gap-3">
          {filteredDegrees.length === 0 ? (
            <AdminCard>
              <AdminCardContent className="py-10 text-center text-sm text-[#5F6368] dark:text-[#9AA0A6]">
                لا توجد نتائج مطابقة للبحث في هذا القطاع. جرّب التبديل إلى{" "}
                <span className="font-semibold text-[#1A73E8]">الجامعات {isPublic ? "الخاصة" : "الحكومية"}</span> أو مسح الفلاتر.
              </AdminCardContent>
            </AdminCard>
          ) : (
            filteredDegrees.map((deg) => (
              <AdminCard key={deg.id} className="hover:ring-1 hover:ring-[#1A73E8]/40">
                <AdminCardContent className="space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm sm:text-base font-bold text-[#202124] dark:text-[#E8EAED]">
                          {deg.titleAr}
                        </h3>
                        <span className="text-xs font-medium text-[#5F6368] dark:text-[#9AA0A6]">
                          <bdi dir="ltr">{deg.titleEs}</bdi>
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {deg.isRegulated ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#FEF7E0] dark:bg-[#3F2E12] text-[#B06000] dark:text-[#FDD663]">
                            <ShieldAlert className="w-3 h-3" /> تخصص منظم ({deg.regulatedProfession})
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#E6F4EA] dark:bg-[#1E8E3E]/20 text-[#137333] dark:text-[#81C995]">
                            <ShieldCheck className="w-3 h-3" /> تخصص غير منظم
                          </span>
                        )}
                        <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-[#F1F3F4] dark:bg-[#303134] text-[#3C4043] dark:text-[#BDC1C6]">
                          <bdi dir="ltr">{deg.level}</bdi>
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <AdminButton
                        variant="outline"
                        size="sm"
                        icon={Copy}
                        onClick={() => copyDegreeSummary(deg)}
                      >
                        نسخ للعميل
                      </AdminButton>
                      <AdminButton
                        variant="primary"
                        size="sm"
                        onClick={() => setSelectedItem({ type: "degree", data: deg })}
                      >
                        التفاصيل والمواعيد
                      </AdminButton>
                    </div>
                  </div>

                  {/* Quick Key Info Strip */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 pt-1 text-xs">
                    <div className="p-2.5 rounded-xl bg-[#F8F9FA] dark:bg-[#202124]">
                      <div className="text-[11px] font-semibold text-[#5F6368] dark:text-[#9AA0A6] flex items-center gap-1 mb-1">
                        <Languages className="w-3.5 h-3.5 text-[#1A73E8] dark:text-[#8AB4F8]" /> مستوى اللغة
                      </div>
                      <div className="text-[#202124] dark:text-[#E8EAED] leading-relaxed">
                        {deg.languageReq}
                      </div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-[#F8F9FA] dark:bg-[#202124]">
                      <div className="text-[11px] font-semibold text-[#5F6368] dark:text-[#9AA0A6] flex items-center gap-1 mb-1">
                        <Sparkles className="w-3.5 h-3.5 text-[#1E8E3E] dark:text-[#81C995]" /> المسار الرئيسي
                      </div>
                      <div className="text-[#202124] dark:text-[#E8EAED] leading-relaxed">
                        {deg.tracks[isPublic ? 0 : Math.min(1, deg.tracks.length - 1)]}
                      </div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-[#F8F9FA] dark:bg-[#202124]">
                      <div className="text-[11px] font-semibold text-[#5F6368] dark:text-[#9AA0A6] flex items-center gap-1 mb-1">
                        <FileText className="w-3.5 h-3.5 text-[#F29900]" /> الأوراق الأساسية
                      </div>
                      <div className="text-[#202124] dark:text-[#E8EAED] leading-relaxed">
                        {deg.requiredDocs.length} مستندات إلزامية (انقر التفاصيل للقائمة الكاملة)
                      </div>
                    </div>
                  </div>

                  {/* Matching Universities Chips */}
                  <div className="pt-1">
                    <div className="text-[11px] font-semibold text-[#5F6368] dark:text-[#9AA0A6] mb-1.5">
                      الجامعات {isPublic ? "الحكومية" : "الخاصة"} التي توفر هذا التخصص ({deg.matchedUnis.length}):
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {deg.matchedUnis.map((u) => (
                        <button
                          key={u.id}
                          type="button"
                          onClick={() =>
                            setSelectedItem({ type: "degree", data: deg, focusedUni: u })
                          }
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-medium bg-[#F1F3F4] dark:bg-[#303134] hover:bg-[#E8F0FE] dark:hover:bg-[#1A73E8]/25 text-[#202124] dark:text-[#E8EAED] hover:text-[#1967D2] dark:hover:text-[#8AB4F8] transition-colors cursor-pointer"
                        >
                          <span className="font-bold"><bdi dir="ltr">{u.acronym}</bdi></span>
                          <span className="opacity-80">· {u.city.split("/")[0].trim()}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </AdminCardContent>
              </AdminCard>
            ))
          )}
        </div>
      ) : (
        /* Results View 2: Browse All 50 Public / 42 Private Universities */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filteredUniversities.map((u) => {
            const cal = isPublic ? REGIONAL_ADMISSION_CALENDARS_2026[u.regionId] : null;
            return (
              <AdminCard
                key={u.id}
                className="cursor-pointer hover:ring-1 hover:ring-[#1A73E8]/40"
                onClick={() => setSelectedItem({ type: "university", data: u })}
              >
                <AdminCardContent className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded-md bg-[#E8F0FE] dark:bg-[#1A73E8]/20 text-[#1967D2] dark:text-[#8AB4F8] text-xs font-bold">
                          <bdi dir="ltr">{u.acronym}</bdi>
                        </span>
                        <h3 className="text-sm font-bold text-[#202124] dark:text-[#E8EAED]">
                          {u.nameAr}
                        </h3>
                      </div>
                      <div className="text-xs text-[#5F6368] dark:text-[#9AA0A6] mt-0.5">
                        <bdi dir="ltr">{u.nameEs}</bdi>
                      </div>
                    </div>
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#F1F3F4] dark:bg-[#303134] text-[#5F6368] dark:text-[#9AA0A6] shrink-0">
                      {u.regionEs}
                    </span>
                  </div>

                  <div className="text-xs text-[#3C4043] dark:text-[#BDC1C6] flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#5F6368] shrink-0" />
                    <span>{u.city}</span>
                    {!isPublic && u.modality && (
                      <span className="px-2 py-0.5 rounded-full bg-[#F1F3F4] dark:bg-[#303134] text-[10px]">
                        {u.modality}
                      </span>
                    )}
                  </div>

                  <div className="p-2.5 rounded-xl bg-[#F8F9FA] dark:bg-[#202124] text-[11px] space-y-1">
                    <div className="flex items-start gap-1.5">
                      <Languages className="w-3.5 h-3.5 text-[#1A73E8] shrink-0 mt-0.5" />
                      <span>{u.languagePolicy}</span>
                    </div>
                    {cal ? (
                      <div className="flex items-start gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-[#1E8E3E] shrink-0 mt-0.5" />
                        <span>التقديم 2026: {cal.ordinaria}</span>
                      </div>
                    ) : (
                      <div className="flex items-start gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-[#1E8E3E] shrink-0 mt-0.5" />
                        <span>{u.admissionCycle} · الرسوم: {u.tuitionRange}</span>
                      </div>
                    )}
                  </div>
                </AdminCardContent>
              </AdminCard>
            );
          })}
        </div>
      )}

      {/* Detail Consultation Drawer / Modal */}
      {selectedItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-6 bg-black/60 backdrop-blur-xs"
          onClick={() => setSelectedItem(null)}
        >
          <div
            className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#282A2C] border border-[#DADCE0] dark:border-[#3C4043] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {selectedItem.type === "degree" ? (
              <DegreeDetailSheet
                deg={selectedItem.data}
                focusedUni={selectedItem.focusedUni}
                isPublic={isPublic}
                onClose={() => setSelectedItem(null)}
                onCopy={() => copyDegreeSummary(selectedItem.data, selectedItem.focusedUni)}
                onSwitchUni={(u) =>
                  setSelectedItem({ ...selectedItem, focusedUni: u })
                }
              />
            ) : (
              <UniversityDetailSheet
                uni={selectedItem.data}
                isPublic={isPublic}
                onClose={() => setSelectedItem(null)}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function DegreeDetailSheet({ deg, focusedUni, isPublic, onClose, onCopy, onSwitchUni }) {
  const activeUni = focusedUni || deg.matchedUnis[0];
  const cal = activeUni && isPublic ? REGIONAL_ADMISSION_CALENDARS_2026[activeUni.regionId] : null;

  return (
    <div className="p-4 sm:p-6 space-y-5">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 border-b border-[#DADCE0] dark:border-[#3C4043] pb-4">
        <div className="space-y-1">
          <div className="text-xs font-semibold text-[#1A73E8] dark:text-[#8AB4F8]">
            {isPublic ? "مسار الجامعات الحكومية" : "مسار الجامعات الخاصة"} · {deg.branch}
          </div>
          <h2 className="text-lg font-bold text-[#202124] dark:text-[#E8EAED]">
            {deg.titleAr}
          </h2>
          <div className="text-xs text-[#5F6368] dark:text-[#9AA0A6]">
            <bdi dir="ltr">{deg.titleEs}</bdi> · <bdi dir="ltr">{deg.level}</bdi>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-2 rounded-full hover:bg-[#F1F3F4] dark:hover:bg-[#303134]"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Block 1: Regulated Status Alert */}
      <div
        className={`p-3.5 rounded-xl text-xs space-y-1 ${
          deg.isRegulated
            ? "bg-[#FEF7E0] dark:bg-[#3F2E12]/60 text-[#B06000] dark:text-[#FDD663]"
            : "bg-[#E6F4EA] dark:bg-[#1E8E3E]/20 text-[#137333] dark:text-[#81C995]"
        }`}
      >
        <div className="font-bold flex items-center gap-1.5">
          {deg.isRegulated ? <ShieldAlert className="w-4 h-4" /> : <ShieldCheck className="w-4 h-4" />}
          <span>{deg.isRegulated ? `تخصص منظم: ${deg.regulatedProfession}` : "تخصص غير منظم حكومياً"}</span>
        </div>
        <p className="leading-relaxed opacity-95">{deg.anecaNote}</p>
        {deg.requiresMasterHabilitante && deg.masterName && (
          <p className="font-semibold pt-1">
            الماجستير المؤهِّل المطلوب لاحقاً: <bdi dir="ltr">{deg.masterName}</bdi>
          </p>
        )}
      </div>

      {/* Block 2: Selected University & Calendar */}
      {activeUni && (
        <div className="p-4 rounded-xl bg-[#F8F9FA] dark:bg-[#202124] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-xs text-[#5F6368] dark:text-[#9AA0A6]">تفاصيل الجامعة المختارة:</div>
              <div className="text-sm font-bold text-[#202124] dark:text-[#E8EAED]">
                {activeUni.nameAr} (<bdi dir="ltr">{activeUni.acronym}</bdi>) — {activeUni.city}
              </div>
            </div>
            <a
              href={activeUni.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#1A73E8] dark:text-[#8AB4F8] hover:underline"
            >
              <span>الموقع الرسمي</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          {cal ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              <div className="p-2.5 rounded-lg bg-white dark:bg-[#282A2C]">
                <div className="text-[#5F6368] dark:text-[#9AA0A6] text-[11px]">Preinscripción 2026 ({cal.nameAr})</div>
                <div className="font-semibold mt-0.5">{cal.ordinaria}</div>
                <div className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6] mt-0.5">الاستثنائية: {cal.extraordinaria}</div>
              </div>
              <div className="p-2.5 rounded-lg bg-white dark:bg-[#282A2C]">
                <div className="text-[#5F6368] dark:text-[#9AA0A6] text-[11px]">الرسوم الحكومية التقديرية 2026</div>
                <div className="font-semibold mt-0.5">{cal.gradoTuitionNote}</div>
                <div className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6] mt-0.5">{cal.masterTuition2026}</div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              <div className="p-2.5 rounded-lg bg-white dark:bg-[#282A2C]">
                <div className="text-[#5F6368] dark:text-[#9AA0A6] text-[11px]">دورة القبول والشروط</div>
                <div className="font-semibold mt-0.5">{activeUni.admissionCycle}</div>
                <div className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6] mt-0.5">{activeUni.admissionReq}</div>
              </div>
              <div className="p-2.5 rounded-lg bg-white dark:bg-[#282A2C]">
                <div className="text-[#5F6368] dark:text-[#9AA0A6] text-[11px]">الرسوم واللغة</div>
                <div className="font-semibold mt-0.5">{activeUni.tuitionRange}</div>
                <div className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6] mt-0.5">{activeUni.languagePolicy}</div>
              </div>
            </div>
          )}

          {/* Quick switcher across other universities offering this degree */}
          {deg.matchedUnis.length > 1 && (
            <div>
              <div className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6] mb-1.5">
                بدّل الجامعة لمعاينة تقويم إقليمها ({deg.matchedUnis.length}):
              </div>
              <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
                {deg.matchedUnis.map((u) => (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => onSwitchUni(u)}
                    className={`px-2 py-1 rounded-md text-[11px] font-medium cursor-pointer ${
                      u.id === activeUni.id
                        ? "bg-[#1A73E8] text-white"
                        : "bg-white dark:bg-[#282A2C] text-[#3C4043] dark:text-[#BDC1C6]"
                    }`}
                  >
                    <bdi dir="ltr">{u.acronym}</bdi>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Block 3: Tracks & Language */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        <div className="p-3.5 rounded-xl bg-[#F8F9FA] dark:bg-[#202124] space-y-1.5">
          <div className="font-bold text-[#202124] dark:text-[#E8EAED]">المسارات المتاحة (Tracks)</div>
          <ul className="space-y-1.5 text-[#3C4043] dark:text-[#BDC1C6]">
            {deg.tracks.map((tr) => (
              <li key={tr} className="flex items-start gap-1.5">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#1A73E8] shrink-0" />
                <span>{tr}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="p-3.5 rounded-xl bg-[#F8F9FA] dark:bg-[#202124] space-y-1.5">
          <div className="font-bold text-[#202124] dark:text-[#E8EAED]">الأوراق المطلوبة</div>
          <ul className="space-y-1.5 text-[#3C4043] dark:text-[#BDC1C6]">
            {deg.requiredDocs.map((doc) => (
              <li key={doc} className="flex items-start gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#1E8E3E] shrink-0 mt-0.5" />
                <span>{doc}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Action Footer */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#DADCE0] dark:border-[#3C4043]">
        <div className="flex flex-wrap items-center gap-2">
          <AdminButton variant="primary" size="sm" icon={Copy} onClick={onCopy}>
            نسخ ملخص واتساب للعميل
          </AdminButton>
          <AdminButton
            variant="outline"
            size="sm"
            icon={FileDown}
            onClick={() =>
              exportConsultationPdf({
                title: `${deg.titleEs} (${deg.titleAr})`,
                subtitle: activeUni ? `${activeUni.nameEs} — ${activeUni.city}` : isPublic ? "Public Universities Spain" : "Private Universities Spain",
                sections: [
                  { heading: "Status & Language", lines: [deg.isRegulated ? `Regulated: ${deg.regulatedProfession}` : "Non-regulated profession", `Language: ${deg.languageReq}`] },
                  { heading: "Admission Tracks", lines: deg.tracks },
                  { heading: "Required Documents", lines: deg.requiredDocs },
                  ...(cal ? [{ heading: `2026 Calendar (${cal.nameEs})`, lines: [`Ordinary: ${cal.ordinaria}`, `Extraordinary: ${cal.extraordinaria}`, cal.gradoTuitionNote] }] : []),
                ],
              })
            }
          >
            تصدير PDF
          </AdminButton>
        </div>

        <a
          href="https://www.educacion.gob.es/ruct/home"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 text-xs text-[#5F6368] dark:text-[#9AA0A6] hover:text-[#1A73E8]"
        >
          <span>تحقق في سجل RUCT الرسمي</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  );
}

function UniversityDetailSheet({ uni, isPublic, onClose }) {
  const cal = isPublic ? REGIONAL_ADMISSION_CALENDARS_2026[uni.regionId] : null;
  const offeredDegrees = DEGREE_PROGRAMS_CATALOG.filter((d) =>
    (isPublic ? d.publicUniversityIds : d.privateUniversityIds).includes(uni.id)
  );

  return (
    <div className="p-4 sm:p-6 space-y-4">
      <div className="flex items-start justify-between gap-3 border-b border-[#DADCE0] dark:border-[#3C4043] pb-3">
        <div>
          <div className="text-xs font-semibold text-[#1A73E8] dark:text-[#8AB4F8]">
            {isPublic ? "جامعة حكومية" : "جامعة خاصة"} · {uni.regionEs}
          </div>
          <h2 className="text-lg font-bold text-[#202124] dark:text-[#E8EAED]">
            {uni.nameAr} (<bdi dir="ltr">{uni.acronym}</bdi>)
          </h2>
          <div className="text-xs text-[#5F6368] dark:text-[#9AA0A6]">
            <bdi dir="ltr">{uni.nameEs}</bdi> — {uni.city}
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-2 rounded-full hover:bg-[#F1F3F4] dark:hover:bg-[#303134]"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        <div className="p-3.5 rounded-xl bg-[#F8F9FA] dark:bg-[#202124] space-y-1">
          <div className="font-bold">سياسة اللغة</div>
          <p>{uni.languagePolicy}</p>
        </div>
        <div className="p-3.5 rounded-xl bg-[#F8F9FA] dark:bg-[#202124] space-y-1">
          <div className="font-bold">{cal ? `مواعيد ${cal.portalName}` : "القبول والرسوم 2026"}</div>
          {cal ? (
            <>
              <p>العادية: {cal.ordinaria}</p>
              <p>الاستثنائية: {cal.extraordinaria}</p>
              <p className="text-[#5F6368] dark:text-[#9AA0A6]">{cal.gradoTuitionNote}</p>
            </>
          ) : (
            <>
              <p>{uni.admissionCycle}</p>
              <p>{uni.admissionReq}</p>
              <p className="font-semibold text-[#1A73E8] dark:text-[#8AB4F8]">{uni.tuitionRange}</p>
            </>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <div className="text-xs font-bold">التخصصات الرئيسية الموثقة بهذه الجامعة ({offeredDegrees.length}):</div>
        <div className="flex flex-wrap gap-1.5">
          {offeredDegrees.map((d) => (
            <span
              key={d.id}
              className="px-2.5 py-1 rounded-lg bg-[#F1F3F4] dark:bg-[#303134] text-xs"
            >
              {d.titleAr} {d.isRegulated ? "• منظم" : ""}
            </span>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#DADCE0] dark:border-[#3C4043]">
        <a href={uni.url} target="_blank" rel="noreferrer">
          <AdminButton variant="primary" size="sm" icon={ExternalLink}>
            فتح بوابة الجامعة الرسمية
          </AdminButton>
        </a>
        {cal && (
          <a href={cal.portalUrl} target="_blank" rel="noreferrer">
            <AdminButton variant="outline" size="sm" icon={ExternalLink}>
              بوابة التسجيل الإقليمية (<bdi dir="ltr">{cal.portalName}</bdi>)
            </AdminButton>
          </a>
        )}
      </div>
    </div>
  );
}
