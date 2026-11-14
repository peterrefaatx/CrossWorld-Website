import React, { useState, useMemo } from "react";
import {
  Search,
  Filter,
  Phone,
  MessageCircle,
  FileText,
  Clock,
  CheckCircle2,
  AlertTriangle,
  FolderOpen,
  ChevronRight,
  Plus,
  Send,
  X,
  Building2,
  Calendar,
  ExternalLink,
  Copy,
  Check,
} from "lucide-react";
import { useTeamData } from "./teamStore";

const STAGES = [
  { id: "collecting_docs", label: "Collecting Docs", labelAr: "تجهيز الأوراق", color: "bg-slate-700 text-slate-200" },
  { id: "legal_review", label: "Legal Review", labelAr: "مراجعة قانونية", color: "bg-blue-500/20 text-blue-400 border border-blue-500/30" },
  { id: "submitted", label: "Submitted / En Trámite", labelAr: "تم التقديم", color: "bg-amber-500/20 text-amber-400 border border-amber-500/30" },
  { id: "requerimiento", label: "Requerimiento", labelAr: "طلب استيفاء", color: "bg-red-500/20 text-red-400 border border-red-500/30" },
  { id: "favorable", label: "Concedido / Favorable", labelAr: "موافقة نهائية", color: "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30" },
];

