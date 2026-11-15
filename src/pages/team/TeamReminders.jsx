import React, { useState, useMemo } from "react";
import {
  Bell,
  CheckSquare,
  Square,
  AlertCircle,
  AlertTriangle,
  FolderOpen,
  Plus,
  Pencil,
  Trash2,
  CheckCircle2,
  Pin,
  Clock,
  Shield,
  User,
  Users,
  Search,
  X,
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
  AdminDropdown,
  AdminActionMenu,
  AdminTextarea,
  AdminModal,
  AdminConfirmModal,
  AdminEmptyState,
} from "@/components/admin";

export default function TeamReminders() {
  const { tasks, clients, teamMembers, currentUser, store } = useTeamData();

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [filter, setFilter] = useState("all"); // 'all' | 'my' | 'team' | 'done'
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [modalMode, setModalMode] = useState("add"); // 'add' | 'edit'
  const [editingReminderId, setEditingReminderId] = useState(null);

  // Deletion confirmation state
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [reminderToDelete, setReminderToDelete] = useState(null);

  // Completion confirmation state
  const [completeConfirmOpen, setCompleteConfirmOpen] = useState(false);
  const [reminderToComplete, setReminderToComplete] = useState(null);

  // Form state
  const [form, setForm] = useState({
    title: "",
    description: "",
    clientId: "",
    remindTarget: "all",
    reminderIntervalHours: 12,
    priority: "normal",
  });

  // Only consider reminder items
  const allReminders = useMemo(() => {
    return (tasks || []).filter(
      (t) => Boolean(t && (t.isReminder || t.assignedToId === "reminder"))
    );
  }, [tasks]);

  // Filtered Reminders
  const filteredReminders = useMemo(() => {
    return allReminders.filter((t) => {
      const q = searchQuery.toLowerCase().trim();
      const title = (t.title || "").toLowerCase();
      const description = (t.description || "").toLowerCase();
      const clientName = (t.clientName || "").toLowerCase();
      const matchesSearch =
        !q ||
        title.includes(q) ||
        description.includes(q) ||
        clientName.includes(q);

      if (!matchesSearch) return false;

      const isMine =
        t.remindTarget === currentUser?.id ||
        (t.remindTarget === "all" && t.createdById === currentUser?.id);
      const isTeamWide = t.remindTarget === "all" || !t.remindTarget;

      if (filter === "my") return isMine && t.status !== "done";
      if (filter === "team") return isTeamWide && t.status !== "done";
      if (filter === "done") return t.status === "done";
      // 'all' shows active reminders
      return t.status !== "done";
    });
  }, [allReminders, filter, searchQuery, currentUser]);

  const activeCount = allReminders.filter((t) => t.status !== "done").length;
  const myCount = allReminders.filter(
    (t) =>
      t.status !== "done" &&
      (t.remindTarget === currentUser?.id ||
        (t.remindTarget === "all" && t.createdById === currentUser?.id))
  ).length;
  const teamWideCount = allReminders.filter(
    (t) => t.status !== "done" && (t.remindTarget === "all" || !t.remindTarget)
  ).length;
  const doneCount = allReminders.filter((t) => t.status === "done").length;

  const filterOptions = useMemo(
    () => [
      { value: "all", label: `Active (${activeCount})`, icon: Bell },
      { value: "my", label: `My Reminders (${myCount})`, icon: User },
      { value: "team", label: `Team-Wide (${teamWideCount})`, icon: Users },
      { value: "done", label: `Completed (${doneCount})`, icon: CheckCircle2 },
    ],
    [activeCount, myCount, teamWideCount, doneCount]
  );

  const clientFileOptions = useMemo(
    () => [
      { value: "", label: "General Office Reminder (No file linked)", icon: Pin },
      ...(clients || [])
        .filter(Boolean)
        .map((c) => ({
          value: c.id,
          label: `${c.fullName || "Unnamed"} (${c.program || "General"})`,
          icon: FolderOpen,
        })),
    ],
    [clients]
  );

  const reminderTargetOptions = useMemo(
    () => [
      { value: "all", label: "Whole Team (Everyone)", icon: Users },
      ...(teamMembers || [])
        .filter(Boolean)
        .map((m) => ({
          value: m.id,
          label: `${m.name || "Member"}${m.id === currentUser?.id ? " (You)" : ""}`,
          icon: User,
        })),
    ],
    [teamMembers, currentUser]
  );

  const priorityOptions = useMemo(
    () => [
      { value: "urgent", label: "Urgent", icon: AlertCircle, dot: "bg-red-500" },
      { value: "high", label: "High", icon: AlertTriangle, dot: "bg-amber-500" },
      { value: "normal", label: "Normal", icon: Shield, dot: "bg-blue-500" },
    ],
    []
  );

  const getPriorityBadge = (priority) => {
    switch (priority) {
      case "urgent":
        return <AdminBadge status="new">Urgent</AdminBadge>;
      case "high":
        return <AdminBadge status="pending">High</AdminBadge>;
      default:
        return <AdminBadge status="read">Normal</AdminBadge>;
    }
  };

  const handleOpenAdd = () => {
    setModalMode("add");
    setEditingReminderId(null);
    setForm({
      title: "",
      description: "",
      clientId: "",
      remindTarget: "all",
      reminderIntervalHours: 12,
      priority: "normal",
    });
    setIsAddOpen(true);
  };

  const handleOpenEdit = (reminder) => {
    setModalMode("edit");
    setEditingReminderId(reminder.id);
    setForm({
      title: reminder.title || "",
      description: reminder.description || "",
      clientId: reminder.clientId || "",
      remindTarget: reminder.remindTarget || "all",
      reminderIntervalHours: reminder.reminderIntervalHours || 12,
      priority: reminder.priority || "normal",
    });
    setIsAddOpen(true);
  };

  const handlePromptDelete = (reminder) => {
    setReminderToDelete(reminder);
    setDeleteConfirmOpen(true);
  };

  const handleConfirmDelete = () => {
    if (!reminderToDelete) return;
    store.deleteTask(reminderToDelete.id);
    setDeleteConfirmOpen(false);
    setReminderToDelete(null);
  };

  const handleToggleReminderStatus = (reminder) => {
    if (reminder.status === "done") {
      // Reopening an already completed reminder can be toggled directly
      store.toggleTaskStatus(reminder.id, currentUser);
    } else {
      // Completing reminder -> ask for confirmation!
      setReminderToComplete(reminder);
      setCompleteConfirmOpen(true);
    }
  };

  const handleConfirmCompleteReminder = () => {
    if (!reminderToComplete) return;
    store.toggleTaskStatus(reminderToComplete.id, currentUser);
    setCompleteConfirmOpen(false);
    setReminderToComplete(null);
  };

  const handleSaveReminder = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;

    const linkedClient = form.clientId
      ? clients.find((c) => c.id === form.clientId)
      : null;

    const selectedTargetMember =
      form.remindTarget !== "all"
        ? teamMembers.find((m) => m.id === form.remindTarget)
        : null;

    const customHours = Math.max(1, parseInt(form.reminderIntervalHours, 10) || 12);

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      clientId: linkedClient ? linkedClient.id : null,
      clientName: linkedClient ? linkedClient.fullName : null,
      isReminder: true,
      assignedToId: "reminder",
      remindTarget: form.remindTarget || "all",
      remindTargetName:
        form.remindTarget === "all"
          ? "Whole Team"
          : selectedTargetMember?.name || "Member",
      reminderIntervalHours: customHours,
      priority: form.priority,
      createdById: currentUser?.id || null,
      createdByName: currentUser?.name || null,
    };

    if (modalMode === "edit" && editingReminderId) {
      store.updateTask(editingReminderId, payload);
    } else {
      store.addTask({
        ...payload,
        status: "todo",
        checklist: [],
        lastRemindedAt: new Date().toISOString(),
      });
      if (filter !== "all") {
        setFilter("all");
      }
      if (searchQuery) {
        setSearchQuery("");
      }
    }

    setIsAddOpen(false);
    setEditingReminderId(null);
  };

  const getTargetInfo = (reminder) => {
    const target = reminder.remindTarget || "all";
    if (target === "all") {
      return { label: "Whole Team", icon: Users };
    }
    const member = teamMembers.find((m) => m.id === target);
    return {
      label: member ? member.name : "Member",
      icon: User,
    };
  };

  return (
    <div className="space-y-4 font-gsc" dir="ltr">
      {/* Page Header (Matching TeamTasks & TeamFiles exactly) */}
      <AdminPageHeader
        title={`Office Reminders (${activeCount})`}
        actions={
          <AdminButton
            variant="primary"
            size="sm"
            icon={Plus}
            onClick={handleOpenAdd}
          >
            Add Reminder
          </AdminButton>
        }
      />

      {/* Search and Filters Bar (Matching TeamTasks & TeamFiles exactly) */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1 min-w-0">
          <AdminInput
            placeholder="Search reminders..."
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

        {/* Custom Filter Dropdown Menu Next to Search (Same line) */}
        <div className="w-[140px] sm:w-60 md:w-64 shrink-0">
          <AdminDropdown
            value={filter}
            onChange={setFilter}
            options={filterOptions}
            className="w-full"
            align="right"
          />
        </div>
      </div>

      {/* Reminders List (Matching TeamTasks card structure exactly) */}
      <div className="space-y-3">
        {filteredReminders.length === 0 ? (
          <AdminCard className="border border-[#DADCE0] dark:border-[#3C4043]">
            <AdminEmptyState
              icon={Bell}
              title="No Reminders Found"
              description={
                searchQuery
                  ? "No reminders match your search filter."
                  : "No reminders match this filter. Tap 'Add Reminder' to set one."
              }
              action={
                <AdminButton
                  variant="primary"
                  size="sm"
                  icon={Plus}
                  onClick={handleOpenAdd}
                >
                  Add Reminder
                </AdminButton>
              }
            />
          </AdminCard>
        ) : (
          filteredReminders.map((reminder) => {
            const targetInfo = getTargetInfo(reminder);
            const interval = reminder.reminderIntervalHours || 12;

            return (
              <AdminCard
                key={reminder.id}
                className={`border border-[#DADCE0] dark:border-[#3C4043] transition-colors ${
                  reminder.status === "done" ? "opacity-75" : ""
                }`}
              >
                {/* Header: Checkbox, Title, Priority, Action Menu */}
                <AdminCardHeader
                  className="bg-white dark:bg-[#282A2C]"
                  action={
                    <div className="flex items-center gap-1.5 shrink-0">
                      {getPriorityBadge(reminder.priority)}

                      {/* Arrow Icon Dropdown with Complete, Edit and Delete */}
                      <AdminActionMenu
                        title="Reminder actions"
                        items={[
                          {
                            label:
                              reminder.status === "done"
                                ? "Mark Incomplete"
                                : "Mark as Complete",
                            icon: reminder.status === "done" ? Square : CheckSquare,
                            onClick: () => handleToggleReminderStatus(reminder),
                          },
                          {
                            label: "Edit",
                            icon: Pencil,
                            onClick: () => handleOpenEdit(reminder),
                          },
                          {
                            label: "Delete",
                            icon: Trash2,
                            danger: true,
                            onClick: () => handlePromptDelete(reminder),
                          },
                        ]}
                      />
                    </div>
                  }
                >
                  <div className="flex items-start gap-2.5 min-w-0 flex-1">
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={reminder.status === "done"}
                      aria-label={`Mark reminder "${reminder.title}" as ${
                        reminder.status === "done" ? "incomplete" : "complete"
                      }`}
                      onClick={() => handleToggleReminderStatus(reminder)}
                      className="mt-0.5 p-1 -m-1 rounded-md text-[#5F6368] dark:text-[#9AA0A6] hover:text-[#1A73E8] dark:hover:text-[#8AB4F8] hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8]"
                    >
                      {reminder.status === "done" ? (
                        <CheckSquare className="w-4 h-4 text-[#1E8E3E] dark:text-[#81C995]" />
                      ) : (
                        <Square className="w-4 h-4" />
                      )}
                    </button>

                    <div className="min-w-0 flex-1">
                      <h3
                        className={`text-sm font-semibold tracking-tight text-[#202124] dark:text-[#E8EAED] leading-snug ${
                          reminder.status === "done"
                            ? "line-through text-[#5F6368] dark:text-[#9AA0A6]"
                            : ""
                        }`}
                      >
                        {reminder.title}
                      </h3>
                      {reminder.description && (
                        <p className="text-xs text-[#5F6368] dark:text-[#9AA0A6] mt-0.5 leading-relaxed">
                          {reminder.description}
                        </p>
                      )}
                    </div>
                  </div>
                </AdminCardHeader>

                {/* Content: Scope Tag */}
                <AdminCardContent className="space-y-3 py-3 bg-white dark:bg-[#282A2C]">
                  <div>
                    {reminder.clientId || reminder.fileId ? (
                      <span className="inline-flex items-center gap-1.5 text-[#1967D2] dark:text-[#8AB4F8] text-[11px] font-medium">
                        <FolderOpen className="w-3.5 h-3.5" />
                        <span>Case: {reminder.clientName || "Client File"}</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-[#5F6368] dark:text-[#9AA0A6] text-[11px] font-medium">
                        <Pin className="w-3.5 h-3.5" />
                        <span>Office Duty (No file linked)</span>
                      </span>
                    )}
                  </div>
                </AdminCardContent>

                {/* SubStrip: Matches TeamTasks SubStrip styling */}
                <AdminCardSubStrip className="bg-[#F8FAFD] dark:bg-[#202124]">
                  <div className="flex items-center gap-1.5 text-xs text-[#B06000] dark:text-[#FEEFC3] font-medium">
                    <Bell className="w-3.5 h-3.5 text-[#B06000]" />
                    <span>Every {interval}h Reminder • Reminding: {targetInfo.label}</span>
                  </div>
                </AdminCardSubStrip>
              </AdminCard>
            );
          })
        )}
      </div>

      {/* Add / Edit Reminder Modal */}
      <AdminModal
        open={isAddOpen}
        onClose={() => {
          setIsAddOpen(false);
          setEditingReminderId(null);
        }}
        title={modalMode === "edit" ? "Edit Reminder" : "Create New Reminder"}
        description={
          modalMode === "edit"
            ? "Update reminder targets, interval, or instructions"
            : "Set a recurring mobile notification that alerts your team until marked completed"
        }
      >
        <form onSubmit={handleSaveReminder} className="space-y-3">
          <AdminInput
            label="Reminder Title"
            required
            placeholder="e.g. Check appointment slots on Extranjería"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />

          <AdminDropdown
            label="Link to Client File (Optional)"
            value={form.clientId}
            onChange={(val) => setForm({ ...form, clientId: val })}
            options={clientFileOptions}
            className="w-full"
          />

          <div className="grid grid-cols-2 gap-3">
            <AdminDropdown
              label="Who to Remind"
              value={form.remindTarget}
              onChange={(val) => setForm({ ...form, remindTarget: val })}
              options={reminderTargetOptions}
              className="w-full"
            />

            <AdminDropdown
              label="Priority"
              value={form.priority}
              onChange={(val) => setForm({ ...form, priority: val })}
              options={priorityOptions}
              className="w-full"
            />
          </div>

          {/* Custom Hours Selector */}
          <div className="space-y-2 p-3 rounded-lg bg-[#FEF7E0] dark:bg-[#3C2E00] border border-[#FEEFC3]/40">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-[#202124] dark:text-[#E8EAED] flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#E37400]" />
                <span>Repeat Interval (Hours)</span>
              </label>
              <span className="text-xs font-mono font-bold text-[#B06000] dark:text-[#FEEFC3]">
                Every {form.reminderIntervalHours || 12} hr{(form.reminderIntervalHours || 12) === 1 ? "" : "s"}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="number"
                min="1"
                max="720"
                required
                value={form.reminderIntervalHours || 12}
                onChange={(e) =>
                  setForm({
                    ...form,
                    reminderIntervalHours: Math.max(1, parseInt(e.target.value, 10) || 1),
                  })
                }
                className="w-20 px-2.5 py-1.5 text-xs border border-[#DADCE0] dark:border-[#5F6368] rounded-md bg-white dark:bg-[#202124] text-[#202124] dark:text-[#E8EAED] font-mono focus:outline-none focus:border-[#1A73E8]"
                placeholder="12"
              />
              <span className="text-xs text-[#5F6368] dark:text-[#9AA0A6]">hours</span>

              {/* Quick preset buttons */}
              <div className="flex items-center gap-1 ml-auto flex-wrap">
                {[1, 2, 4, 8, 12, 24].map((hrs) => (
                  <button
                    key={hrs}
                    type="button"
                    onClick={() => setForm({ ...form, reminderIntervalHours: hrs })}
                    className={`px-2 py-1 rounded text-[11px] font-medium transition-all cursor-pointer ${
                      (form.reminderIntervalHours || 12) === hrs
                        ? "bg-[#B06000] text-white font-bold shadow-xs"
                        : "bg-white dark:bg-[#282A2C] text-[#5F6368] dark:text-[#9AA0A6] border border-[#DADCE0] dark:border-[#3C4043] hover:text-[#202124]"
                    }`}
                  >
                    {hrs}h
                  </button>
                ))}
              </div>
            </div>

            <p className="text-[11px] text-[#B06000] dark:text-[#FEEFC3] leading-relaxed">
              Sends a mobile push notification and updates the app icon badge every <strong>{form.reminderIntervalHours || 12} hours</strong> to <strong>{form.remindTarget === "all" ? "the entire team" : "the selected member"}</strong> until completed.
            </p>
          </div>

          <AdminTextarea
            label="Description / Notes"
            rows={2}
            placeholder="Details, links, or instructions..."
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />

          <div className="pt-2 flex justify-end gap-2">
            <AdminButton
              variant="secondary"
              onClick={() => {
                setIsAddOpen(false);
                setEditingReminderId(null);
              }}
            >
              Cancel
            </AdminButton>
            <AdminButton variant="primary" type="submit">
              {modalMode === "edit" ? "Save Changes" : "Create Reminder"}
            </AdminButton>
          </div>
        </form>
      </AdminModal>

      {/* Complete Reminder Confirmation Modal */}
      <AdminConfirmModal
        open={completeConfirmOpen}
        onClose={() => {
          setCompleteConfirmOpen(false);
          setReminderToComplete(null);
        }}
        onConfirm={handleConfirmCompleteReminder}
        title="Complete Reminder?"
        description={`Are you sure you want to mark "${reminderToComplete?.title || ""}" as completed? Recurring reminder notifications will stop.`}
        confirmLabel="Complete Reminder"
        cancelLabel="Cancel"
        variant="success"
      />

      {/* Delete Confirmation Modal */}
      <AdminConfirmModal
        open={deleteConfirmOpen}
        onClose={() => setDeleteConfirmOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Delete Reminder"
        description={`Are you sure you want to permanently delete the reminder "${reminderToDelete?.title}"? Mobile alerts will stop.`}
        confirmText="Delete Reminder"
        variant="danger"
      />
    </div>
  );
}
