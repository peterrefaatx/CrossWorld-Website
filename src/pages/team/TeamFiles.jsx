import React, { useState, useMemo, useEffect } from "react";
import {
  Search,
  Phone,
  MessageCircle,
  Mail,
  Plus,
  Pencil,
  Trash2,
  ChevronDown,
  X,
  Briefcase,
  Users,
  Copy,
  Check,
  Building2,
  Calendar,
  ExternalLink,
} from "lucide-react";
import { useTeamData, INITIAL_PROGRAMS } from "./teamStore";
import {
  AdminPageHeader,
  AdminCard,
  AdminCardHeader,
  AdminCardContent,
  AdminButton,
  AdminBadge,
  AdminInput,
  AdminSelect,
  AdminDropdown,
  AdminActionMenu,
  AdminTextarea,
  AdminModal,
  AdminConfirmModal,
  AdminEmptyState,
} from "@/components/admin";

export default function TeamFiles() {
  const { clients, programs = [], store } = useTeamData();
  const programsList = programs && programs.length > 0 ? programs : INITIAL_PROGRAMS;

  const [searchQuery, setSearchQuery] = useState("");
  const [programFilter, setProgramFilter] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("add"); // "add" | "edit"
  const [editingClientId, setEditingClientId] = useState(null);
  const [copiedId, setCopiedId] = useState(null);

  // In-DOM Delete Confirmation Modal State
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [clientToDelete, setClientToDelete] = useState(null);

  // Client Form State (Add / Edit)
  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    email: "",
    program: programsList[0] || "Digital Nomad Visa (3 Years)",
    notes: "",
  });

  // Filter clients
  const filteredClients = useMemo(() => {
    return (clients || []).filter((c) => {
      if (!c) return false;
      const q = searchQuery.toLowerCase().trim();
      const fullName = (c.fullName || "").toLowerCase();
      const phone = c.phone || "";
      const email = (c.email || "").toLowerCase();
      const program = (c.program || "").toLowerCase();

      const matchesSearch =
        !q ||
        fullName.includes(q) ||
        phone.includes(q) ||
        email.includes(q) ||
        program.includes(q);

      const matchesProgram =
        programFilter === "all" || (c.program || "").includes(programFilter);
      return matchesSearch && matchesProgram;
    });
  }, [clients, searchQuery, programFilter]);

  // Options for Add/Edit Client form (ensures client's existing program is preserved & preselected)
  const formProgramOptions = useMemo(() => {
    const list = [...programsList];
    if (form.program && !list.includes(form.program)) {
      list.unshift(form.program);
    }
    return list;
  }, [programsList, form.program]);

  // Custom dropdown options for program filter toolbar
  const programFilterOptions = useMemo(() => [
    { value: "all", label: `All Programs (${(clients || []).length})`, icon: Briefcase },
    ...programsList.map((prog) => {
      const count = (clients || []).filter((c) =>
        (c?.program || "").includes(prog)
      ).length;
      return {
        value: prog,
        label: prog,
        count: count > 0 ? count : undefined,
        icon: Briefcase,
      };
    }),
  ], [programsList, clients]);

  // Custom dropdown options for Add/Edit Client modal
  const formProgramDropdownOptions = useMemo(() => {
    return formProgramOptions.map((prog) => ({
      value: prog,
      label: prog,
      icon: Briefcase,
    }));
  }, [formProgramOptions]);

  const copyToClipboard = (text, id) => {
    navigator.clipboard?.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const handleOpenAdd = () => {
    setModalMode("add");
    setEditingClientId(null);
    setForm({
      fullName: "",
      phone: "",
      email: "",
      program: programsList[0] || "Digital Nomad Visa (3 Years)",
      notes: "",
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (client) => {
    setModalMode("edit");
    setEditingClientId(client.id);
    setForm({
      fullName: client.fullName || "",
      phone: client.phone || "",
      email: client.email || "",
      program: client.program || programsList[0] || "Digital Nomad Visa (3 Years)",
      notes: client.notes || "",
    });
    setModalOpen(true);
  };

  const handleSaveClient = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!form.fullName.trim()) return;

    if (modalMode === "edit" && editingClientId) {
      store.updateClient(editingClientId, {
        fullName: form.fullName.trim(),
        phone: form.phone.trim() || "+34600000000",
        email: form.email.trim(),
        program: form.program,
        notes: form.notes.trim(),
      });
    } else {
      store.addClient({
        fullName: form.fullName.trim(),
        phone: form.phone.trim() || "+34600000000",
        email: form.email.trim(),
        program: form.program,
        notes: form.notes.trim(),
        status: "Active",
      });
      if (filterProgram !== "all") {
        setFilterProgram("all");
      }
      if (searchQuery) {
        setSearchQuery("");
      }
    }

    setForm({
      fullName: "",
      phone: "",
      email: "",
      program: programsList[0] || "Digital Nomad Visa (3 Years)",
      notes: "",
    });
    setModalOpen(false);
    setEditingClientId(null);
  };

  const handlePromptDelete = (client) => {
    setClientToDelete(client);
    setDeleteConfirmOpen(true);
  };

  const handleConfirmDelete = () => {
    if (!clientToDelete) return;
    store.deleteClient(clientToDelete.id);
    setDeleteConfirmOpen(false);
    setClientToDelete(null);
  };

  return (
    <div className="space-y-4 font-gsc" dir="ltr">
      {/* Page Header (Admin Style) */}
      <AdminPageHeader
        title={`Opened Files (${clients.length})`}
        actions={
          <AdminButton
            variant="primary"
            size="sm"
            icon={Plus}
            onClick={handleOpenAdd}
          >
            Add Client
          </AdminButton>
        }
      />

      {/* Search and Filters Bar (Same line on mobile & desktop) */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1 min-w-0">
          <AdminInput
            placeholder="Search clients..."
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

        {/* Custom Program Filter Dropdown Next to Search (Same line) */}
        <div className="w-[140px] sm:w-60 md:w-64 shrink-0">
          <AdminDropdown
            value={programFilter}
            onChange={setProgramFilter}
            options={programFilterOptions}
            className="w-full"
            align="right"
          />
        </div>
      </div>

      {/* ================= LIST VIEW CONTAINER ================= */}
      <AdminCard className="border border-[#DADCE0] dark:border-[#3C4043]">
        {filteredClients.length === 0 ? (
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
                onClick={handleOpenAdd}
              >
                Add Client
              </AdminButton>
            }
          />
        ) : (
          <div>
            {/* Desktop Table Column Header */}
            <div className="hidden md:grid md:grid-cols-12 gap-3 px-4 py-2.5 bg-[#F8FAFD] dark:bg-[#202124] border-b border-[#F0F4F9] dark:border-[#3C4043] text-[11px] font-semibold uppercase tracking-wider text-[#5F6368] dark:text-[#9AA0A6]">
              <div className="col-span-4">Client Name & Details</div>
              <div className="col-span-3">Program / Case Type</div>
              <div className="col-span-3">Contact (Phone & Email)</div>
              <div className="col-span-2 text-right">Quick Actions</div>
            </div>

            {/* List Rows */}
            <div className="divide-y divide-[#F0F4F9] dark:divide-[#3C4043]">
              {filteredClients.map((client) => {
                const cleanPhone = client.phone.replace(/[^0-9]/g, "");

                return (
                  <div
                    key={client.id}
                    className="hover:bg-[#F8FAFD] dark:hover:bg-[#303134] transition-colors"
                  >
                    {/* ── Desktop Row (>= md) ── */}
                    <div className="hidden md:grid md:grid-cols-12 gap-3 items-center px-4 py-3">
                      {/* Col 1: Avatar + Name + Notes */}
                      <div className="col-span-4 flex items-center gap-2.5 min-w-0">
                        <div className="w-8 h-8 rounded-full bg-[#E8F0FE] dark:bg-[#004A77] text-[#1A73E8] dark:text-[#C2E7FF] flex items-center justify-center font-bold text-xs shrink-0">
                          {client.fullName.slice(0, 1).toUpperCase()}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="font-semibold text-xs text-[#202124] dark:text-[#E8EAED] truncate">
                            {client.fullName}
                          </div>
                          {client.notes ? (
                            <div className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6] truncate italic mt-0.5">
                              "{client.notes}"
                            </div>
                          ) : (
                            <div className="text-[10px] text-[#80868B] dark:text-[#5F6368] mt-0.5">
                              Shared firm file
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Col 2: Program Tag */}
                      <div className="col-span-3 min-w-0">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#1A73E8] dark:text-[#8AB4F8] truncate max-w-full">
                          <Briefcase className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">{client.program}</span>
                        </span>
                      </div>

                      {/* Col 3: Phone & Email */}
                      <div className="col-span-3 space-y-0.5 min-w-0">
                        {/* Phone with copy */}
                        <div className="flex items-center gap-1.5 text-xs font-mono text-[#202124] dark:text-[#E8EAED]">
                          <span className="truncate">{client.phone}</span>
                          <button
                            type="button"
                            onClick={() =>
                              copyToClipboard(client.phone, `ph_${client.id}`)
                            }
                            className="text-[#5F6368] hover:text-[#1A73E8] p-0.5 shrink-0 cursor-pointer"
                            title="Copy phone"
                          >
                            {copiedId === `ph_${client.id}` ? (
                              <Check className="w-3 h-3 text-[#1E8E3E]" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </button>
                        </div>

                        {/* Email with copy */}
                        {client.email && (
                          <div className="flex items-center gap-1.5 text-[11px] font-mono text-[#5F6368] dark:text-[#9AA0A6] truncate">
                            <span className="truncate">{client.email}</span>
                            <button
                              type="button"
                              onClick={() =>
                                copyToClipboard(client.email, `em_${client.id}`)
                              }
                              className="text-[#5F6368] hover:text-[#1A73E8] p-0.5 shrink-0 cursor-pointer"
                              title="Copy email"
                            >
                              {copiedId === `em_${client.id}` ? (
                                <Check className="w-2.5 h-2.5 text-[#1E8E3E]" />
                              ) : (
                                <Copy className="w-2.5 h-2.5" />
                              )}
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Col 4: Quick Action Buttons */}
                      {/* Col 4: Quick Action Buttons */}
                      <div className="col-span-2 flex items-center justify-end gap-1.5 shrink-0">
                        {/* WhatsApp (Icon only) */}
                        <a
                          href={`https://wa.me/${cleanPhone}?text=${encodeURIComponent(
                            `Hola ${client.fullName}, te contactamos desde CrossWorld Abogados respecto a tu trámite de ${client.program}.`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-8 h-8 rounded-full flex items-center justify-center bg-[#E6F4EA] dark:bg-[#0F5132]/30 text-[#137333] dark:text-[#81C995] hover:bg-[#CEEAD6] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#137333]"
                          title={`WhatsApp ${client.fullName}`}
                          aria-label={`Open WhatsApp chat with ${client.fullName}`}
                        >
                          <MessageCircle className="w-4 h-4" />
                        </a>

                        {/* Call */}
                        <a
                          href={`tel:${client.phone}`}
                          className="w-8 h-8 rounded-full flex items-center justify-center bg-[#F1F3F4] dark:bg-[#303134] text-[#202124] dark:text-[#E8EAED] hover:bg-[#E8EAED] dark:hover:bg-[#3C4043] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8]"
                          title={`Call ${client.fullName}`}
                          aria-label={`Call ${client.fullName} at ${client.phone}`}
                        >
                          <Phone className="w-4 h-4" />
                        </a>

                        {/* Email */}
                        {client.email && (
                          <a
                            href={`mailto:${client.email}?subject=${encodeURIComponent(
                              `CrossWorld - Trámite de ${client.program}`
                            )}`}
                            className="w-8 h-8 rounded-full flex items-center justify-center bg-[#F1F3F4] dark:bg-[#303134] text-[#202124] dark:text-[#E8EAED] hover:bg-[#E8EAED] dark:hover:bg-[#3C4043] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8]"
                            title={`Email ${client.fullName}`}
                            aria-label={`Send email to ${client.fullName}`}
                          >
                            <Mail className="w-4 h-4" />
                          </a>
                        )}

                        {/* Arrow Options Dropdown with Edit and Delete */}
                        <AdminActionMenu
                          title={`File actions for ${client.fullName}`}
                          items={[
                            {
                              label: "Edit",
                              icon: Pencil,
                              onClick: () => handleOpenEdit(client),
                            },
                            {
                              label: "Delete",
                              icon: Trash2,
                              danger: true,
                              onClick: () => handlePromptDelete(client),
                            },
                          ]}
                        />
                      </div>
                    </div>

                    {/* ── Mobile Compact List Row (< md) ── */}
                    <div className="md:hidden p-3.5 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0 flex-1">
                          <div className="w-8 h-8 rounded-full bg-[#E8F0FE] dark:bg-[#004A77] text-[#1A73E8] dark:text-[#C2E7FF] flex items-center justify-center font-bold text-xs shrink-0">
                            {client.fullName.slice(0, 1).toUpperCase()}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="font-semibold text-xs text-[#202124] dark:text-[#E8EAED] truncate">
                              {client.fullName}
                            </div>
                            <div className="text-[11px] text-[#1A73E8] dark:text-[#8AB4F8] font-medium truncate mt-0.5">
                              {client.program}
                            </div>
                          </div>
                        </div>

                        {/* Quick WhatsApp & Call & Edit & Delete */}
                        <div className="flex items-center gap-1.5 shrink-0">
                          {/* WhatsApp (Icon only) */}
                          <a
                            href={`https://wa.me/${cleanPhone}?text=${encodeURIComponent(
                              `Hola ${client.fullName}, te contactamos desde CrossWorld Abogados respecto a tu trámite de ${client.program}.`
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-9 h-9 rounded-full flex items-center justify-center bg-[#E6F4EA] dark:bg-[#0F5132]/30 text-[#137333] dark:text-[#81C995] hover:bg-[#CEEAD6] transition-colors active:scale-95"
                            title={`WhatsApp ${client.fullName}`}
                            aria-label={`Open WhatsApp chat with ${client.fullName}`}
                          >
                            <MessageCircle className="w-4 h-4" />
                          </a>

                          <a
                            href={`tel:${client.phone}`}
                            className="w-9 h-9 rounded-full flex items-center justify-center bg-[#F1F3F4] dark:bg-[#303134] text-[#202124] dark:text-[#E8EAED] active:scale-95"
                            title={`Call ${client.fullName}`}
                            aria-label={`Call ${client.fullName} at ${client.phone}`}
                          >
                            <Phone className="w-4 h-4" />
                          </a>

                          {/* Options Arrow Dropdown with Edit and Delete */}
                          <AdminActionMenu
                            title={`File actions for ${client.fullName}`}
                            items={[
                              {
                                label: "Edit",
                                icon: Pencil,
                                onClick: () => handleOpenEdit(client),
                              },
                              {
                                label: "Delete",
                                icon: Trash2,
                                danger: true,
                                onClick: () => handlePromptDelete(client),
                              },
                            ]}
                          />
                        </div>
                      </div>

                      {/* Contact row for mobile */}
                      <div className="flex items-center gap-3 text-xs font-mono text-[#5F6368] dark:text-[#9AA0A6] pl-10">
                        <span>{client.phone}</span>
                        {client.email && (
                          <>
                            <span>•</span>
                            <span className="truncate">{client.email}</span>
                          </>
                        )}
                      </div>

                      {/* Notes snippet for mobile */}
                      {client.notes && (
                        <p className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6] italic pl-10">
                          "{client.notes}"
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </AdminCard>

      {/* Delete Confirmation Modal (In-DOM, never blocked by mobile browser) */}
      <AdminConfirmModal
        open={deleteConfirmOpen}
        onClose={() => {
          setDeleteConfirmOpen(false);
          setClientToDelete(null);
        }}
        onConfirm={handleConfirmDelete}
        title="Delete Client File"
        message={`Are you sure you want to delete the file for "${clientToDelete?.fullName}"? This will remove their record from the shared directory across all team members.`}
        confirmText="Delete File"
        cancelText="Cancel"
        variant="danger"
      />

      {/* Add / Edit Client Modal (AdminModal) */}
      <AdminModal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingClientId(null);
        }}
        title={modalMode === "edit" ? "Edit Client File" : "Register New Opened File (Client)"}
        size="md"
        footer={
          <div className="flex items-center justify-end gap-2 w-full">
            <AdminButton
              variant="secondary"
              size="sm"
              onClick={() => {
                setModalOpen(false);
                setEditingClientId(null);
              }}
            >
              Cancel
            </AdminButton>
            <AdminButton
              variant="primary"
              size="sm"
              onClick={handleSaveClient}
            >
              {modalMode === "edit" ? "Save Changes" : "Create File"}
            </AdminButton>
          </div>
        }
      >
        <form onSubmit={handleSaveClient} className="space-y-3.5 py-1">
          <AdminInput
            label="Client Full Name"
            required
            placeholder="e.g. Johnathan Smith"
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <AdminInput
              label="Phone Number (WhatsApp)"
              required
              placeholder="+34612345678"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />

            <AdminInput
              label="Email Address (Optional)"
              type="email"
              placeholder="client@example.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>

          <AdminDropdown
            label="Applied Immigration Program"
            required
            value={form.program}
            onChange={(val) => setForm({ ...form, program: val })}
            options={formProgramDropdownOptions}
            className="w-full"
          />

          <AdminTextarea
            label="Internal Notes (Shared with Office)"
            placeholder="e.g. Preparing criminal record translation, submitted on Mercurio platform..."
            rows={2}
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
          />
        </form>
      </AdminModal>
    </div>
  );
}
