import React, { useState, useMemo } from "react";
import {
  Search,
  Phone,
  MessageCircle,
  Mail,
  Plus,
  Trash2,
  X,
  Briefcase,
  Users,
  Copy,
  Check,
  Building2,
} from "lucide-react";
import { useTeamData } from "./teamStore";

const POPULAR_PROGRAMS = [
  "Digital Nomad Visa (3 Years)",
  "Arraigo Sociolaboral",
  "Arraigo Socioformativo",
  "Non-Lucrative Residency",
  "Student Stay (FP / Master)",
  "Pareja de Hecho",
  "Schengen Visa",
  "Golden Visa (Investor)",
  "Other Legal Service",
];

export default function TeamFiles() {
  const { clients, store } = useTeamData();
  const [searchQuery, setSearchQuery] = useState("");
  const [programFilter, setProgramFilter] = useState("all");
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [copiedId, setCopiedId] = useState(null);

  // New Client Form State (NO USER ASSIGNMENT - All files are shared)
  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    email: "",
    program: POPULAR_PROGRAMS[0],
    notes: "",
  });

  // All team members have shared access to all opened client files
  const filteredClients = useMemo(() => {
    return clients.filter((c) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        c.fullName.toLowerCase().includes(q) ||
        c.phone.includes(q) ||
        (c.email && c.email.toLowerCase().includes(q)) ||
        c.program.toLowerCase().includes(q);

      const matchesProgram = programFilter === "all" || c.program === programFilter;
      return matchesSearch && matchesProgram;
    });
  }, [clients, searchQuery, programFilter]);

  const copyToClipboard = (text, id) => {
    navigator.clipboard?.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const handleCreateClient = (e) => {
    e.preventDefault();
    if (!form.fullName.trim()) return;

    store.addClient({
      fullName: form.fullName.trim(),
      phone: form.phone.trim() || "+34600000000",
      email: form.email.trim(),
      program: form.program,
      notes: form.notes.trim(),
      status: "Active",
    });

    setForm({
      fullName: "",
      phone: "",
      email: "",
      program: POPULAR_PROGRAMS[0],
      notes: "",
    });
    setIsAddOpen(false);
  };

  return (
    <div className="space-y-4">
      {/* Title & Stats */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
            <span>Opened Files (Clients)</span>
            <span className="text-sm font-semibold text-slate-400">({clients.length})</span>
          </h1>
          <p className="text-xs text-slate-400">
            Shared CrossWorld client directory • Contact info & programs
          </p>
        </div>

        <button
          onClick={() => setIsAddOpen(true)}
          className="px-3.5 py-2 rounded-xl bg-[#F15F22] hover:bg-[#d94f18] text-white text-xs font-semibold flex items-center gap-1.5 shadow-md active:scale-95 transition-all cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add Client</span>
        </button>
      </div>

      {/* Search Input */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          placeholder="Search client name, phone, email, program..."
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

      {/* Quick Program Filter Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 text-xs">
        <button
          onClick={() => setProgramFilter("all")}
          className={`px-3 py-1 rounded-full whitespace-nowrap transition-all cursor-pointer font-medium ${
            programFilter === "all"
              ? "bg-white text-slate-900 shadow-sm font-bold"
              : "bg-slate-800/80 text-slate-400 hover:text-white border border-white/5"
          }`}
        >
          All ({clients.length})
        </button>
        {["Digital Nomad Visa", "Arraigo", "Non-Lucrative", "Student Stay"].map((label) => (
          <button
            key={label}
            onClick={() => setProgramFilter(label)}
            className={`px-2.5 py-1 rounded-full whitespace-nowrap transition-all cursor-pointer ${
              programFilter === label
                ? "bg-[#F15F22] text-white font-semibold"
                : "bg-slate-800/80 text-slate-400 hover:text-white border border-white/5"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Clients List */}
      <div className="space-y-3">
        {filteredClients.length === 0 ? (
          <div className="text-center py-12 px-4 rounded-3xl bg-slate-900/50 border border-white/5">
            <Users className="w-10 h-10 text-slate-500 mx-auto mb-2" />
            <p className="text-sm font-medium text-slate-300">No clients found</p>
            <p className="text-xs text-slate-500 mt-1">
              Tap "+ Add Client" to add a new file to the shared directory.
            </p>
          </div>
        ) : (
          filteredClients.map((client) => {
            const cleanPhone = client.phone.replace(/[^0-9]/g, "");

            return (
              <div
                key={client.id}
                className="p-4 rounded-2xl bg-gradient-to-br from-slate-900/90 to-[#0e1724]/90 border border-white/10 shadow-lg shadow-black/20 space-y-3"
              >
                {/* Client Name & Program */}
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <h3 className="text-base font-bold text-white truncate">{client.fullName}</h3>
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[#F15F22]/15 text-[#F15F22] font-semibold text-xs mt-1 border border-[#F15F22]/25">
                      <Briefcase className="w-3 h-3 shrink-0" />
                      <span className="truncate">{client.program}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      if (confirm(`Delete client file for "${client.fullName}"?`)) {
                        store.deleteClient(client.id);
                      }
                    }}
                    className="text-slate-500 hover:text-red-400 p-1.5 rounded-lg transition-colors cursor-pointer"
                    title="Delete Client File"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Contact Information (Phone & Email) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs py-2 px-3 rounded-xl bg-slate-950/60 border border-white/5">
                  {/* Phone */}
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Phone:</span>
                    <div className="flex items-center gap-1.5 font-mono text-white">
                      <span>{client.phone}</span>
                      <button
                        onClick={() => copyToClipboard(client.phone, `ph_${client.id}`)}
                        className="text-slate-400 hover:text-white"
                        title="Copy phone"
                      >
                        {copiedId === `ph_${client.id}` ? (
                          <Check className="w-3 h-3 text-emerald-400" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Email */}
                  {client.email && (
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Email:</span>
                      <div className="flex items-center gap-1.5 font-mono text-white truncate max-w-[160px]">
                        <span className="truncate">{client.email}</span>
                        <button
                          onClick={() => copyToClipboard(client.email, `em_${client.id}`)}
                          className="text-slate-400 hover:text-white shrink-0"
                          title="Copy email"
                        >
                          {copiedId === `em_${client.id}` ? (
                            <Check className="w-3 h-3 text-emerald-400" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Notes (if any) */}
                {client.notes && (
                  <p className="text-xs text-slate-300 italic px-1 leading-relaxed">
                    "{client.notes}"
                  </p>
                )}

                {/* Shared status & Direct 1-Tap Action Bar */}
                <div className="pt-2 border-t border-white/5 flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                    <Building2 className="w-3 h-3 text-emerald-400" />
                    <span>Shared Firm File</span>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* WhatsApp 1-Tap */}
                    <a
                      href={`https://wa.me/${cleanPhone}?text=${encodeURIComponent(
                        `Hola ${client.fullName}, te contactamos desde CrossWorld Abogados respecto a tu trámite de ${client.program}.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-md active:scale-95 transition-all"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>WhatsApp</span>
                    </a>

                    {/* Phone Call 1-Tap */}
                    <a
                      href={`tel:${client.phone}`}
                      className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-white/10 active:scale-95 transition-all"
                      title="Call Client"
                    >
                      <Phone className="w-3.5 h-3.5" />
                    </a>

                    {/* Email 1-Tap */}
                    {client.email && (
                      <a
                        href={`mailto:${client.email}?subject=${encodeURIComponent(
                          `CrossWorld - Trámite de ${client.program}`
                        )}`}
                        className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-white/10 active:scale-95 transition-all"
                        title="Email Client"
                      >
                        <Mail className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Add Client Modal (Opened File) */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full sm:max-w-lg bg-[#0c1522] border-t sm:border border-white/15 rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-white">Add Client (Open File)</h2>
                <p className="text-xs text-slate-400">Save client contact info & target program</p>
              </div>
              <button
                onClick={() => setIsAddOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateClient} className="p-5 overflow-y-auto space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Client Full Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Mina Kamal Aziz"
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-white/15 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-[#F15F22]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Phone Number (WhatsApp) *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="+346XXXXXXXX"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-white/15 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-[#F15F22]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    placeholder="client@email.com"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-white/15 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-[#F15F22]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Program Applying For *
                </label>
                <select
                  value={form.program}
                  onChange={(e) => setForm({ ...form, program: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-white/15 text-white text-sm focus:outline-none focus:border-[#F15F22]"
                >
                  {POPULAR_PROGRAMS.map((prog) => (
                    <option key={prog} value={prog}>
                      {prog}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Client Notes / Details
                </label>
                <textarea
                  rows={2}
                  placeholder="Notes about background, contract, or nationality..."
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-white/15 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-[#F15F22]"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-[#F15F22] hover:bg-[#d94f18] text-white font-semibold text-sm shadow-lg shadow-[#F15F22]/25 active:scale-[0.98] transition-all cursor-pointer"
                >
                  Save Client File
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
