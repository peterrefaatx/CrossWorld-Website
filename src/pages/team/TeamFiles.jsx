import React, { useState, useMemo, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import {
  Search,
  MessageCircle,
  Mail,
  Plus,
  Pencil,
  Trash2,
  ChevronDown,
  X,
  Users,
  Copy,
  Check,
  Building2,
  Calendar,
  ExternalLink,
  FileText,
  BadgeAlert,
  ShieldCheck,
  FolderOpen,
  Clock,
  AlertCircle,
  CheckCircle2,
  FileCheck,
  Archive,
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
  AdminFiltersPopover,
} from "@/components/admin";

export const STAGE_OPTIONS = [
  { value: "En trámite", label: "En trámite (Processing)", dot: "bg-blue-500" },
  { value: "Requerido", label: "Requerido (Subsanación Needed)", dot: "bg-amber-500" },
  { value: "Favorable", label: "Favorable (Approved / Concedido)", dot: "bg-emerald-500" },
  { value: "Toma de Huellas", label: "Toma de Huellas (TIE Scheduled)", dot: "bg-purple-500" },
  { value: "Archivado", label: "Archivado (Closed / Completed)", dot: "bg-zinc-400" },
];

export default function TeamFiles() {
  const { clients, programs = [], store } = useTeamData();
  const programsList = programs && programs.length > 0 ? programs : INITIAL_PROGRAMS;

  const [searchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(() => searchParams.get("q") || "");
  const [highlightedClientId, setHighlightedClientId] = useState(() => searchParams.get("clientId") || null);
  const [programFilter, setProgramFilter] = useState("all");
  const [stageFilter, setStageFilter] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);

  // Synchronize search query & deep-linked client selection from global search
  useEffect(() => {
    const qParam = searchParams.get("q");
    const cidParam = searchParams.get("clientId");
    if (qParam !== null) {
      setSearchQuery(qParam);
    }
    if (cidParam) {
      setHighlightedClientId(cidParam);
      setStageFilter("all");
      setProgramFilter("all");
      setSearchQuery("");
      const timer = setTimeout(() => {
        const el = document.querySelector(`[data-client-id="${CSS.escape(cidParam)}"]`);
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }, 120);
      return () => clearTimeout(timer);
    } else {
      setHighlightedClientId(null);
    }
  }, [searchParams]);
  const [modalMode, setModalMode] = useState("add"); // "add" | "edit"
  const [editingClientId, setEditingClientId] = useState(null);
  const [copiedId, setCopiedId] = useState(null);

  // In-DOM Delete Confirmation Modal State
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [clientToDelete, setClientToDelete] = useState(null);

  // Keyboard Shortcut: 'n' opens Add Client modal
  useEffect(() => {
    const handleKeyDown = (e) => {
      const isInput =
        e.target &&
        (e.target.matches?.("input, textarea, select") ||
          e.target.isContentEditable ||
          e.target.getAttribute?.("role") === "textbox");

      if (isInput) return;
      if (e.ctrlKey || e.altKey || e.metaKey) return;

      if (e.key === "n" || e.key === "N") {
        if (!modalOpen && !deleteConfirmOpen) {
          e.preventDefault();
          handleOpenAdd();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [modalOpen, deleteConfirmOpen]);

  // Stage counts for filter options
  const stageCounts = useMemo(() => {
    const counts = {
      all: (clients || []).length,
      "En trámite": 0,
      Requerido: 0,
      Favorable: 0,
      "Toma de Huellas": 0,
      Archivado: 0,
    };
    (clients || []).forEach((c) => {
      const s = c.stage || "En trámite";
      counts[s] = (counts[s] || 0) + 1;
    });
    return counts;
  }, [clients]);

  // Custom dropdown options for Stage filter
  const stageFilterOptions = useMemo(
    () => [
      {
        value: "all",
        label: `All Files (${(clients || []).length})`,
        icon: FolderOpen,
      },
      {
        value: "En trámite",
        label: `En trámite (${stageCounts["En trámite"] || 0})`,
        dot: "bg-blue-500",
        icon: Clock,
      },
      {
        value: "Requerido",
        label: `Requerido (${stageCounts["Requerido"] || 0})`,
        dot: "bg-amber-500",
        icon: AlertCircle,
      },
      {
        value: "Favorable",
        label: `Favorable (${stageCounts["Favorable"] || 0})`,
        dot: "bg-emerald-500",
        icon: CheckCircle2,
      },
      {
        value: "Toma de Huellas",
        label: `Huellas (${stageCounts["Toma de Huellas"] || 0})`,
        dot: "bg-purple-500",
        icon: FileCheck,
      },
      {
        value: "Archivado",
        label: `Archivado (${stageCounts["Archivado"] || 0})`,
        dot: "bg-zinc-400",
        icon: Archive,
      },
    ],
    [clients, stageCounts]
  );

  // Client Form State (Add / Edit) with Madrid legal immigration metadata
  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    email: "",
    program: programsList[0] || "Digital Nomad Visa (3 Years)",
    nieOrPassport: "",
    expedienteNumber: "",
    stage: "En trámite",
    notes: "",
  });

  // Filter clients (searches by name, phone, email, program, NIE/Passport, Expediente #, and Stage)
  const filteredClients = useMemo(() => {
    return (clients || []).filter((c) => {
      if (!c) return false;
      const q = searchQuery.toLowerCase().trim();
      const fullName = (c.fullName || "").toLowerCase();
      const phone = c.phone || "";
      const email = (c.email || "").toLowerCase();
      const program = (c.program || "").toLowerCase();
      const nie = (c.nieOrPassport || "").toLowerCase();
      const exp = (c.expedienteNumber || "").toLowerCase();
      const stage = (c.stage || "").toLowerCase();

      const matchesSearch =
        !q ||
        fullName.includes(q) ||
        phone.includes(q) ||
        email.includes(q) ||
        program.includes(q) ||
        nie.includes(q) ||
        exp.includes(q) ||
        stage.includes(q);

      const matchesProgram =
        programFilter === "all" || (c.program || "").includes(programFilter);

      const matchesStage =
        stageFilter === "all" || (c.stage || "En trámite") === stageFilter;

      return matchesSearch && matchesProgram && matchesStage;
    });
  }, [clients, searchQuery, programFilter, stageFilter]);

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
    { value: "all", label: `All Programs (${(clients || []).length})` },
    ...programsList.map((prog) => {
      const count = (clients || []).filter((c) =>
        (c?.program || "").includes(prog)
      ).length;
      return {
        value: prog,
        label: prog,
        count: count > 0 ? count : undefined,
      };
    }),
  ], [programsList, clients]);

  // Custom dropdown options for Add/Edit Client modal
  const formProgramDropdownOptions = useMemo(() => {
    return formProgramOptions.map((prog) => ({
      value: prog,
      label: prog,
    }));
  }, [formProgramOptions]);

  const copyToClipboard = (text, id, label = "Item") => {
    navigator.clipboard?.writeText(text);
    setCopiedId(id);
    toast.success(`${label} copied to clipboard`);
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
      nieOrPassport: "",
      expedienteNumber: "",
      stage: "En trámite",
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
      nieOrPassport: client.nieOrPassport || "",
      expedienteNumber: client.expedienteNumber || "",
      stage: client.stage || "En trámite",
      notes: client.notes || "",
    });
    setModalOpen(true);
  };

  const handleSaveClient = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!form.fullName.trim()) {
      toast.error("Client full name is required");
      return;
    }

    if (modalMode === "edit" && editingClientId) {
      store.updateClient(editingClientId, {
        fullName: form.fullName.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        program: form.program,
        nieOrPassport: form.nieOrPassport.trim(),
        expedienteNumber: form.expedienteNumber.trim(),
        stage: form.stage,
        notes: form.notes.trim(),
      });
      toast.success(`Updated client file for "${form.fullName.trim()}"`);
    } else {
      store.addClient({
        fullName: form.fullName.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        program: form.program,
        nieOrPassport: form.nieOrPassport.trim(),
        expedienteNumber: form.expedienteNumber.trim(),
        stage: form.stage,
        notes: form.notes.trim(),
        status: "Active",
      });
      toast.success(`Registered client file for "${form.fullName.trim()}"`);
      if (programFilter !== "all") {
        setProgramFilter("all");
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
      nieOrPassport: "",
      expedienteNumber: "",
      stage: "En trámite",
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
      {/* Page Actions */}
      <AdminPageHeader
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

      {/* ── Filter & Search Toolbar (Single Row with Unified Filter Icon) ── */}
      <div className="flex items-center gap-2.5 font-gsc w-full">
        {/* Search Input */}
        <div className="relative flex-1 min-w-0">
          <AdminInput
            icon={Search}
            data-shortcut="search"
            placeholder="Search files... (/)"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            rightElement={
              searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="text-[#5F6368] hover:text-[#202124] dark:hover:text-[#E8F0F8] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              ) : null
            }
          />
        </div>

        {/* Unified Filter Icon Dropdown Popover */}
        <AdminFiltersPopover
          filters={[
            {
              id: "stage",
              label: "Extranjería Stage",
              value: stageFilter,
              onChange: setStageFilter,
              options: stageFilterOptions,
              defaultValue: "all",
            },
            {
              id: "program",
              label: "Program Applying For",
              value: programFilter,
              onChange: setProgramFilter,
              options: programFilterOptions,
              defaultValue: "all",
            },
          ]}
        />
      </div>

      {/* ================= LIST VIEW CONTAINER ================= */}
      <AdminCard className="border border-[#DADCE0]/40 dark:border-[#213D5D]/40 shadow-none overflow-visible bg-white dark:bg-[#0F2136] rounded-xl">
        {/* Card Header */}
        <div className="px-4 sm:px-5 py-3 bg-[#F8FAFD] dark:bg-[#081726] border-b border-[#F0F4F9] dark:border-[#0F2136] flex items-center justify-between text-xs font-gsc">
          <span className="font-semibold text-[#202124] dark:text-[#E8F0F8]">
            {stageFilter === "all" ? "All Files" : `${stageFilter}`}
          </span>
          {programFilter !== "all" && (
            <div className="text-[11px] text-[#5F6368] dark:text-[#94ADC7] hidden sm:flex items-center">
              <span>
                Program: <strong className="text-[#202124] dark:text-[#E8F0F8]">{programFilter}</strong>
              </span>
            </div>
          )}
        </div>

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
            <div className="hidden md:grid md:grid-cols-12 gap-3 px-5 py-2.5 bg-[#F8FAFD] dark:bg-[#081726] border-b border-[#F0F4F9] dark:border-[#0F2136] text-[12px] font-medium text-[#5F6368] dark:text-[#94ADC7]">
              <div className="col-span-4">Client Name & Details</div>
              <div className="col-span-3">Program / Case Type</div>
              <div className="col-span-3">Contact (Phone & Email)</div>
              <div className="col-span-2 text-right">Quick Actions</div>
            </div>

            {/* List Rows */}
            <div className="divide-y divide-[#F0F4F9] dark:divide-[#0F2136]">
              {filteredClients.map((client) => {
                const cleanPhone = (client.phone || "").replace(/[^0-9]/g, "");
                const isHighlighted = highlightedClientId === client.id;

                return (
                  <div
                    key={client.id}
                    data-client-id={client.id}
                    className={`hover:bg-[#F9FAFB] dark:hover:bg-[#162C46] transition-colors ${
                      isHighlighted ? "bg-[#E8F0FE]/60 dark:bg-[#0E4B82]/30 ring-2 ring-inset ring-[#1A73E8]" : ""
                    }`}
                  >
                    {/* ── Desktop Row (>= md) ── */}
                    <div className="hidden md:grid md:grid-cols-12 gap-3 items-center px-4 py-3">
                      {/* Col 1: Avatar + Name + Notes */}
                      <div className="col-span-4 flex items-center gap-2.5 min-w-0">
                        <div className="w-8 h-8 rounded-full bg-[#E8F0FE] dark:bg-[#0E4B82] text-[#1A73E8] dark:text-[#C2E7FF] flex items-center justify-center font-bold text-xs shrink-0">
                          {client.fullName.slice(0, 1).toUpperCase()}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="font-semibold text-xs text-[#202124] dark:text-[#E8F0F8] flex items-center gap-1.5 truncate">
                            <span className="truncate">{client.fullName}</span>
                            {client.nieOrPassport && (
                              <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-[#F1F3F4] dark:bg-[#162C46] text-[#5F6368] dark:text-[#94ADC7] shrink-0 font-normal">
                                {client.nieOrPassport}
                              </span>
                            )}
                          </div>
                          {client.notes ? (
                            <div className="text-[11px] text-[#6B7280] dark:text-[#94ADC7] truncate italic mt-0.5">
                              "{client.notes}"
                            </div>
                          ) : (
                            <div className="text-[10px] text-[#9CA3AF] dark:text-[#5F6368] mt-0.5">
                              Shared firm file
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Col 2: Program Name */}
                      <div className="col-span-3 min-w-0 flex items-center">
                        <span className="text-xs font-medium text-[#202124] dark:text-[#E8F0F8] truncate max-w-full">
                          {client.program}
                        </span>
                      </div>

                      {/* Col 3: Phone & Email */}
                      <div className="col-span-3 space-y-0.5 min-w-0">
                        {/* Phone with copy */}
                        {client.phone ? (
                          <div className="flex items-center gap-1.5 text-xs font-mono text-[#111827] dark:text-[#E8F0F8]">
                            <span className="truncate">{client.phone}</span>
                            <button
                              type="button"
                              onClick={() =>
                                copyToClipboard(client.phone, `ph_${client.id}`)
                              }
                              className="text-[#6B7280] hover:text-[#111827] p-0.5 shrink-0 cursor-pointer"
                              title="Copy phone"
                            >
                              {copiedId === `ph_${client.id}` ? (
                                <Check className="w-3 h-3 text-[#1E8E3E]" />
                              ) : (
                                <Copy className="w-3 h-3" />
                              )}
                            </button>
                          </div>
                        ) : (
                          <div className="text-[11px] text-[#9CA3AF] dark:text-[#5F6368]">
                            No phone number
                          </div>
                        )}

                        {/* Email with copy */}
                        {client.email && (
                          <div className="flex items-center gap-1.5 text-[11px] font-mono text-[#6B7280] dark:text-[#94ADC7] truncate">
                            <span className="truncate">{client.email}</span>
                            <button
                              type="button"
                              onClick={() =>
                                copyToClipboard(client.email, `em_${client.id}`)
                              }
                              className="text-[#6B7280] hover:text-[#111827] p-0.5 shrink-0 cursor-pointer"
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
                      <div className="col-span-2 flex items-center justify-end gap-1.5 shrink-0">
                        {/* WhatsApp (Icon only) */}
                        {cleanPhone && (
                          <a
                            href={`https://wa.me/${cleanPhone}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-8 h-8 rounded-full flex items-center justify-center bg-[#E6F4EA] dark:bg-[#0F5132]/30 text-[#137333] dark:text-[#81C995] hover:bg-[#CEEAD6] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#137333]"
                            title={`WhatsApp ${client.fullName}`}
                            aria-label={`Open WhatsApp chat with ${client.fullName}`}
                          >
                            <MessageCircle className="w-4 h-4" />
                          </a>
                        )}

                        {/* Email */}
                        {client.email && (
                          <a
                            href={`mailto:${client.email}?subject=${encodeURIComponent(
                              `CrossWorld - Trámite de ${client.program}`
                            )}`}
                            className="w-8 h-8 rounded-full flex items-center justify-center bg-[#F1F3F4] dark:bg-[#162C46] text-[#202124] dark:text-[#E8F0F8] hover:bg-[#E8EAED] dark:hover:bg-[#213D5D] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8]"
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
                          <div className="w-8 h-8 rounded-full bg-[#E8F0FE] dark:bg-[#0E4B82] text-[#1A73E8] dark:text-[#C2E7FF] flex items-center justify-center font-bold text-xs shrink-0">
                            {client.fullName.slice(0, 1).toUpperCase()}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="font-semibold text-xs text-[#202124] dark:text-[#E8F0F8] flex items-center gap-1.5 truncate">
                              <span className="truncate">{client.fullName}</span>
                              {client.nieOrPassport && (
                                <span className="text-[10px] font-mono px-1 py-0.2 rounded bg-[#F1F3F4] dark:bg-[#162C46] text-[#5F6368] dark:text-[#94ADC7] shrink-0 font-normal">
                                  {client.nieOrPassport}
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-[#5F6368] dark:text-[#94ADC7] font-medium truncate mt-0.5">
                              <span className="truncate">{client.program}</span>
                            </div>
                          </div>
                        </div>

                        {/* Quick WhatsApp & Edit & Delete */}
                        <div className="flex items-center gap-1.5 shrink-0">
                          {/* WhatsApp (Icon only) */}
                          {cleanPhone && (
                            <a
                              href={`https://wa.me/${cleanPhone}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="w-9 h-9 rounded-full flex items-center justify-center bg-[#E6F4EA] dark:bg-[#0F5132]/30 text-[#137333] dark:text-[#81C995] hover:bg-[#CEEAD6] transition-colors active:scale-95"
                              title={`WhatsApp ${client.fullName}`}
                              aria-label={`Open WhatsApp chat with ${client.fullName}`}
                            >
                              <MessageCircle className="w-4 h-4" />
                            </a>
                          )}

                          {/* Options Arrow Dropdown with Edit and Delete */}
                          <AdminActionMenu
                            title={`File actions for ${client.fullName}`}
                            triggerClassName="w-9 h-9 md:w-8 md:h-8"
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
                      {(client.phone || client.email) && (
                        <div className="flex items-center gap-3 text-xs font-mono text-[#5F6368] dark:text-[#94ADC7] pl-10">
                          {client.phone && <span>{client.phone}</span>}
                          {client.phone && client.email && <span>•</span>}
                          {client.email && <span className="truncate">{client.email}</span>}
                        </div>
                      )}

                      {/* Notes snippet for mobile */}
                      {client.notes && (
                        <p className="text-[11px] text-[#5F6368] dark:text-[#94ADC7] italic pl-10">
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
        description={`Are you sure you want to delete the file for "${clientToDelete?.fullName}"? This will remove their record from the shared directory across all team members.`}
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
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <AdminInput
              label="Phone Number (WhatsApp)"
              value={form.phone}
              placeholder="+34 600 000 000"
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

          <AdminInput
            label="NIE / Passport Number (Optional)"
            placeholder="Enter NIE or passport number"
            value={form.nieOrPassport}
            onChange={(e) => setForm({ ...form, nieOrPassport: e.target.value })}
          />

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
            rows={2}
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
          />
        </form>
      </AdminModal>
    </div>
  );
}
