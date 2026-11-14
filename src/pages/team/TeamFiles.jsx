import React, { useState, useMemo } from "react";
import {
  Search,
  Phone,
  MessageCircle,
  Mail,
  Plus,
  Pencil,
  Trash2,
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

  // Manage Programs Modal State
  const [manageProgramsOpen, setManageProgramsOpen] = useState(false);
  const [newProgramInput, setNewProgramInput] = useState("");
  const [programError, setProgramError] = useState("");
  const [editingProgName, setEditingProgName] = useState(null);
  const [editingProgValue, setEditingProgValue] = useState("");
  const [deleteProgConfirmOpen, setDeleteProgConfirmOpen] = useState(false);
  const [progToDelete, setProgToDelete] = useState(null);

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
    return clients.filter((c) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        c.fullName.toLowerCase().includes(q) ||
        c.phone.includes(q) ||
        (c.email && c.email.toLowerCase().includes(q)) ||
        c.program.toLowerCase().includes(q);

      const matchesProgram =
        programFilter === "all" || c.program.includes(programFilter);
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

  // Program Management Handlers
  const handleAddProgramDirect = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    setProgramError("");
    const res = store.addProgram(newProgramInput);
    if (!res.success) {
      setProgramError(res.error || "Failed to add program.");
      return;
    }
    setNewProgramInput("");
  };

  const handleStartEditProg = (prog) => {
    setEditingProgName(prog);
    setEditingProgValue(prog);
    setProgramError("");
  };

  const handleSaveEditProg = (oldProg) => {
    setProgramError("");
    const res = store.updateProgram(oldProg, editingProgValue);
    if (!res.success) {
      setProgramError(res.error || "Failed to rename program.");
      return;
    }
    setEditingProgName(null);
    setEditingProgValue("");
  };

  const handlePromptDeleteProg = (prog) => {
    setProgToDelete(prog);
    setDeleteProgConfirmOpen(true);
  };

  const handleConfirmDeleteProg = () => {
    if (!progToDelete) return;
    store.deleteProgram(progToDelete);
    setDeleteProgConfirmOpen(false);
    setProgToDelete(null);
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

      {/* Search and Filters Bar (Search Input + Program Filter Dropdown Menu + Manage Programs Button) */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
        <div className="relative flex-1">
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

        {/* Program Filter Dropdown Next to Search */}
        <div className="w-full sm:w-60 shrink-0">
          <AdminSelect
            value={programFilter}
            onChange={(e) => setProgramFilter(e.target.value)}
            aria-label="Filter by program"
          >
            <option value="all">All Programs ({clients.length})</option>
            {programsList.map((prog) => {
              const count = clients.filter((c) =>
                (c.program || "").includes(prog)
              ).length;
              return (
                <option key={prog} value={prog}>
                  {prog}
                  {count > 0 ? ` (${count})` : ""}
                </option>
              );
            })}
          </AdminSelect>
        </div>

        {/* Manage Programs Button */}
        <div className="shrink-0">
          <AdminButton
            variant="outline"
            size="sm"
            icon={Briefcase}
            onClick={() => setManageProgramsOpen(true)}
            title="Add, edit, or remove program names"
            className="w-full sm:w-auto"
          >
            Programs
          </AdminButton>
        </div>
      </div>

      {/* ================= LIST VIEW CONTAINER ================= */}
      <AdminCard className="border border-[#DADCE0] dark:border-[#3C4043] overflow-hidden">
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
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-[#E8F0FE] text-[#1A73E8] dark:bg-[#004A77] dark:text-[#C2E7FF] truncate max-w-full">
                          <Briefcase className="w-3 h-3 shrink-0" />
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
                      <div className="col-span-2 flex items-center justify-end gap-1 shrink-0">
                        {/* WhatsApp (Icon only) */}
                        <a
                          href={`https://wa.me/${cleanPhone}?text=${encodeURIComponent(
                            `Hola ${client.fullName}, te contactamos desde CrossWorld Abogados respecto a tu trámite de ${client.program}.`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-7 h-7 rounded-full flex items-center justify-center bg-[#E6F4EA] dark:bg-[#0F5132]/30 text-[#137333] dark:text-[#81C995] hover:bg-[#CEEAD6] transition-colors"
                          title="Open WhatsApp chat"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                        </a>

                        {/* Call */}
                        <a
                          href={`tel:${client.phone}`}
                          className="w-7 h-7 rounded-full flex items-center justify-center bg-[#F1F3F4] dark:bg-[#303134] text-[#202124] dark:text-[#E8EAED] hover:bg-[#E8EAED] dark:hover:bg-[#3C4043] transition-colors"
                          title="Call phone"
                        >
                          <Phone className="w-3.5 h-3.5" />
                        </a>

                        {/* Email */}
                        {client.email && (
                          <a
                            href={`mailto:${client.email}?subject=${encodeURIComponent(
                              `CrossWorld - Trámite de ${client.program}`
                            )}`}
                            className="w-7 h-7 rounded-full flex items-center justify-center bg-[#F1F3F4] dark:bg-[#303134] text-[#202124] dark:text-[#E8EAED] hover:bg-[#E8EAED] dark:hover:bg-[#3C4043] transition-colors"
                            title="Send email"
                          >
                            <Mail className="w-3.5 h-3.5" />
                          </a>
                        )}

                        {/* Edit */}
                        <AdminButton
                          variant="ghost"
                          size="icon-xs"
                          onClick={() => handleOpenEdit(client)}
                          title="Edit client file"
                        >
                          <Pencil className="w-3.5 h-3.5 text-[#5F6368] hover:text-[#1A73E8]" />
                        </AdminButton>

                        {/* Delete */}
                        <AdminButton
                          variant="ghost"
                          size="icon-xs"
                          onClick={() => handlePromptDelete(client)}
                          title="Delete client file"
                        >
                          <Trash2 className="w-3.5 h-3.5 text-[#5F6368] hover:text-[#D93025]" />
                        </AdminButton>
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
                        <div className="flex items-center gap-1 shrink-0">
                          {/* WhatsApp (Icon only) */}
                          <a
                            href={`https://wa.me/${cleanPhone}?text=${encodeURIComponent(
                              `Hola ${client.fullName}, te contactamos desde CrossWorld Abogados respecto a tu trámite de ${client.program}.`
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-7 h-7 rounded-full flex items-center justify-center bg-[#E6F4EA] dark:bg-[#0F5132]/30 text-[#137333] dark:text-[#81C995] hover:bg-[#CEEAD6] transition-colors"
                            title="Open WhatsApp chat"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                          </a>

                          <a
                            href={`tel:${client.phone}`}
                            className="w-7 h-7 rounded-full flex items-center justify-center bg-[#F1F3F4] dark:bg-[#303134] text-[#202124] dark:text-[#E8EAED]"
                            title="Call client"
                          >
                            <Phone className="w-3.5 h-3.5" />
                          </a>

                          <button
                            type="button"
                            onClick={() => handleOpenEdit(client)}
                            className="w-7 h-7 rounded-full flex items-center justify-center text-[#5F6368] hover:text-[#1A73E8]"
                            title="Edit file"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => handlePromptDelete(client)}
                            className="w-7 h-7 rounded-full flex items-center justify-center text-[#5F6368] hover:text-[#D93025]"
                            title="Delete file"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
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

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-medium text-[#202124] dark:text-[#E8EAED]">
                Applied Immigration Program <span className="text-[#D93025] ml-0.5">*</span>
              </label>
              <button
                type="button"
                onClick={() => setManageProgramsOpen(true)}
                className="text-[11px] font-medium text-[#1A73E8] dark:text-[#8AB4F8] hover:underline cursor-pointer"
              >
                + Manage Programs
              </button>
            </div>
            <AdminSelect
              value={form.program}
              onChange={(e) => setForm({ ...form, program: e.target.value })}
              required
            >
              {formProgramOptions.map((prog) => (
                <option key={prog} value={prog}>
                  {prog}
                </option>
              ))}
            </AdminSelect>
          </div>

          <AdminTextarea
            label="Internal Notes (Shared with Office)"
            placeholder="e.g. Preparing criminal record translation, submitted on Mercurio platform..."
            rows={2}
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
          />
        </form>
      </AdminModal>

      {/* Manage Programs Modal (AdminModal) */}
      <AdminModal
        open={manageProgramsOpen}
        onClose={() => {
          setManageProgramsOpen(false);
          setEditingProgName(null);
          setProgramError("");
        }}
        title={`Manage Immigration Programs (${programsList.length})`}
        description="Add, edit, or remove program names used across all client files."
        size="md"
        footer={
          <div className="flex justify-end w-full">
            <AdminButton
              variant="secondary"
              size="sm"
              onClick={() => {
                setManageProgramsOpen(false);
                setEditingProgName(null);
                setProgramError("");
              }}
            >
              Done
            </AdminButton>
          </div>
        }
      >
        <div className="space-y-4 py-1">
          {/* Add Program Form */}
          <form onSubmit={handleAddProgramDirect} className="flex gap-2">
            <div className="flex-1">
              <AdminInput
                placeholder="New program name (e.g. Non-Lucrative Visa)..."
                value={newProgramInput}
                onChange={(e) => setNewProgramInput(e.target.value)}
              />
            </div>
            <AdminButton
              variant="primary"
              size="sm"
              icon={Plus}
              type="submit"
              disabled={!newProgramInput.trim()}
            >
              Add
            </AdminButton>
          </form>

          {/* Program Error notification */}
          {programError && (
            <div className="p-2.5 rounded-lg bg-[#FCE8E6] dark:bg-[#3C1E1E] text-[#D93025] dark:text-[#F28B82] text-xs">
              {programError}
            </div>
          )}

          {/* Programs List */}
          <div className="border border-[#DADCE0] dark:border-[#3C4043] rounded-lg divide-y divide-[#F0F4F9] dark:divide-[#3C4043] max-h-80 overflow-y-auto">
            {programsList.map((prog) => {
              const count = clients.filter(
                (c) => (c.program || "").toLowerCase() === prog.toLowerCase()
              ).length;
              const isEditing = editingProgName === prog;

              return (
                <div
                  key={prog}
                  className="flex items-center justify-between p-2.5 hover:bg-[#F8FAFD] dark:hover:bg-[#303134] gap-2 transition-colors"
                >
                  {isEditing ? (
                    <div className="flex items-center gap-1.5 flex-1 min-w-0">
                      <input
                        type="text"
                        value={editingProgValue}
                        onChange={(e) => setEditingProgValue(e.target.value)}
                        className="flex-1 px-2.5 py-1 text-xs border border-[#1A73E8] rounded bg-white dark:bg-[#202124] text-[#202124] dark:text-[#E8EAED] outline-none"
                        autoFocus
                      />
                      <button
                        type="button"
                        onClick={() => handleSaveEditProg(prog)}
                        className="px-2.5 py-1 text-xs bg-[#1A73E8] text-white rounded font-medium hover:bg-[#155724] cursor-pointer"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingProgName(null)}
                        className="px-2 py-1 text-xs border border-[#DADCE0] dark:border-[#5F6368] rounded text-[#5F6368] hover:bg-[#F1F3F4] dark:hover:bg-[#3C4043] cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center gap-2 min-w-0 flex-1">
                        <Briefcase className="w-3.5 h-3.5 text-[#1A73E8] shrink-0" />
                        <span className="text-xs font-medium text-[#202124] dark:text-[#E8EAED] truncate">
                          {prog}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <AdminBadge status={count > 0 ? "active" : "read"} size="xs">
                          {count}
                        </AdminBadge>

                        <button
                          type="button"
                          onClick={() => handleStartEditProg(prog)}
                          className="w-6 h-6 rounded flex items-center justify-center text-[#5F6368] hover:text-[#1A73E8] hover:bg-[#F1F3F4] dark:hover:bg-[#3C4043] cursor-pointer"
                          title="Rename program"
                        >
                          <Pencil className="w-3 h-3" />
                        </button>

                        <button
                          type="button"
                          onClick={() => handlePromptDeleteProg(prog)}
                          className="w-6 h-6 rounded flex items-center justify-center text-[#5F6368] hover:text-[#D93025] hover:bg-[#FCE8E6] dark:hover:bg-[#3C1E1E] cursor-pointer"
                          title="Delete program"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </AdminModal>

      {/* Delete Program Confirmation Modal in Files */}
      <AdminConfirmModal
        open={deleteProgConfirmOpen}
        onClose={() => {
          setDeleteProgConfirmOpen(false);
          setProgToDelete(null);
        }}
        onConfirm={handleConfirmDeleteProg}
        title={`Delete "${progToDelete}"?`}
        description={`Are you sure you want to remove "${progToDelete}" from programs? It will no longer appear in filter menus or when opening new files.`}
        confirmLabel="Delete Program"
        cancelLabel="Keep Program"
        variant="danger"
      />
    </div>
  );
}
