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

  // Task options menu state
  const [menuOpenTaskId, setMenuOpenTaskId] = useState(null);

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
    title: "",
    description: "",
    clientId: "",
    assignedToId: "reminder", // Default or select member
    priority: "normal",
  });

  // Close task action dropdown on click outside or Escape
  useEffect(() => {
    if (!menuOpenTaskId) return;
    const handleOutside = () => setMenuOpenTaskId(null);
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setMenuOpenTaskId(null);
    };
    window.addEventListener("click", handleOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("click", handleOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpenTaskId]);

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
      const isReminder = t.assignedToId === "reminder";
      const isMine = t.assignedToId === currentUser?.id;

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

  const getAssigneeInfo = (assignedId) => {
    if (assignedId === "reminder") {
      return {
        id: "reminder",
        name: "Reminder (Team-Wide)",
        avatar: "R",
        color: "bg-[#FEF7E0] dark:bg-[#3C2E00] text-[#B06000] dark:text-[#FEEFC3]",
        isReminder: true,
      };
    }
    const member = teamMembers.find((m) => m.id === assignedId);
    if (member) {
      return {
        ...member,
        isReminder: false,
      };
    }
    return {
      id: "unknown",
      name: "Team",
      avatar: "CW",
      color: "bg-blue-600 text-white",
      isReminder: false,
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
      title: "",
      description: "",
      clientId: "",
      assignedToId: "reminder",
      priority: "normal",
    });
    setIsAddOpen(true);
  };

  const handleOpenEditTask = (task) => {
    setTaskModalMode("edit");
    setEditingTaskId(task.id);
    setTaskForm({
      title: task.title || "",
      description: task.description || "",
      clientId: task.clientId || "",
      assignedToId: task.assignedToId || "reminder",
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

    if (taskModalMode === "edit" && editingTaskId) {
      store.updateTask(editingTaskId, {
        title: taskForm.title.trim(),
        description: taskForm.description.trim(),
        clientId: linkedClient ? linkedClient.id : null,
        clientName: linkedClient ? linkedClient.fullName : null,
        assignedToId: taskForm.assignedToId || "reminder",
        priority: taskForm.priority,
      });
    } else {
      store.addTask({
        title: taskForm.title.trim(),
        description: taskForm.description.trim(),
        clientId: linkedClient ? linkedClient.id : null,
        clientName: linkedClient ? linkedClient.fullName : null,
        assignedToId: taskForm.assignedToId || "reminder",
        priority: taskForm.priority,
        status: "todo",
        checklist: [],
      });
    }

    setTaskForm({
      title: "",
      description: "",
      clientId: "",
      assignedToId: "reminder",
      priority: "normal",
    });
    setIsAddOpen(false);
    setEditingTaskId(null);
  };

  const pendingCount = tasks.filter((t) => t.status !== "done").length;
  const myTasksCount = tasks.filter(
    (t) => t.assignedToId === currentUser?.id && t.status !== "done"
  ).length;
  const remindersCount = tasks.filter(
    (t) => t.assignedToId === "reminder" && t.status !== "done"
  ).length;
  const standaloneCount = tasks.filter(
    (t) => !Boolean(t.clientId || t.fileId) && t.assignedToId !== "reminder" && t.status !== "done"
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

  const assigneeOptions = useMemo(
    () => [
      { value: "reminder", label: "Reminder (Team-Wide)", icon: Bell },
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
                      <div className="relative">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setMenuOpenTaskId(menuOpenTaskId === task.id ? null : task.id);
                          }}
                          className={`p-1 rounded-md text-[#5F6368] dark:text-[#9AA0A6] hover:text-[#202124] dark:hover:text-[#E8EAED] hover:bg-[#F1F3F4] dark:hover:bg-[#3C4043] transition-colors cursor-pointer ${
                            menuOpenTaskId === task.id ? "bg-[#F1F3F4] dark:bg-[#3C4043] text-[#202124] dark:text-[#E8EAED]" : ""
                          }`}
                          title="Task actions"
                          aria-label="Task actions"
                        >
                          <ChevronDown
                            className={`w-3.5 h-3.5 transition-transform duration-150 ${
                              menuOpenTaskId === task.id ? "rotate-180" : ""
                            }`}
                          />
                        </button>

                        {menuOpenTaskId === task.id && (
                          <div
                            role="menu"
                            className="absolute right-0 mt-1 z-30 w-32 rounded-xl border border-[#DADCE0] dark:border-[#3C4043] bg-white dark:bg-[#202124] shadow-[0_4px_24px_rgba(60,64,67,0.2)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.6)] p-1 overflow-hidden animate-in fade-in zoom-in-95 duration-100"
                          >
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setMenuOpenTaskId(null);
                                handleOpenEditTask(task);
                              }}
                              className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#202124] dark:text-[#E8EAED] hover:bg-[#F1F3F4] dark:hover:bg-[#282A2C] transition-colors text-left cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5 text-[#5F6368] dark:text-[#9AA0A6]" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setMenuOpenTaskId(null);
                                handleOpenDeleteTask(task);
                              }}
                              className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#D93025] dark:text-[#F28B82] hover:bg-[#FCE8E6] dark:hover:bg-[#3C1E1E] transition-colors text-left cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Delete</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  }
                >
                  <div className="flex items-start gap-2.5 min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={() => store.toggleTaskStatus(task.id)}
                      className="mt-0.5 text-[#5F6368] hover:text-[#1A73E8] cursor-pointer shrink-0"
                    >
                      {task.status === "done" ? (
                        <CheckSquare className="w-4 h-4 text-[#1E8E3E]" />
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
                    ) : task.assignedToId === "reminder" ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[#FEF7E0] dark:bg-[#3C2E00] text-[#B06000] dark:text-[#FEEFC3] text-[11px] font-medium">
                        <Bell className="w-3.5 h-3.5" />
                        <span>General Team Reminder</span>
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
                          <div
                            onClick={() => store.toggleChecklistItem(task.id, item.id)}
                            className="flex items-center gap-2 flex-1 min-w-0 cursor-pointer"
                          >
                            {item.completed ? (
                              <CheckCircle2 className="w-3.5 h-3.5 text-[#1E8E3E] shrink-0" />
                            ) : (
                              <Square className="w-3.5 h-3.5 text-[#5F6368] shrink-0" />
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
                          </div>

                          <button
                            type="button"
                            onClick={(e) => handlePromptDeleteChecklistItem(task.id, item, e)}
                            className="opacity-70 sm:opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity p-1 rounded hover:bg-[#FCE8E6] text-[#5F6368] hover:text-[#D93025] dark:hover:bg-[#3C1E1E] dark:hover:text-[#F28B82] cursor-pointer shrink-0"
                            title="Delete checklist item"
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
                      className="flex-1 px-2.5 py-1 text-xs border border-[#DADCE0] dark:border-[#3C4043] rounded-md bg-white dark:bg-[#202124] text-[#202124] dark:text-[#E8EAED] placeholder:text-[#5F6368] focus:outline-none focus:border-[#1A73E8]"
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
                      <span>Reminder (Team-Wide)</span>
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
            {/* Assign To with Reminder option */}
            <AdminDropdown
              label="Assign To"
              value={taskForm.assignedToId}
              onChange={(val) => setTaskForm({ ...taskForm, assignedToId: val })}
              options={assigneeOptions}
              className="w-full"
            />

            <AdminDropdown
              label="Priority"
              value={taskForm.priority}
              onChange={(val) => setTaskForm({ ...taskForm, priority: val })}
              options={priorityOptions}
              className="w-full"
            />
          </div>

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
