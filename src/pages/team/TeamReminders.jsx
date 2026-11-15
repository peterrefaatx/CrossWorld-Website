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
  User,
  Users,
  Search,
  ChevronDown,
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
      { value: "normal", label: "Normal", icon: Clock, dot: "bg-blue-500" },
    ],
    []
  );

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
    }

    setIsAddOpen(false);
    setEditingReminderId(null);
  };

  const getTargetInfo = (reminder) => {
    const target = reminder.remindTarget || "all";
    if (target === "all") {
      return { label: "Whole Team", icon: Users, color: "text-[#B06000]" };
    }
    const member = teamMembers.find((m) => m.id === target);
    return {
      label: member ? member.name : "Member",
      icon: User,
      color: "text-[#1A73E8]",
    };
  };

  return (
    <div className="space-y-4 font-gsc" dir="ltr">
      {/* Page Header */}
      <AdminPageHeader
        title="Office Reminders"
        description="Recurring alerts delivered directly to mobile phones at your custom hours until completed."
        icon={Bell}
        action={
          <AdminButton
            variant="primary"
            size="sm"
            icon={Plus}
            onClick={handleOpenAdd}
          >
            New Reminder
          </AdminButton>
        }
      />

      {/* Search & Filter Toolbar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white dark:bg-[#282A2C] p-3 rounded-xl border border-[#DADCE0] dark:border-[#3C4043]">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#5F6368] dark:text-[#9AA0A6] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Search reminders by title, client, or details..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs border border-[#DADCE0] dark:border-[#3C4043] rounded-lg bg-[#F8FAFD] dark:bg-[#202124] text-[#202124] dark:text-[#E8EAED] placeholder:text-[#5F6368] focus:outline-none focus:border-[#1A73E8]"
          />
        </div>

        {/* Filter Dropdown */}
        <div className="shrink-0 w-full sm:w-56">
          <AdminDropdown
            value={filter}
            onChange={(val) => setFilter(val)}
            options={filterOptions}
            className="w-full"
          />
        </div>
      </div>

      {/* Reminders List */}
      <div className="space-y-3">
        {filteredReminders.length === 0 ? (
          <AdminEmptyState
            icon={Bell}
            title={
              filter === "done"
                ? "No completed reminders"
                : "No active reminders"
            }
            description={
              filter === "done"
                ? "Completed reminders will appear here for reference."
                : "Create a recurring reminder to alert your team every few hours."
            }
            action={
              filter !== "done" && (
                <AdminButton
                  variant="primary"
                  size="sm"
                  icon={Plus}
                  onClick={handleOpenAdd}
                >
                  Create First Reminder
                </AdminButton>
              )
            }
          />
        ) : (
          filteredReminders.map((reminder) => {
            const targetInfo = getTargetInfo(reminder);
            const interval = reminder.reminderIntervalHours || 12;

            return (
              <AdminCard
                key={reminder.id}
                className="border border-[#DADCE0] dark:border-[#3C4043] overflow-hidden"
              >
                <AdminCardHeader
                  className="bg-white dark:bg-[#282A2C] py-3.5"
                  action={
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-[#FEF7E0] dark:bg-[#3C2E00] text-[#B06000] dark:text-[#FEEFC3] font-bold">
                        Every {interval}h
                      </span>

                      <AdminActionMenu
                        items={[
                          {
                            label: "Edit Reminder",
                            icon: Pencil,
                            onClick: () => handleOpenEdit(reminder),
                          },
                          {
                            label: "Delete Reminder",
                            icon: Trash2,
                            variant: "danger",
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
                      onClick={() =>
                        store.toggleTaskStatus(reminder.id, currentUser)
                      }
                      className="mt-0.5 p-1 -m-1 rounded-md text-[#5F6368] dark:text-[#9AA0A6] hover:text-[#1A73E8] dark:hover:text-[#8AB4F8] hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer shrink-0"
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

                <AdminCardContent className="bg-white dark:bg-[#282A2C] py-2.5 space-y-2">
                  <div className="flex items-center gap-2 flex-wrap text-[11px]">
                    {reminder.clientName && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#E8F0FE] dark:bg-[#004A77] text-[#1967D2] dark:text-[#C2E7FF] font-medium">
                        <FolderOpen className="w-3 h-3" />
                        <span>Case: {reminder.clientName}</span>
                      </span>
                    )}

                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#FEF7E0] dark:bg-[#3C2E00] text-[#B06000] dark:text-[#FEEFC3] font-medium">
                      <Bell className="w-3 h-3 text-[#E37400]" />
                      <span>Reminding: {targetInfo.label}</span>
                    </span>

                    {reminder.createdByName && (
                      <span className="text-[#5F6368] dark:text-[#9AA0A6]">
                        Created by <strong>{reminder.createdByName}</strong>
                      </span>
                    )}
                  </div>
                </AdminCardContent>

                <AdminCardSubStrip className="bg-[#F8FAFD] dark:bg-[#202124] text-xs justify-between">
                  <div className="flex items-center gap-1.5 text-[#5F6368] dark:text-[#9AA0A6]">
                    <Clock className="w-3.5 h-3.5 text-[#B06000]" />
                    <span>
                      Alerts repeat every <strong>{interval} hours</strong> until completed
                    </span>
                  </div>

                  {reminder.status === "done" ? (
                    <AdminBadge status="approved">Completed</AdminBadge>
                  ) : (
                    <AdminBadge status="pending">Active Repeating</AdminBadge>
                  )}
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
        description="Set a recurring mobile notification that alerts your team until marked completed."
      >
        <form onSubmit={handleSaveReminder} className="space-y-3.5">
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
