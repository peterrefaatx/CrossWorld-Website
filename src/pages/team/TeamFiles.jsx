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
import {
  AdminPageHeader,
  AdminCard,
  AdminCardHeader,
  AdminCardContent,
  AdminCardSubStrip,
  AdminButton,
  AdminBadge,
  AdminInput,
  AdminSelect,
  AdminTextarea,
  AdminModal,
  AdminEmptyState,
} from "@/components/admin";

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

  // New Client Form State
  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    email: "",
    program: POPULAR_PROGRAMS[0],
    notes: "",
  });

  // Filter clients
  const filteredClients = useMemo(() => {
    return clients.filter((c) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        c.fullName.toLowerCase().includes(q) ||
        c.phone.includes(q) ||
        (c.email && c.email.toLowerCase().includes(q)) ||
        c.program.toLowerCase().includes(q);

      const matchesProgram = programFilter === "all" || c.program.includes(programFilter);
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
    <div className="space-y-4 font-gsc" dir="ltr">
      {/* Page Header (Admin Style) */}
      <AdminPageHeader
        title={`Opened Files (${clients.length})`}
        breadcrumbs={[
          { label: "Team Workspace", path: "/team" },
          { label: "Clients Directory" },
        ]}
        actions={
          <AdminButton
            variant="primary"
            size="sm"
            icon={Plus}
            onClick={() => setIsAddOpen(true)}
          >
            Add Client
          </AdminButton>
        }
      />

      {/* Search and Filters Bar */}
      <div className="space-y-2.5">
        <div className="relative">
          <AdminInput
            placeholder="Search client name, phone, email, program..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            icon={Search}
            rightElement={
              searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="text-[#5F6368] hover:text-[#202124] dark:hover:text-[#E8EAED]"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              ) : null
            }
          />
        </div>

        {/* Quick Filter Pills (Google Workspace Filter Style) */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 text-xs">
          <button
            type="button"
            onClick={() => setProgramFilter("all")}
            className={`px-3 py-1 rounded-full whitespace-nowrap transition-colors cursor-pointer font-medium text-xs ${
              programFilter === "all"
                ? "bg-[#D3E3FD] text-[#041E49] dark:bg-[#004A77] dark:text-[#C2E7FF] font-semibold"
                : "bg-white dark:bg-[#282A2C] border border-[#DADCE0] dark:border-[#3C4043] text-[#5F6368] dark:text-[#9AA0A6] hover:bg-[#F8FAFD] dark:hover:bg-[#303134]"
            }`}
          >
            All Files ({clients.length})
          </button>
          {["Digital Nomad", "Arraigo", "Non-Lucrative", "Student"].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setProgramFilter(cat)}
              className={`px-3 py-1 rounded-full whitespace-nowrap transition-colors cursor-pointer font-medium text-xs ${
                programFilter === cat
                  ? "bg-[#D3E3FD] text-[#041E49] dark:bg-[#004A77] dark:text-[#C2E7FF] font-semibold"
                  : "bg-white dark:bg-[#282A2C] border border-[#DADCE0] dark:border-[#3C4043] text-[#5F6368] dark:text-[#9AA0A6] hover:bg-[#F8FAFD] dark:hover:bg-[#303134]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Client Cards List */}
      <div className="space-y-3">
        {filteredClients.length === 0 ? (
          <AdminCard>
            <AdminEmptyState
              icon={Users}
              title="No Client Files Found"
              description={
                searchQuery
                  ? "No client matches your search filter."
                  : "Tap 'Add Client' to register a new client in the shared office directory."
              }
              action={
                <AdminButton
                  variant="primary"
                  size="sm"
                  icon={Plus}
                  onClick={() => setIsAddOpen(true)}
                >
                  Add Client
                </AdminButton>
              }
            />
          </AdminCard>
        ) : (
          filteredClients.map((client) => {
            const cleanPhone = client.phone.replace(/[^0-9]/g, "");

            return (
              <AdminCard key={client.id} className="border border-[#DADCE0] dark:border-[#3C4043]">
                {/* Card Header: Client Name, Program, Delete */}
                <AdminCardHeader
                  className="bg-white dark:bg-[#282A2C]"
                  action={
                    <AdminButton
                      variant="ghost"
                      size="icon-xs"
                      onClick={() => {
                        if (confirm(`Delete client record for "${client.fullName}"?`)) {
                          store.deleteClient(client.id);
                        }
                      }}
                      title="Delete Client Record"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-[#5F6368] hover:text-[#D93025]" />
                    </AdminButton>
                  }
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-full bg-[#E8F0FE] dark:bg-[#004A77] text-[#1A73E8] dark:text-[#C2E7FF] flex items-center justify-center font-bold text-xs shrink-0">
                      {client.fullName.slice(0, 1).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold tracking-tight text-[#202124] dark:text-[#E8EAED] truncate">
                        {client.fullName}
                      </h3>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="text-[11px] font-medium text-[#1A73E8] dark:text-[#8AB4F8] flex items-center gap-1">
                          <Briefcase className="w-3 h-3 shrink-0" />
                          <span className="truncate">{client.program}</span>
                        </span>
                      </div>
                    </div>
                  </div>
                </AdminCardHeader>

                {/* Card Content: Contact Information */}
                <AdminCardContent className="space-y-2 py-3 bg-white dark:bg-[#282A2C]">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    {/* Phone */}
                    <div className="flex items-center justify-between p-2 rounded-lg bg-[#F8FAFD] dark:bg-[#202124] border border-[#F0F4F9] dark:border-[#3C4043]">
                      <span className="text-[#5F6368] dark:text-[#9AA0A6]">Phone:</span>
                      <div className="flex items-center gap-1.5 font-mono text-[#202124] dark:text-[#E8EAED]">
                        <span>{client.phone}</span>
                        <button
                          type="button"
                          onClick={() => copyToClipboard(client.phone, `ph_${client.id}`)}
                          className="text-[#5F6368] hover:text-[#1A73E8] p-0.5"
                          title="Copy phone"
                        >
                          {copiedId === `ph_${client.id}` ? (
                            <Check className="w-3 h-3 text-[#1E8E3E]" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Email */}
                    {client.email && (
                      <div className="flex items-center justify-between p-2 rounded-lg bg-[#F8FAFD] dark:bg-[#202124] border border-[#F0F4F9] dark:border-[#3C4043]">
                        <span className="text-[#5F6368] dark:text-[#9AA0A6]">Email:</span>
                        <div className="flex items-center gap-1.5 font-mono text-[#202124] dark:text-[#E8EAED] truncate max-w-[170px]">
                          <span className="truncate">{client.email}</span>
                          <button
                            type="button"
                            onClick={() => copyToClipboard(client.email, `em_${client.id}`)}
                            className="text-[#5F6368] hover:text-[#1A73E8] p-0.5 shrink-0"
                            title="Copy email"
                          >
                            {copiedId === `em_${client.id}` ? (
                              <Check className="w-3 h-3 text-[#1E8E3E]" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Notes */}
                  {client.notes && (
                    <p className="text-xs text-[#5F6368] dark:text-[#9AA0A6] italic px-1 pt-1 leading-relaxed">
                      "{client.notes}"
                    </p>
                  )}
                </AdminCardContent>

                {/* SubStrip: Shared Status + 1-Tap Action Buttons */}
                <AdminCardSubStrip className="bg-[#F8FAFD] dark:bg-[#202124]">
                  <div className="flex items-center gap-1.5 text-xs text-[#5F6368] dark:text-[#9AA0A6]">
                    <Building2 className="w-3.5 h-3.5 text-[#1E8E3E]" />
                    <span>Shared Firm File</span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {/* WhatsApp 1-Tap */}
                    <a
                      href={`https://wa.me/${cleanPhone}?text=${encodeURIComponent(
                        `Hola ${client.fullName}, te contactamos desde CrossWorld Abogados respecto a tu trámite de ${client.program}.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-[#E6F4EA] dark:bg-[#0F5132]/30 text-[#137333] dark:text-[#81C995] hover:bg-[#CEEAD6] transition-colors shadow-none"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>WhatsApp</span>
                    </a>

                    {/* Phone Call */}
                    <a
                      href={`tel:${client.phone}`}
                      className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-[#F1F3F4] dark:bg-[#303134] text-[#202124] dark:text-[#E8EAED] hover:bg-[#E8EAED] transition-colors"
                      title="Call Client"
                    >
                      <Phone className="w-3.5 h-3.5" />
                    </a>

                    {/* Email */}
                    {client.email && (
                      <a
                        href={`mailto:${client.email}?subject=${encodeURIComponent(
                          `CrossWorld - Trámite de ${client.program}`
                        )}`}
                        className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-[#F1F3F4] dark:bg-[#303134] text-[#202124] dark:text-[#E8EAED] hover:bg-[#E8EAED] transition-colors"
                        title="Email Client"
                      >
                        <Mail className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </AdminCardSubStrip>
              </AdminCard>
            );
          })
        )}
      </div>

      {/* Add Client Modal (AdminModal) */}
      <AdminModal
        open={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        title="Add Client (Open File)"
        description="Register a client contact in the firm's shared directory"
      >
        <form onSubmit={handleCreateClient} className="space-y-3">
          <AdminInput
            label="Client Full Name"
            required
            placeholder="e.g. Mina Kamal Aziz"
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <AdminInput
              label="Phone Number (WhatsApp)"
              required
              type="tel"
              placeholder="+346XXXXXXXX"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />

            <AdminInput
              label="Email Address"
              type="email"
              placeholder="client@email.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>

          <AdminSelect
            label="Program Applying For"
            value={form.program}
            onChange={(e) => setForm({ ...form, program: e.target.value })}
          >
            {POPULAR_PROGRAMS.map((prog) => (
              <option key={prog} value={prog}>
                {prog}
              </option>
            ))}
          </AdminSelect>

          <AdminTextarea
            label="Notes / Case Details"
            rows={2}
            placeholder="Nationality, employment contract, consulate location..."
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
          />

          <div className="pt-2 flex justify-end gap-2">
            <AdminButton variant="secondary" onClick={() => setIsAddOpen(false)}>
              Cancel
            </AdminButton>
            <AdminButton variant="primary" type="submit">
              Save Client File
            </AdminButton>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