export default function TeamFiles() {
  const { files, teamMembers, currentUser, store } = useTeamData();
  const [searchQuery, setSearchQuery] = useState("");
  const [stageFilter, setStageFilter] = useState("all");
  const [selectedFile, setSelectedFile] = useState(null);
  const [newNoteText, setNewNoteText] = useState("");
  const [copiedId, setCopiedId] = useState(null);

  // Filter files
  const filteredFiles = useMemo(() => {
    return files.filter((f) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        f.client.fullName.toLowerCase().includes(q) ||
        f.client.phone.includes(q) ||
        f.client.passportOrNie.toLowerCase().includes(q) ||
        (f.procedure.expedienteNumber && f.procedure.expedienteNumber.toLowerCase().includes(q)) ||
        f.procedure.typeName.toLowerCase().includes(q);

      const matchesStage = stageFilter === "all" || f.stage === stageFilter;
      return matchesSearch && matchesStage;
    });
  }, [files, searchQuery, stageFilter]);

  const copyToClipboard = (text, id) => {
    navigator.clipboard?.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const handleAddNote = (e) => {
    e.preventDefault();
    if (!newNoteText.trim() || !selectedFile) return;

    store.addNote(selectedFile.id, newNoteText.trim(), currentUser.name);
    setNewNoteText("");

    // Refresh selected file view
    const updated = store.getFiles().find((f) => f.id === selectedFile.id);
    if (updated) setSelectedFile(updated);
  };

  const handleStageChange = (newStage) => {
    if (!selectedFile) return;
    store.updateFile(selectedFile.id, { stage: newStage });

    const updated = store.getFiles().find((f) => f.id === selectedFile.id);
    if (updated) setSelectedFile(updated);
  };

  const getStageBadge = (stageId) => {
    const s = STAGES.find((item) => item.id === stageId) || STAGES[0];
    return (
      <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full inline-flex items-center gap-1 ${s.color}`}>
        {stageId === "requerimiento" && <AlertTriangle className="w-3 h-3 text-red-400" />}
        {stageId === "favorable" && <CheckCircle2 className="w-3 h-3 text-emerald-400" />}
        {s.label}
      </span>
    );
  };

  const getLawyerName = (lawyerId) => {
    const lawyer = teamMembers.find((m) => m.id === lawyerId);
    return lawyer ? lawyer.name : "Unassigned";
  };

  return (
    <div className="space-y-4">
      {/* Title & Quick Stats */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
            <span>Opened Files</span>
            <span className="text-sm font-semibold text-slate-400">({files.length})</span>
          </h1>
          <p className="text-xs text-slate-400">Active immigration & residency expedientes</p>
        </div>
      </div>

      {/* Search Input */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          placeholder="Search client, phone, NIE, expediente..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-900/80 border border-white/10 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-[#F15F22] transition-colors"
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Stage Filter Chips (Horizontal Scrollable) */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 text-xs">
        <button
          onClick={() => setStageFilter("all")}
          className={`px-3 py-1.5 rounded-full font-medium whitespace-nowrap transition-all cursor-pointer ${
            stageFilter === "all"
              ? "bg-[#F15F22] text-white shadow-md shadow-[#F15F22]/20"
              : "bg-slate-800/80 text-slate-400 hover:text-white border border-white/5"
          }`}
        >
          All ({files.length})
        </button>
        {STAGES.map((s) => {
          const count = files.filter((f) => f.stage === s.id).length;
          return (
            <button
              key={s.id}
              onClick={() => setStageFilter(s.id)}
              className={`px-3 py-1.5 rounded-full font-medium whitespace-nowrap transition-all cursor-pointer flex items-center gap-1 ${
                stageFilter === s.id
                  ? "bg-[#F15F22] text-white shadow-md shadow-[#F15F22]/20"
                  : "bg-slate-800/80 text-slate-400 hover:text-white border border-white/5"
              }`}
            >
              <span>{s.label}</span>
              {count > 0 && <span className="opacity-75 text-[10px]">({count})</span>}
            </button>
          );
        })}
      </div>

      {/* Files List */}
      <div className="space-y-3">
        {filteredFiles.length === 0 ? (
          <div className="text-center py-12 px-4 rounded-3xl bg-slate-900/50 border border-white/5">
            <FolderOpen className="w-10 h-10 text-slate-500 mx-auto mb-2" />
            <p className="text-sm font-medium text-slate-300">No client files found</p>
            <p className="text-xs text-slate-500 mt-1">
              Try adjusting your search query or stage filter
            </p>
          </div>
        ) : (
          filteredFiles.map((file) => (
            <div
              key={file.id}
              onClick={() => setSelectedFile(file)}
              className="p-4 rounded-2xl bg-gradient-to-br from-slate-900/90 to-[#0e1724]/90 border border-white/10 hover:border-white/20 active:scale-[0.99] transition-all cursor-pointer shadow-lg shadow-black/20"
            >
              {/* Card Header */}
              <div className="flex items-start justify-between gap-2 mb-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white text-base truncate">
                      {file.client.fullName}
                    </span>
                    <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
                      {file.client.nationality}
                    </span>
                  </div>
                  <p className="text-xs text-[#F15F22] font-semibold truncate mt-0.5">
                    {file.procedure.typeName}
                  </p>
                </div>

                <div className="shrink-0">{getStageBadge(file.stage)}</div>
              </div>

              {/* Expediente Meta */}
              <div className="grid grid-cols-2 gap-2 text-xs text-slate-400 py-2 border-y border-white/5 my-2.5">
                <div className="flex items-center gap-1.5 truncate">
                  <Building2 className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                  <span className="truncate">{file.procedure.authorityName}</span>
                </div>
                <div className="flex items-center gap-1.5 justify-end">
                  <span className="text-[11px] font-mono text-slate-300">
                    {file.procedure.expedienteNumber || "En trámite"}
                  </span>
                </div>
              </div>

              {/* Card Footer Actions */}
              <div className="flex items-center justify-between pt-1">
                <div className="flex items-center gap-2 text-[11px] text-slate-400">
                  <span>👤 {getLawyerName(file.assignedLawyerId)}</span>
                  <span>•</span>
                  <span className="inline-flex items-center gap-1">
                    <FileText className="w-3 h-3 text-slate-500" />
                    {file.documents?.length || 0} docs
                  </span>
                </div>

                {/* 1-Tap Quick Action Buttons */}
                <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                  <a
                    href={`https://wa.me/${file.client.phone.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
                      `Hola ${file.client.fullName}, te contactamos desde CrossWorld Abogados respecto a tu expediente ${file.procedure.expedienteNumber || ""}.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 rounded-xl bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25 active:scale-95 transition-all"
                    title="WhatsApp Client"
                  >
                    <MessageCircle className="w-4 h-4" />
                  </a>

                  <a
                    href={`tel:${file.client.phone}`}
                    className="p-2 rounded-xl bg-blue-500/15 text-blue-400 hover:bg-blue-500/25 active:scale-95 transition-all"
                    title="Call Client"
                  >
                    <Phone className="w-4 h-4" />
                  </a>

                  <button
                    onClick={() => setSelectedFile(file)}
                    className="p-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white active:scale-95 transition-all"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Client File Detail Drawer / Sheet */}
      {selectedFile && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="w-full max-w-xl bg-[#0c1522] border-t border-white/15 rounded-t-3xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
            {/* Sheet Header */}
            <div className="px-5 py-4 border-b border-white/10 flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-semibold text-[#F15F22]">
                    {selectedFile.id}
                  </span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
                    {selectedFile.client.nationality}
                  </span>
                </div>
                <h2 className="text-lg font-bold text-white mt-0.5">
                  {selectedFile.client.fullName}
                </h2>
                <p className="text-xs text-slate-400">{selectedFile.procedure.typeName}</p>
              </div>

              <button
                onClick={() => setSelectedFile(null)}
                className="w-8 h-8 rounded-full bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Sheet Content Scrollable */}
            <div className="p-5 overflow-y-auto space-y-5 flex-1">
              {/* Quick Communication Actions */}
              <div className="grid grid-cols-2 gap-3">
                <a
                  href={`https://wa.me/${selectedFile.client.phone.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
                    `مرحباً أستاذ ${selectedFile.client.fullName}، معك فريق كروس وورلد للمحاماة بخصوص ملف الإقامة الخاص بك في إسبانيا (${selectedFile.procedure.expedienteNumber || ""}).`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-md active:scale-95 transition-all"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>WhatsApp Chat</span>
                </a>

                <a
                  href={`tel:${selectedFile.client.phone}`}
                  className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold border border-white/10 active:scale-95 transition-all"
                >
                  <Phone className="w-4 h-4" />
                  <span>Call {selectedFile.client.phone}</span>
                </a>
              </div>

              {/* Status Pipeline Step Switcher */}
              <div className="p-4 rounded-2xl bg-slate-900/80 border border-white/10 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Procedure Status
                  </span>
                  {getStageBadge(selectedFile.stage)}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {STAGES.map((s) => (
                    <button
                      key={s.id}
                      onClick={() => handleStageChange(s.id)}
                      className={`py-2 px-2.5 rounded-xl text-left text-xs font-medium transition-all cursor-pointer ${
                        selectedFile.stage === s.id
                          ? "bg-[#F15F22] text-white shadow-md shadow-[#F15F22]/20 font-bold"
                          : "bg-slate-800/60 text-slate-300 hover:bg-slate-800 border border-white/5"
                      }`}
                    >
                      <div className="truncate">{s.label}</div>
                      <div className="text-[10px] opacity-75 truncate">{s.labelAr}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Expediente Details */}
              <div className="p-4 rounded-2xl bg-slate-900/80 border border-white/10 space-y-2.5 text-xs">
                <h3 className="font-bold text-white mb-2">Legal Identifiers</h3>
                <div className="flex items-center justify-between py-1 border-b border-white/5">
                  <span className="text-slate-400">Passport / NIE:</span>
                  <span className="font-mono text-white">{selectedFile.client.passportOrNie}</span>
                </div>
                <div className="flex items-center justify-between py-1 border-b border-white/5">
                  <span className="text-slate-400">Authority:</span>
                  <span className="text-white">{selectedFile.procedure.authorityName}</span>
                </div>
                <div className="flex items-center justify-between py-1 border-b border-white/5">
                  <span className="text-slate-400">Expediente Nº:</span>
                  <div className="flex items-center gap-1.5 font-mono text-white">
                    <span>{selectedFile.procedure.expedienteNumber || "En trámite"}</span>
                    {selectedFile.procedure.expedienteNumber && (
                      <button
                        onClick={() =>
                          copyToClipboard(selectedFile.procedure.expedienteNumber, "exp")
                        }
                        className="text-slate-400 hover:text-white"
                      >
                        {copiedId === "exp" ? (
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    )}
                  </div>
                </div>
                <div className="flex items-center justify-between py-1">
                  <span className="text-slate-400">Assigned Lawyer:</span>
                  <span className="text-[#F15F22] font-semibold">
                    {getLawyerName(selectedFile.assignedLawyerId)}
                  </span>
                </div>
              </div>

              {/* Documents Vault */}
              <div className="p-4 rounded-2xl bg-slate-900/80 border border-white/10 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-white text-xs uppercase tracking-wider flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-[#F15F22]" />
                    <span>Documents Vault ({selectedFile.documents?.length || 0})</span>
                  </h3>
                </div>

                <div className="space-y-2">
                  {selectedFile.documents?.map((doc) => (
                    <div
                      key={doc.id}
                      className="flex items-center justify-between p-2.5 rounded-xl bg-slate-800/60 border border-white/5 text-xs"
                    >
                      <div className="min-w-0 flex-1 pr-2">
                        <div className="text-white font-medium truncate">{doc.title}</div>
                        <div className="text-[10px] text-slate-400">
                          {doc.size || "PDF"} • {doc.date}
                        </div>
                      </div>
                      <button
                        onClick={() => alert(`Opening preview for ${doc.title}`)}
                        className="p-1.5 rounded-lg bg-slate-700 text-slate-200 hover:text-white cursor-pointer"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Internal Notes & History */}
              <div className="p-4 rounded-2xl bg-slate-900/80 border border-white/10 space-y-3">
                <h3 className="font-bold text-white text-xs uppercase tracking-wider flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-[#F15F22]" />
                  <span>Case Timeline & Notes ({selectedFile.notes?.length || 0})</span>
                </h3>

                <form onSubmit={handleAddNote} className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Add an internal note or update..."
                    value={newNoteText}
                    onChange={(e) => setNewNoteText(e.target.value)}
                    className="flex-1 px-3 py-2 rounded-xl bg-slate-950 border border-white/15 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-[#F15F22]"
                  />
                  <button
                    type="submit"
                    className="px-3 py-2 rounded-xl bg-[#F15F22] hover:bg-[#d94f18] text-white text-xs font-semibold shrink-0 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>

                <div className="space-y-2.5 pt-1">
                  {selectedFile.notes?.map((n) => (
                    <div
                      key={n.id}
                      className="p-3 rounded-xl bg-slate-800/40 border border-white/5 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between text-[10px] text-slate-400">
                        <span className="font-semibold text-slate-300">{n.author}</span>
                        <span>{n.date}</span>
                      </div>
                      <p className="text-slate-200 leading-relaxed">{n.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

