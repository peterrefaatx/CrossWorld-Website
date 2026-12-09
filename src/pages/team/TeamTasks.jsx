import React, { useState, useMemo, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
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
  Calendar,
  Clock,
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
  AdminFiltersPopover,
} from "@/components/admin";

export default function TeamTasks() {
  const { tasks, clients, teamMembers, currentUser, store } = useTeamData();

  // Search & Filter state
  const [searchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(() => searchParams.get("q") || "");
  const [highlightedTaskId, setHighlightedTaskId] = useState(() => searchParams.get("taskId") || null);
  const [filter, setFilter] = useState("all"); // 'all' | 'my' | 'standalone' | 'files' | 'urgent' | 'done'
  const [priorityFilter, setPriorityFilter] = useState("all"); // 'all' | 'urgent' | 'high' | 'normal'
  const [newChecklistText, setNewChecklistText] = useState({});
  const [isAddOpen, setIsAddOpen] = useState(false);

  // Collapsible tasks state (Set of expanded task IDs)
  const [expandedTasks, setExpandedTasks] = useState(() => {
    const tid = searchParams.get("taskId");
    return tid ? new Set([tid]) : new Set();
  });

  useEffect(() => {
    const qParam = searchParams.get("q");
    const tidParam = searchParams.get("taskId");
    if (qParam !== null) {
      setSearchQuery(qParam);
    }
    if (tidParam) {
      setHighlightedTaskId(tidParam);
      const target = (tasks || []).find((t) => t.id === tidParam);
      if (target) {
        setFilter(target.status === "done" ? "done" : "all");
        setPriorityFilter("all");
        setSearchQuery("");
      }
      setExpandedTasks((prev) => {
        const next = new Set(prev);
        next.add(tidParam);
        return next;
      });
      const timer = setTimeout(() => {
        const el = document.querySelector(`[data-task-id="${CSS.escape(tidParam)}"]`);
        if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 120);
      return () => clearTimeout(timer);
    } else {
      setHighlightedTaskId(null);
    }
  }, [searchParams, tasks]);

  const toggleTaskExpanded = (taskId) => {
    setExpandedTasks((prev) => {
      const next = new Set(prev);
      if (next.has(taskId)) {
        next.delete(taskId);
      } else {
        next.add(taskId);
      }
      return next;
    });
  };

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
    assignedToId: "", // Chosen member for task
    priority: "normal",
    dueDate: "",
  });

  // Only consider standard tasks (reminders are separated into their own dedicated Reminders tab)
  const standardTasks = useMemo(() => {
    return (tasks || []).filter(
      (t) => Boolean(t && !t.isReminder && t.assignedToId !== "reminder")
    );
  }, [tasks]);

  // Filtered tasks (standard tasks only)
  const filteredTasks = useMemo(() => {
    return standardTasks.filter((t) => {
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
      const isMine = t.assignedToId === currentUser?.id || t.assignedToId === "all";

      let matchesFilter = true;
      if (filter === "my") matchesFilter = isMine && t.status !== "done";
      else if (filter === "standalone") matchesFilter = !isClientLinked && t.status !== "done";
      else if (filter === "files") matchesFilter = isClientLinked && t.status !== "done";
      else if (filter === "urgent") matchesFilter = t.priority === "urgent" && t.status !== "done";
      else if (filter === "done") matchesFilter = t.status === "done";
      else matchesFilter = t.status !== "done"; // 'all' shows all pending tasks

      if (!matchesFilter) return false;

      if (priorityFilter !== "all" && t.priority !== priorityFilter) {
        return false;
      }

      return true;
    });
  }, [standardTasks, filter, priorityFilter, searchQuery, currentUser]);

  const getAssigneeInfo = (task) => {
    const assignedId = typeof task === "string" ? task : task?.assignedToId;
    if (assignedId === "all") {
      return {
        id: "all",
        name: "Whole Team",
        avatar: <Users className="w-3 h-3 text-white" />,
        color: "bg-indigo-600 dark:bg-indigo-500",
        targetName: "Whole Team (Everyone)",
      };
    }
    const member = teamMembers.find((m) => m.id === assignedId);
    if (member) {
      return {
        ...member,
        targetName: member.name,
      };
    }
    return {
      id: "unknown",
      name: "Unassigned",
      avatar: "CW",
      color: "bg-blue-600 text-white",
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

  const getDueDateBadge = (dueDate) => {
    if (!dueDate) return null;
    try {
      const target = new Date(dueDate);
      const now = new Date();
      const diffTime = target.setHours(0, 0, 0, 0) - now.setHours(0, 0, 0, 0);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays < 0) {
        return (
          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400 border border-rose-200 dark:border-rose-900/50 inline-flex items-center gap-1 shrink-0">
            <Calendar className="w-3 h-3" />
            <span>Overdue ({Math.abs(diffDays)}d)</span>
          </span>
        );
      }
      if (diffDays === 0) {
        return (
          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400 border border-amber-200 dark:border-amber-900/50 inline-flex items-center gap-1 shrink-0">
            <Clock className="w-3 h-3" />
            <span>Due Today</span>
          </span>
        );
      }
      if (diffDays <= 3) {
        return (
          <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400 inline-flex items-center gap-1 shrink-0">
            <Clock className="w-3 h-3" />
            <span>Due in {diffDays}d</span>
          </span>
        );
      }
      return (
        <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-[#F1F3F4] text-[#5F6368] dark:bg-[#162C46] dark:text-[#94ADC7] inline-flex items-center gap-1 shrink-0">
          <Calendar className="w-3 h-3" />
          <span>Due {dueDate}</span>
        </span>
      );
    } catch {
      return null;
    }
  };

  const handleAddChecklist = (taskId, e) => {
    e.preventDefault();
    const text = newChecklistText[taskId]?.trim();
    if (!text) return;

    store.addChecklistItem(taskId, text);
    setNewChecklistText((prev) => ({ ...prev, [taskId]: "" }));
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
      assignedToId: currentUser?.id || (teamMembers[0]?.id || ""),
      priority: "normal",
      dueDate: "",
    });
    setIsAddOpen(true);
  };

  // Keyboard Shortcut: 'n' opens Add Task modal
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
        if (!isAddOpen && !deleteTaskConfirmOpen && !deleteChecklistConfirmOpen) {
          e.preventDefault();
          handleOpenAddTask();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isAddOpen, deleteTaskConfirmOpen, deleteChecklistConfirmOpen]);

  const handleOpenEditTask = (task) => {
    setTaskModalMode("edit");
    setEditingTaskId(task.id);
    setTaskForm({
      title: task.title || "",
      description: task.description || "",
      clientId: task.clientId || "",
      assignedToId: task.assignedToId || currentUser?.id || "",
      priority: task.priority || "normal",
      dueDate: task.dueDate || "",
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
    toast.success(`Deleted task "${taskToDelete.title}"`);
  };

  const handleToggleTaskStatus = (task) => {
    const isCompleting = task.status !== "done";
    store.toggleTaskStatus(task.id, currentUser);
    if (isCompleting) {
      toast.success(`Completed "${task.title}"`, {
        action: {
          label: "Undo",
          onClick: () => store.toggleTaskStatus(task.id, currentUser),
        },
        duration: 5000,
      });
    } else {
      toast.info(`Reopened "${task.title}"`);
    }
  };

  const handleSaveTask = (e) => {
    e.preventDefault();
    if (!taskForm.title.trim()) return;

    const linkedClient = taskForm.clientId
      ? clients.find((c) => c.id === taskForm.clientId)
      : null;

    const taskPayload = {
      title: taskForm.title.trim(),
      description: taskForm.description.trim(),
      clientId: linkedClient ? linkedClient.id : null,
      clientName: linkedClient ? linkedClient.fullName : null,
      isReminder: false,
      assignedToId: taskForm.assignedToId || currentUser?.id || "",
      priority: taskForm.priority,
      dueDate: taskForm.dueDate || null,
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
      });
      // Ensure the newly added task is immediately visible regardless of previous filter
      if (filter !== "all") {
        setFilter("all");
      }
      if (searchQuery) {
        setSearchQuery("");
      }
    }

    setTaskForm({
      title: "",
      description: "",
      clientId: "",
      assignedToId: currentUser?.id || "",
      priority: "normal",
      dueDate: "",
    });
    setIsAddOpen(false);
    setEditingTaskId(null);
  };

  const pendingCount = standardTasks.filter((t) => t.status !== "done").length;
  const myTasksCount = standardTasks.filter(
    (t) => (t.assignedToId === currentUser?.id || t.assignedToId === "all") && t.status !== "done"
  ).length;
  const standaloneCount = standardTasks.filter(
    (t) => !Boolean(t.clientId || t.fileId) && t.status !== "done"
  ).length;
  const filesCount = standardTasks.filter(
    (t) => Boolean(t.clientId || t.fileId) && t.status !== "done"
  ).length;
  const urgentCount = standardTasks.filter(
    (t) => t.priority === "urgent" && t.status !== "done"
  ).length;
  const doneCount = standardTasks.filter((t) => t.status === "done").length;

  // Custom dropdown options for task filter
  const taskFilterOptions = useMemo(
    () => [
      { value: "all", label: `All Tasks (${pendingCount})`, icon: CheckSquare },
      { value: "my", label: `My Tasks (${myTasksCount})`, icon: User },
      { value: "standalone", label: `General (${standaloneCount})`, icon: Pin },
      { value: "files", label: `Client Cases (${filesCount})`, icon: FolderOpen },
      { value: "urgent", label: `Urgent (${urgentCount})`, icon: AlertCircle, dot: "bg-red-500" },
      { value: "done", label: `Completed (${doneCount})`, icon: CheckCircle2 },
    ],
    [pendingCount, myTasksCount, standaloneCount, filesCount, urgentCount, doneCount]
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

  const areAllExpanded = useMemo(() => {
    if (filteredTasks.length === 0) return false;
    return filteredTasks.every((t) => expandedTasks.has(t.id));
  }, [filteredTasks, expandedTasks]);

  const toggleAllExpanded = () => {
    if (areAllExpanded) {
      setExpandedTasks(new Set());
    } else {
      setExpandedTasks(new Set(filteredTasks.map((t) => t.id)));
    }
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
            onClick={handleOpenAddTask}
          >
            Add Task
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
            placeholder="Search tasks... (/)"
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
              id: "status",
              label: "Task Status",
              value: filter,
              onChange: setFilter,
              options: taskFilterOptions,
              defaultValue: "all",
            },
            {
              id: "priority",
              label: "Priority",
              value: priorityFilter,
              onChange: setPriorityFilter,
              options: [
                { value: "all", label: "All Priorities" },
                { value: "urgent", label: "Urgent", dot: "bg-red-500" },
                { value: "high", label: "High", dot: "bg-amber-500" },
                { value: "normal", label: "Normal", dot: "bg-blue-500" },
              ],
              defaultValue: "all",
            },
          ]}
        />
      </div>

      {/* Expand/Collapse action */}
      {filteredTasks.length > 0 && (
        <div className="flex justify-end px-1 font-gsc">
          <button
            type="button"
            onClick={toggleAllExpanded}
            className="text-xs font-medium text-[#1A73E8] dark:text-[#8AB4F8] hover:underline cursor-pointer"
          >
            {areAllExpanded ? "Collapse All" : "Expand All"}
          </button>
        </div>
      )}

      {/* Task List */}
      <div className="space-y-3">
        {filteredTasks.length === 0 ? (
          <AdminCard className="border border-[#DADCE0]/40 dark:border-[#213D5D]/40 shadow-none bg-white dark:bg-[#0F2136] rounded-xl">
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
            const isExpanded = expandedTasks.has(task.id);

            return (
              <AdminCard
                key={task.id}
                data-task-id={task.id}
                className={`border border-[#DADCE0]/40 dark:border-[#213D5D]/40 shadow-none rounded-xl overflow-hidden bg-white dark:bg-[#0F2136] transition-colors ${
                  task.status === "done" ? "opacity-75" : ""
                } ${
                  highlightedTaskId === task.id
                    ? "ring-2 ring-[#1A73E8] bg-[#E8F0FE]/30 dark:bg-[#0E4B82]/25"
                    : ""
                }`}
              >
                {/* Header: Checkbox, Title, Subtasks Badge, Priority, Actions & Expand Chevron */}
                <AdminCardHeader
                  className="bg-white dark:bg-[#0F2136] cursor-pointer select-none"
                  onClick={() => toggleTaskExpanded(task.id)}
                  action={
                    <div
                      className="flex items-center gap-1.5 shrink-0"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {getDueDateBadge(task.dueDate)}

                      {/* Compact Assignee Avatar visible collapsed and expanded */}
                      <div
                        className={`w-5 h-5 rounded-full ${assignee.color || "bg-blue-600"
                          } text-white text-[9px] font-bold flex items-center justify-center shrink-0`}
                        title={`Assigned to: ${assignee.name}`}
                        aria-label={`Assigned to: ${assignee.name}`}
                      >
                        {assignee.avatar}
                      </div>

                      {/* Arrow Icon Dropdown with Edit and Delete (only when expanded) */}
                      {isExpanded && (
                        <AdminActionMenu
                          title="Task actions"
                          items={[
                            {
                              label: task.status === "done" ? "Mark Incomplete" : "Mark as Complete",
                              icon: task.status === "done" ? Square : CheckSquare,
                              onClick: () => handleToggleTaskStatus(task),
                            },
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
                      )}

                      {/* Expand / Collapse Chevron */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleTaskExpanded(task.id);
                        }}
                        className="w-8 h-8 flex items-center justify-center rounded-lg text-[#6B7280] dark:text-[#94ADC7] hover:text-[#111827] dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
                        aria-expanded={isExpanded}
                        title={isExpanded ? "Collapse task" : "Expand task"}
                      >
                        <motion.div
                          animate={{ rotate: isExpanded ? 180 : 0 }}
                          transition={{ duration: 0.2, ease: "easeInOut" }}
                        >
                          <ChevronDown className="w-3.5 h-3.5" />
                        </motion.div>
                      </button>
                    </div>
                  }
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={task.status === "done"}
                        aria-label={`Mark task "${task.title}" as ${task.status === "done" ? "incomplete" : "complete"
                          }`}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleTaskStatus(task);
                        }}
                        className="w-5 h-5 flex items-center justify-center rounded text-[#5F6368] dark:text-[#94ADC7] hover:text-[#111827] dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111827]/20 dark:focus-visible:ring-white/30"
                      >
                        {task.status === "done" ? (
                          <CheckSquare className="w-4 h-4 text-[#1E8E3E] dark:text-[#81C995]" />
                        ) : (
                          <Square className="w-4 h-4" />
                        )}
                      </button>

                      <h3
                        className={`text-sm font-semibold tracking-tight text-[#111827] dark:text-[#E8F0F8] leading-snug truncate ${task.status === "done" ? "line-through text-[#6B7280] dark:text-[#94ADC7]" : ""
                          }`}
                      >
                        {task.title}
                      </h3>
                    </div>

                    {task.description && !isExpanded && (
                      <p className="text-xs text-[#6B7280] dark:text-[#94ADC7] mt-1 pl-[30px] truncate max-w-md">
                        {task.description}
                      </p>
                    )}
                  </div>
                </AdminCardHeader>

                {/* Collapsible Content */}
                <AnimatePresence initial={false}>
                  {isExpanded && (
                    <motion.div
                      key={`task-body-${task.id}`}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2, ease: "easeInOut" }}
                      className="overflow-hidden"
                    >
                      {/* Content: Full Description + Checklist */}
                      <AdminCardContent className="space-y-3 py-3 bg-white dark:bg-[#0F2136] border-t border-[#F3F4F6] dark:border-[#1C3654]">
                        {task.description && (
                          <p className="text-xs text-[#6B7280] dark:text-[#94ADC7] leading-relaxed">
                            {task.description}
                          </p>
                        )}

                        {/* Checklist Subtasks (Uiverse Aether Checkset) */}
                        {task.checklist && task.checklist.length > 0 && (
                          <fieldset className="aether-checkset">
                            <legend className="aether-checkset__legend">
                              Subtasks • {completedCount} / {totalCount}
                            </legend>

                            {task.checklist.map((item, idx) => (
                              <label key={item.id} className="aether-check group">
                                <input
                                  type="checkbox"
                                  className="aether-check__input"
                                  checked={!!item.completed}
                                  onChange={() => store.toggleChecklistItem(task.id, item.id)}
                                />
                                <span className="aether-check__box" aria-hidden="true">
                                  <svg
                                    className="aether-check__mark"
                                    xmlns="http://www.w3.org/2000/svg"
                                    width="10"
                                    height="10"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="3"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  >
                                    <path d="M5 12l5 5l10 -10"></path>
                                  </svg>
                                </span>
                                <span
                                  className={`aether-check__label ${item.completed ? "line-through opacity-50" : ""
                                    }`}
                                >
                                  {item.text}
                                </span>
                                <div className="flex items-center gap-2 ml-auto">
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.preventDefault();
                                      e.stopPropagation();
                                      handlePromptDeleteChecklistItem(task.id, item, e);
                                    }}
                                    className="opacity-70 sm:opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity p-1 rounded hover:bg-[#FCE8E6] text-[#6B7280] hover:text-[#D93025] dark:hover:bg-[#3C1E1E] dark:hover:text-[#F28B82] cursor-pointer shrink-0"
                                    title="Delete checklist item"
                                    aria-label={`Delete checklist item "${item.text}"`}
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </button>
                                </div>
                              </label>
                            ))}
                          </fieldset>
                        )}

                        {/* Quick add checklist item */}
                        <form
                          onSubmit={(e) => handleAddChecklist(task.id, e)}
                          className="flex items-center gap-2 pt-1"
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
                            className="flex-1 h-10 px-3.5 text-[13px] rounded-xl bg-white dark:bg-[#162C46] border-0 text-[#202124] dark:text-[#E8F0F8] placeholder:text-[#5F6368] dark:placeholder:text-[#94ADC7] shadow-xs focus:outline-none focus:ring-2 focus:ring-[#1A73E8]/30 dark:focus:ring-[#8AB4F8]/40"
                          />
                          <AdminButton variant="secondary" size="sm" type="submit">
                            Add
                          </AdminButton>
                        </form>
                      </AdminCardContent>

                      {/* SubStrip: Assignee, Linked File & Priority */}
                      <AdminCardSubStrip className="bg-[#F8FAFD] dark:bg-[#081726]">
                        <div className="flex flex-wrap items-center justify-between gap-2.5 text-xs w-full">
                          {/* Assignee */}
                          <div className="flex items-center gap-2">
                            <div
                              className={`w-5 h-5 rounded-full ${assignee.color || "bg-blue-600"
                                } text-white text-[9px] font-bold flex items-center justify-center`}
                            >
                              {assignee.avatar}
                            </div>
                            <span className="text-[#6B7280] dark:text-[#94ADC7]">
                              Assigned to:{" "}
                              <strong className="text-[#111827] dark:text-[#E8F0F8]">
                                {assignee.name}
                              </strong>{" "}
                              {assignee.id === currentUser?.id ? "(You)" : ""}
                            </span>
                          </div>

                          {/* Linked File & Priority Next to Assigned To */}
                          <div className="flex items-center gap-2 flex-wrap">
                            {task.clientId || task.fileId ? (
                              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-medium bg-[#E8F0FE] text-[#1967D2] dark:bg-[#1A3048] dark:text-[#8AB4F8]">
                                <FolderOpen className="w-3.5 h-3.5" />
                                <span>Case: {task.clientName || "Client File"}</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-medium bg-[#F1F3F4] text-[#5F6368] dark:bg-[#162C46] dark:text-[#94ADC7]">
                                <Pin className="w-3.5 h-3.5" />
                                <span>Office Duty</span>
                              </span>
                            )}

                            {getPriorityBadge(task.priority)}
                          </div>
                        </div>
                      </AdminCardSubStrip>
                    </motion.div>
                  )}
                </AnimatePresence>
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
            <AdminDropdown
              label="Assign To"
              value={taskForm.assignedToId}
              onChange={(val) => setTaskForm({ ...taskForm, assignedToId: val })}
              options={memberAssigneeOptions}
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
