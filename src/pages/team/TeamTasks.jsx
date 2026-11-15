import React, { useState, useMemo, useEffect } from "react";
import {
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
  Shield,
  Layers,
  Bell,
  User,
  Users,
  Search,
  ChevronDown,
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
  AdminSelect,
  AdminDropdown,
  AdminActionMenu,
  AdminTextarea,
  AdminModal,
  AdminConfirmModal,
  AdminEmptyState,
} from "@/components/admin";

export default function TeamTasks() {
  const { tasks, clients, teamMembers, currentUser, store } = useTeamData();

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [filter, setFilter] = useState("all"); // 'all' | 'my' | 'reminder' | 'standalone' | 'files' | 'urgent' | 'done'
  const [newChecklistText, setNewChecklistText] = useState({});
  const [isAddOpen, setIsAddOpen] = useState(false);

  // Task modal state (Add vs Edit)
  const [taskModalMode, setTaskModalMode] = useState("add"); // 'add' | 'edit'
  const [editingTaskId, setEditingTaskId] = useState(null);

  // Task deletion confirmation state
  const [deleteTaskConfirmOpen, setDeleteTaskConfirmOpen] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState(null);

  // Checklist deletion state
  const [deleteChecklistConfirmOpen, setDeleteChecklistConfirmOpen] = useState(false);
  const [checkItemToDelete, setCheckItemToDelete] = useState(null); // { taskId, item }

  // New task form state
  const [taskForm, setTaskForm] = useState({
    taskKind: "task", // 'task' | 'reminder'
    title: "",
    description: "",
    clientId: "",
    assignedToId: "", // Chosen member for task
    remindTarget: "all", // 'all' or chosen memberId for reminder
    reminderIntervalHours: 12, // Custom interval hours
    priority: "normal",
  });

  // Filtered tasks (ALL tasks appear across all members by default)
  const filteredTasks = useMemo(() => {
    return (tasks || []).filter((t) => {
      if (!t) return false;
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

      const isClientLinked = Boolean(t.clientId || t.fileId);
      const isReminder = Boolean(t.isReminder || t.assignedToId === "reminder");
      const isMine =
        t.assignedToId === currentUser?.id ||
        (isReminder && (t.remindTarget === currentUser?.id || t.remindTarget === "all"));

      if (filter === "my") return isMine && t.status !== "done";
      if (filter === "reminder") return isReminder && t.status !== "done";
      if (filter === "standalone") return !isClientLinked && !isReminder && t.status !== "done";
      if (filter === "files") return isClientLinked && t.status !== "done";
      if (filter === "urgent") return t.priority === "urgent" && t.status !== "done";
      if (filter === "done") return t.status === "done";
      // 'all' shows all pending tasks
      return t.status !== "done";
    });
  }, [tasks, filter, searchQuery, currentUser]);

  const getAssigneeInfo = (task) => {
    const isReminder = Boolean(task?.isReminder || task?.assignedToId === "reminder");
    if (isReminder) {
      const target = task?.remindTarget || (task?.assignedToId !== "reminder" ? task?.assignedToId : "all");
      const member = target && target !== "all" ? teamMembers.find((m) => m.id === target) : null;
      return {
        id: "reminder",
        name: member ? `Reminder: ${member.name}` : "Team Reminder (All)",
        avatar: "⏰",
        color: "bg-[#FEF7E0] dark:bg-[#3C2E00] text-[#B06000] dark:text-[#FEEFC3]",
        isReminder: true,
        targetName: member ? member.name : "Whole Team",
      };
    }
    const assignedId = typeof task === "string" ? task : task?.assignedToId;
    const member = teamMembers.find((m) => m.id === assignedId);
    if (member) {
      return {
        ...member,
        isReminder: false,
        targetName: member.name,
      };
    }
    return {
      id: "unknown",
      name: "Unassigned",
      avatar: "CW",
      color: "bg-blue-600 text-white",
      isReminder: false,
      targetName: "Unassigned",
    };
  };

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

  const handleAddChecklist = (taskId, e) => {
    e.preventDefault();
    const text = newChecklistText[taskId]?.trim();
    if (!text) return;

    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;

    const newItem = { id: `c_${Date.now()}`, text, completed: false };
    const updatedChecklist = [...(task.checklist || []), newItem];

    store.saveTasks(
      tasks.map((t) => (t.id === taskId ? { ...t, checklist: updatedChecklist } : t))
    );

    setNewChecklistText({ ...newChecklistText, [taskId]: "" });
  };

  const handlePromptDeleteChecklistItem = (taskId, item, e) => {
    if (e && e.stopPropagation) e.stopPropagation();
    setCheckItemToDelete({ taskId, item });
    setDeleteChecklistConfirmOpen(true);
  };

  const handleConfirmDeleteChecklistItem = () => {
    if (!checkItemToDelete) return;
    store.deleteChecklistItem(checkItemToDelete.taskId, checkItemToDelete.item.id);
    setDeleteChecklistConfirmOpen(false);
    setCheckItemToDelete(null);
  };

  const handleOpenAddTask = () => {
    setTaskModalMode("add");
    setEditingTaskId(null);
    setTaskForm({
      taskKind: "task",
      title: "",
      description: "",
      clientId: "",
      assignedToId: currentUser?.id || (teamMembers[0]?.id || ""),
      remindTarget: "all",
      reminderIntervalHours: 12,
      priority: "normal",
    });
    setIsAddOpen(true);
  };

  const handleOpenEditTask = (task) => {
    setTaskModalMode("edit");
    setEditingTaskId(task.id);
    const isReminder = Boolean(task.isReminder || task.assignedToId === "reminder");
    setTaskForm({
      taskKind: isReminder ? "reminder" : "task",
      title: task.title || "",
      description: task.description || "",
      clientId: task.clientId || "",
      assignedToId: !isReminder ? (task.assignedToId || currentUser?.id || "") : "",
      remindTarget: isReminder ? (task.remindTarget || "all") : "all",
      reminderIntervalHours: task.reminderIntervalHours || 12,
      priority: task.priority || "normal",
    });
    setIsAddOpen(true);
  };

  const handleOpenDeleteTask = (task) => {
    setTaskToDelete(task);
    setDeleteTaskConfirmOpen(true);
  };

  const handleConfirmDeleteTask = () => {
    if (!taskToDelete) return;
    store.deleteTask(taskToDelete.id);
    setDeleteTaskConfirmOpen(false);
    setTaskToDelete(null);
  };

  const handleSaveTask = (e) => {
    e.preventDefault();
    if (!taskForm.title.trim()) return;

    const linkedClient = taskForm.clientId
      ? clients.find((c) => c.id === taskForm.clientId)
      : null;

    const isReminder = taskForm.taskKind === "reminder";
    const selectedTargetMember =
      isReminder && taskForm.remindTarget !== "all"
        ? teamMembers.find((m) => m.id === taskForm.remindTarget)
        : null;

    const customHours = isReminder
      ? Math.max(1, parseInt(taskForm.reminderIntervalHours, 10) || 12)
      : null;

    const taskPayload = {
      title: taskForm.title.trim(),
      description: taskForm.description.trim(),
      clientId: linkedClient ? linkedClient.id : null,
      clientName: linkedClient ? linkedClient.fullName : null,
      isReminder,
      assignedToId: isReminder
        ? "reminder"
        : taskForm.assignedToId || currentUser?.id || "",
      remindTarget: isReminder ? taskForm.remindTarget || "all" : null,
      remindTargetName: isReminder
        ? taskForm.remindTarget === "all"
          ? "Whole Team"
          : selectedTargetMember?.name || "Member"
        : null,
      reminderIntervalHours: customHours,
      priority: taskForm.priority,
      createdById: currentUser?.id || null,
      createdByName: currentUser?.name || null,
    };

    if (taskModalMode === "edit" && editingTaskId) {
      store.updateTask(editingTaskId, taskPayload);
    } else {
      store.addTask({
        ...taskPayload,
        status: "todo",
        checklist: [],
        lastRemindedAt: isReminder ? new Date().toISOString() : null,
      });
    }

    setTaskForm({
      taskKind: "task",
      title: "",
      description: "",
      clientId: "",
      assignedToId: currentUser?.id || "",
      remindTarget: "all",
      reminderIntervalHours: 12,
      priority: "normal",
    });
    setIsAddOpen(false);
    setEditingTaskId(null);
  };

  const pendingCount = tasks.filter((t) => t.status !== "done").length;
  const myTasksCount = tasks.filter(
    (t) =>
      t.status !== "done" &&
      (t.assignedToId === currentUser?.id ||
        ((t.isReminder || t.assignedToId === "reminder") &&
          (t.remindTarget === currentUser?.id || t.remindTarget === "all" || !t.remindTarget)))
  ).length;
  const remindersCount = tasks.filter(
    (t) => (t.isReminder || t.assignedToId === "reminder") && t.status !== "done"
  ).length;
  const standaloneCount = tasks.filter(
    (t) =>
      !Boolean(t.clientId || t.fileId) &&
      !t.isReminder &&
      t.assignedToId !== "reminder" &&
      t.status !== "done"
  ).length;
  const filesCount = tasks.filter(
    (t) => Boolean(t.clientId || t.fileId) && t.status !== "done"
  ).length;
  const urgentCount = tasks.filter(
    (t) => t.priority === "urgent" && t.status !== "done"
  ).length;
  const doneCount = tasks.filter((t) => t.status === "done").length;

  // Custom dropdown options for task filter
  const taskFilterOptions = useMemo(
    () => [
      { value: "all", label: `All Tasks (${pendingCount})`, icon: CheckSquare },
      { value: "my", label: `My Tasks (${myTasksCount})`, icon: User },
      { value: "reminder", label: `Reminders (${remindersCount})`, icon: Bell },
      { value: "standalone", label: `General (${standaloneCount})`, icon: Pin },
      { value: "files", label: `Client Cases (${filesCount})`, icon: FolderOpen },
      { value: "urgent", label: `Urgent (${urgentCount})`, icon: AlertCircle, dot: "bg-red-500" },
      { value: "done", label: `Completed (${doneCount})`, icon: CheckCircle2 },
    ],
    [pendingCount, myTasksCount, remindersCount, standaloneCount, filesCount, urgentCount, doneCount]
  );

  // Custom dropdown options for Create New Task (no emojis, pure react icons)
  const clientFileOptions = useMemo(
    () => [
      { value: "", label: "General Office Task (No file linked)", icon: Pin },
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

  const memberAssigneeOptions = useMemo(
    () => [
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

  return (
    <div className="space-y-4 font-gsc" dir="ltr">
      {/* Page Header (Admin Style) */}
      <AdminPageHeader
        title={`Team Tasks (${pendingCount})`}
        actions={
          <AdminButton
            variant="primary"
            size="sm"
            icon={Plus}
            onClick={handleOpenAddTask}
          >
            Add Task
          </AdminButton>
        }
      />

      {/* Search and Filters Bar (Same line on mobile & desktop) */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1 min-w-0">
          <AdminInput
            placeholder="Search tasks..."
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
            options={taskFilterOptions}
            className="w-full"
            align="right"
          />
        </div>
      </div>

      {/* Task List */}
      <div className="space-y-3">
        {filteredTasks.length === 0 ? (
          <AdminCard className="border border-[#DADCE0] dark:border-[#3C4043]">
            <AdminEmptyState
              icon={CheckSquare}
              title="No Tasks Found"
              description={
                searchQuery
                  ? "No tasks match your search filter."
                  : "No tasks match this filter. Tap 'Add Task' to create one."
              }
              action={
                <AdminButton
                  variant="primary"
                  size="sm"
                  icon={Plus}
                  onClick={() => setIsAddOpen(true)}
                >
                  Add Task
                </AdminButton>
              }
            />
          </AdminCard>
        ) : (
          filteredTasks.map((task) => {
            const assignee = getAssigneeInfo(task.assignedToId);
            const totalCount = task.checklist ? task.checklist.length : 0;
            const completedCount = task.checklist
              ? task.checklist.filter((i) => i.completed).length
              : 0;

            return (
              <AdminCard
                key={task.id}
                className={`border border-[#DADCE0] dark:border-[#3C4043] transition-all ${
                  task.status === "done" ? "opacity-75" : ""
                }`}
              >
                {/* Header: Checkbox, Title, Priority, Arrow Options Dropdown */}
                <AdminCardHeader
                  className="bg-white dark:bg-[#282A2C]"
                  action={
                    <div className="flex items-center gap-1.5 shrink-0">
                      {getPriorityBadge(task.priority)}

                      {/* Arrow Icon Dropdown with Edit and Delete */}
                      <AdminActionMenu
                        title="Task actions"
                        items={[
                          {
                            label: "Edit",
                            icon: Pencil,
                            onClick: () => handleOpenEditTask(task),
                          },
                          {
                            label: "Delete",
                            icon: Trash2,
                            danger: true,
                            onClick: () => handleOpenDeleteTask(task),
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
                      aria-checked={task.status === "done"}
                      aria-label={`Mark task "${task.title}" as ${
                        task.status === "done" ? "incomplete" : "complete"
                      }`}
                      onClick={() => store.toggleTaskStatus(task.id)}
                      className="mt-0.5 p-1 -m-1 rounded-md text-[#5F6368] dark:text-[#9AA0A6] hover:text-[#1A73E8] dark:hover:text-[#8AB4F8] hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8]"
                    >
                      {task.status === "done" ? (
                        <CheckSquare className="w-4 h-4 text-[#1E8E3E] dark:text-[#81C995]" />
                      ) : (
                        <Square className="w-4 h-4" />
                      )}
                    </button>

                    <div className="min-w-0 flex-1">
                      <h3
                        className={`text-sm font-semibold tracking-tight text-[#202124] dark:text-[#E8EAED] leading-snug ${
                          task.status === "done" ? "line-through text-[#5F6368] dark:text-[#9AA0A6]" : ""
                        }`}
                      >
                        {task.title}
                      </h3>
                      {task.description && (
                        <p className="text-xs text-[#5F6368] dark:text-[#9AA0A6] mt-0.5 leading-relaxed">
                          {task.description}
                        </p>
                      )}
                    </div>
                  </div>
                </AdminCardHeader>

                {/* Content: Scope Tag + Checklist */}
                <AdminCardContent className="space-y-3 py-3 bg-white dark:bg-[#282A2C]">
                  {/* Scope Tag: Client File vs General Office Task */}
                  <div>
                    {task.clientId || task.fileId ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[#E8F0FE] dark:bg-[#004A77] text-[#1967D2] dark:text-[#C2E7FF] text-[11px] font-medium">
                        <FolderOpen className="w-3.5 h-3.5" />
                        <span>Case: {task.clientName || "Client File"}</span>
                      </span>
                    ) : task.isReminder || task.assignedToId === "reminder" ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[#FEF7E0] dark:bg-[#3C2E00] text-[#B06000] dark:text-[#FEEFC3] text-[11px] font-medium">
                        <Bell className="w-3.5 h-3.5" />
                        <span>⏰ {task.reminderIntervalHours || 12}h Reminder • {assignee.targetName}</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[#F1F3F4] dark:bg-[#303134] text-[#5F6368] dark:text-[#9AA0A6] text-[11px] font-medium">
                        <Pin className="w-3.5 h-3.5" />
                        <span>Office Duty (No file linked)</span>
                      </span>
                    )}
                  </div>

                  {/* Checklist Subtasks */}
                  {task.checklist && task.checklist.length > 0 && (
                    <div className="space-y-1 pt-1 border-t border-[#F0F4F9] dark:border-[#3C4043]">
                      <div className="flex items-center justify-between text-[11px] text-[#5F6368] dark:text-[#9AA0A6] mb-1">
                        <span>Checklist</span>
                        <span>
                          {completedCount} of {totalCount} completed
                        </span>
                      </div>

                      {task.checklist.map((item) => (
                        <div
                          key={item.id}
                          className="group flex items-center justify-between gap-2 text-xs py-1 px-1.5 rounded-lg hover:bg-[#F8FAFD] dark:hover:bg-[#303134] transition-colors"
                        >
                          <button
                            type="button"
                            role="checkbox"
                            aria-checked={item.completed}
                            aria-label={`Mark "${item.text}" as ${item.completed ? "incomplete" : "complete"}`}
                            onClick={() => store.toggleChecklistItem(task.id, item.id)}
                            className="flex items-center gap-2 flex-1 min-w-0 text-left cursor-pointer bg-transparent border-0 p-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#1A73E8] rounded"
                          >
                            {item.completed ? (
                              <CheckCircle2 className="w-3.5 h-3.5 text-[#1E8E3E] dark:text-[#81C995] shrink-0" />
                            ) : (
                              <Square className="w-3.5 h-3.5 text-[#5F6368] dark:text-[#9AA0A6] shrink-0" />
                            )}
                            <span
                              className={`text-xs truncate ${
                                item.completed
                                  ? "line-through text-[#5F6368] dark:text-[#9AA0A6]"
                                  : "text-[#202124] dark:text-[#E8EAED]"
                              }`}
                            >
                              {item.text}
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={(e) => handlePromptDeleteChecklistItem(task.id, item, e)}
                            className="opacity-70 sm:opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity p-1 rounded hover:bg-[#FCE8E6] text-[#5F6368] hover:text-[#D93025] dark:hover:bg-[#3C1E1E] dark:hover:text-[#F28B82] cursor-pointer shrink-0"
                            title="Delete checklist item"
                            aria-label={`Delete checklist item "${item.text}"`}
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Quick add checklist item */}
                  <form
                    onSubmit={(e) => handleAddChecklist(task.id, e)}
                    className="flex items-center gap-1.5 pt-1"
                  >
                    <input
                      type="text"
                      placeholder="Add subtask step..."
                      value={newChecklistText[task.id] || ""}
                      onChange={(e) =>
                        setNewChecklistText({
                          ...newChecklistText,
                          [task.id]: e.target.value,
                        })
                      }
                      className="flex-1 px-2.5 py-1 text-base sm:text-xs border border-[#DADCE0] dark:border-[#3C4043] rounded-md bg-white dark:bg-[#202124] text-[#202124] dark:text-[#E8EAED] placeholder:text-[#5F6368] focus:outline-none focus:border-[#1A73E8]"
                    />
                    <AdminButton variant="secondary" size="xs" type="submit">
                      Add
                    </AdminButton>
                  </form>
                </AdminCardContent>

                {/* SubStrip: Assignee / Reminder */}
                <AdminCardSubStrip className="bg-[#F8FAFD] dark:bg-[#202124]">
                  {assignee.isReminder ? (
                    <div className="flex items-center gap-1.5 text-xs text-[#B06000] dark:text-[#FEEFC3] font-medium">
                      <Bell className="w-3.5 h-3.5 text-[#B06000]" />
                      <span>{task.reminderIntervalHours || 12}h Reminder • Reminding: {assignee.targetName}</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-xs">
                      <div
                        className={`w-5 h-5 rounded-full ${assignee.color || "bg-blue-600"} text-white text-[9px] font-bold flex items-center justify-center`}
                      >
                        {assignee.avatar}
                      </div>
                      <span className="text-[#5F6368] dark:text-[#9AA0A6]">
                        Assigned to:{" "}
                        <strong className="text-[#202124] dark:text-[#E8EAED]">
                          {assignee.name}
                        </strong>{" "}
                        {assignee.id === currentUser?.id ? "(You)" : ""}
                      </span>
                    </div>
                  )}
                </AdminCardSubStrip>
              </AdminCard>
            );
          })
        )}
      </div>

      {/* Add / Edit Task Modal (AdminModal) */}
      <AdminModal
        open={isAddOpen}
        onClose={() => {
          setIsAddOpen(false);
          setEditingTaskId(null);
        }}
        title={taskModalMode === "edit" ? "Edit Task" : "Create New Task"}
        description={
          taskModalMode === "edit"
            ? "Update task assignments, instructions, or priority"
            : "Assign a duty, client case, or office reminder"
        }
      >
        <form onSubmit={handleSaveTask} className="space-y-3">
          {/* Segmented Type Switcher: Standard Task vs 12-Hour Reminder */}
          <div>
            <label className="block text-xs font-medium text-[#5F6368] dark:text-[#9AA0A6] mb-1.5">
              Task Type
            </label>
            <div className="grid grid-cols-2 p-1 rounded-lg bg-[#F1F3F4] dark:bg-[#202124] border border-[#DADCE0] dark:border-[#3C4043] gap-1">
              <button
                type="button"
                onClick={() => setTaskForm({ ...taskForm, taskKind: "task" })}
                className={`py-1.5 px-3 rounded-md text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                  taskForm.taskKind === "task"
                    ? "bg-white dark:bg-[#303134] text-[#1A73E8] dark:text-[#8AB4F8] shadow-sm"
                    : "text-[#5F6368] dark:text-[#9AA0A6] hover:text-[#202124] dark:hover:text-[#E8EAED]"
                }`}
              >
                <CheckSquare className="w-3.5 h-3.5" />
                <span>Standard Task</span>
              </button>
              <button
                type="button"
                onClick={() => setTaskForm({ ...taskForm, taskKind: "reminder" })}
                className={`py-1.5 px-3 rounded-md text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                  taskForm.taskKind === "reminder"
                    ? "bg-white dark:bg-[#303134] text-[#B06000] dark:text-[#FEEFC3] shadow-sm"
                    : "text-[#5F6368] dark:text-[#9AA0A6] hover:text-[#B06000]"
                }`}
              >
                <Bell className="w-3.5 h-3.5 text-[#E37400]" />
                <span>12h Reminder</span>
              </button>
            </div>
          </div>

          <AdminInput
            label="Task Title"
            required
            placeholder="e.g. Prepare written appeal for Extranjería"
            value={taskForm.title}
            onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
          />

          <AdminDropdown
            label="Link to Client File (Optional)"
            value={taskForm.clientId}
            onChange={(val) => setTaskForm({ ...taskForm, clientId: val })}
            options={clientFileOptions}
            className="w-full"
          />

          <div className="grid grid-cols-2 gap-3">
            {taskForm.taskKind === "task" ? (
              <AdminDropdown
                label="Assign To"
                value={taskForm.assignedToId}
                onChange={(val) => setTaskForm({ ...taskForm, assignedToId: val })}
                options={memberAssigneeOptions}
                className="w-full"
              />
            ) : (
              <AdminDropdown
                label="Who to Remind"
                value={taskForm.remindTarget}
                onChange={(val) => setTaskForm({ ...taskForm, remindTarget: val })}
                options={reminderTargetOptions}
                className="w-full"
              />
            )}

            <AdminDropdown
              label="Priority"
              value={taskForm.priority}
              onChange={(val) => setTaskForm({ ...taskForm, priority: val })}
              options={priorityOptions}
              className="w-full"
            />
          </div>

          {taskForm.taskKind === "reminder" && (
            <div className="space-y-2 p-3 rounded-lg bg-[#FEF7E0] dark:bg-[#3C2E00] border border-[#FEEFC3]/40">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-[#202124] dark:text-[#E8EAED] flex items-center gap-1.5">
                  <Bell className="w-3.5 h-3.5 text-[#E37400]" />
                  <span>Remind Every (Hours)</span>
                </label>
                <span className="text-xs font-mono font-bold text-[#B06000] dark:text-[#FEEFC3]">
                  Every {taskForm.reminderIntervalHours || 12} hr{(taskForm.reminderIntervalHours || 12) === 1 ? "" : "s"}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min="1"
                  max="720"
                  required
                  value={taskForm.reminderIntervalHours || 12}
                  onChange={(e) =>
                    setTaskForm({
                      ...taskForm,
                      reminderIntervalHours: Math.max(1, parseInt(e.target.value, 10) || 1),
                    })
                  }
                  className="w-20 px-2.5 py-1.5 text-xs border border-[#DADCE0] dark:border-[#5F6368] rounded-md bg-white dark:bg-[#202124] text-[#202124] dark:text-[#E8EAED] font-mono focus:outline-none focus:border-[#1A73E8]"
                  placeholder="12"
                />
                <span className="text-xs text-[#5F6368] dark:text-[#9AA0A6]">hours</span>

                {/* Preset quick buttons */}
                <div className="flex items-center gap-1 ml-auto flex-wrap">
                  {[1, 2, 4, 8, 12, 24].map((hrs) => (
                    <button
                      key={hrs}
                      type="button"
                      onClick={() => setTaskForm({ ...taskForm, reminderIntervalHours: hrs })}
                      className={`px-2 py-1 rounded text-[11px] font-medium transition-all cursor-pointer ${
                        (taskForm.reminderIntervalHours || 12) === hrs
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
                Sends a phone notification and updates the app icon badge every <strong>{taskForm.reminderIntervalHours || 12} hours</strong> to <strong>{taskForm.remindTarget === "all" ? "the entire team" : "the selected member"}</strong> until completed.
              </p>
            </div>
          )}

          <AdminTextarea
            label="Description / Instructions"
            rows={2}
            placeholder="Details, requirements, or links..."
            value={taskForm.description}
            onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
          />

          <div className="pt-2 flex justify-end gap-2">
            <AdminButton
              variant="secondary"
              onClick={() => {
                setIsAddOpen(false);
                setEditingTaskId(null);
              }}
            >
              Cancel
            </AdminButton>
            <AdminButton variant="primary" type="submit">
              {taskModalMode === "edit" ? "Save Changes" : "Create Task"}
            </AdminButton>
          </div>
        </form>
      </AdminModal>

      {/* Delete Task Confirmation Modal */}
      <AdminConfirmModal
        open={deleteTaskConfirmOpen}
        onClose={() => {
          setDeleteTaskConfirmOpen(false);
          setTaskToDelete(null);
        }}
        onConfirm={handleConfirmDeleteTask}
        title="Delete Task"
        description={`Are you sure you want to delete "${taskToDelete?.title || ""}"? This action cannot be undone.`}
        confirmLabel="Delete Task"
        cancelLabel="Cancel"
        variant="danger"
      />

      {/* Delete Checklist Item Confirmation Modal */}
      <AdminConfirmModal
        open={deleteChecklistConfirmOpen}
        onClose={() => {
          setDeleteChecklistConfirmOpen(false);
          setCheckItemToDelete(null);
        }}
        onConfirm={handleConfirmDeleteChecklistItem}
        title="Delete Checklist Item?"
        description={`Are you sure you want to remove "${checkItemToDelete?.item?.text}" from this checklist?`}
        confirmLabel="Delete Item"
        cancelLabel="Cancel"
        variant="danger"
      />
    </div>
  );
}
