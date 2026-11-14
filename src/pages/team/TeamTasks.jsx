import React, { useState, useMemo } from "react";
import {
  CheckSquare,
  Square,
  AlertCircle,
  FolderOpen,
  Plus,
  Trash2,
  CheckCircle2,
  Pin,
  Shield,
  Layers,
  Bell,
  User,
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

export default function TeamTasks() {
  const { tasks, clients, teamMembers, currentUser, store } = useTeamData();

  // Filter: all tasks appear across all members
  const [filter, setFilter] = useState("all"); // 'all' | 'my' | 'reminder' | 'standalone' | 'files' | 'urgent' | 'done'
  const [newChecklistText, setNewChecklistText] = useState({});
  const [isAddOpen, setIsAddOpen] = useState(false);

  // New task form state
  const [taskForm, setTaskForm] = useState({
    title: "",
    description: "",
    clientId: "",
    assignedToId: "reminder", // Default or select member
    priority: "normal",
  });

  // Filtered tasks (ALL tasks appear across all members by default)
  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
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
  }, [tasks, filter, currentUser]);

  const getAssigneeInfo = (assignedId) => {
    if (assignedId === "reminder") {
      return {
        id: "reminder",
        name: "Reminder (Team-Wide)",
        avatar: "🔔",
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

  const handleCreateTask = (e) => {
    e.preventDefault();
    if (!taskForm.title.trim()) return;

    const linkedClient = taskForm.clientId
      ? clients.find((c) => c.id === taskForm.clientId)
      : null;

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

    setTaskForm({
      title: "",
      description: "",
      clientId: "",
      assignedToId: "reminder",
      priority: "normal",
    });
    setIsAddOpen(false);
  };

  const pendingCount = tasks.filter((t) => t.status !== "done").length;
  const myTasksCount = tasks.filter(
    (t) => t.assignedToId === currentUser?.id && t.status !== "done"
  ).length;
  const remindersCount = tasks.filter(
    (t) => t.assignedToId === "reminder" && t.status !== "done"
  ).length;
  const urgentCount = tasks.filter(
    (t) => t.priority === "urgent" && t.status !== "done"
  ).length;

  return (
    <div className="space-y-4 font-gsc" dir="ltr">
      {/* Page Header (Admin Style) */}
      <AdminPageHeader
        title={`Team Tasks (${pendingCount})`}
        breadcrumbs={[
          { label: "Team Workspace", path: "/team" },
          { label: "Operations Tasks & Reminders" },
        ]}
        actions={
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

      {/* Filter Tabs (All tasks appear across all members) */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 text-xs">
        <button
          type="button"
          onClick={() => setFilter("all")}
          className={`px-3 py-1 rounded-full whitespace-nowrap transition-colors cursor-pointer font-medium text-xs ${
            filter === "all"
              ? "bg-[#D3E3FD] text-[#041E49] dark:bg-[#004A77] dark:text-[#C2E7FF] font-semibold"
              : "bg-white dark:bg-[#282A2C] border border-[#DADCE0] dark:border-[#3C4043] text-[#5F6368] dark:text-[#9AA0A6] hover:bg-[#F8FAFD] dark:hover:bg-[#303134]"
          }`}
        >
          All Tasks ({pendingCount})
        </button>

        <button
          type="button"
          onClick={() => setFilter("my")}
          className={`px-3 py-1 rounded-full whitespace-nowrap transition-colors cursor-pointer font-medium text-xs flex items-center gap-1 ${
            filter === "my"
              ? "bg-[#D3E3FD] text-[#041E49] dark:bg-[#004A77] dark:text-[#C2E7FF] font-semibold"
              : "bg-white dark:bg-[#282A2C] border border-[#DADCE0] dark:border-[#3C4043] text-[#5F6368] dark:text-[#9AA0A6] hover:bg-[#F8FAFD] dark:hover:bg-[#303134]"
          }`}
        >
          <User className="w-3 h-3" />
          <span>My Tasks ({myTasksCount})</span>
        </button>

        <button
          type="button"
          onClick={() => setFilter("reminder")}
          className={`px-3 py-1 rounded-full whitespace-nowrap transition-colors cursor-pointer font-medium text-xs flex items-center gap-1 ${
            filter === "reminder"
              ? "bg-[#FEF7E0] text-[#B06000] dark:bg-[#3C2E00] dark:text-[#FEEFC3] font-semibold"
              : "bg-white dark:bg-[#282A2C] border border-[#DADCE0] dark:border-[#3C4043] text-[#5F6368] dark:text-[#9AA0A6] hover:bg-[#F8FAFD] dark:hover:bg-[#303134]"
          }`}
        >
          <Bell className="w-3 h-3" />
          <span>Reminders ({remindersCount})</span>
        </button>

        <button
          type="button"
          onClick={() => setFilter("standalone")}
          className={`px-3 py-1 rounded-full whitespace-nowrap transition-colors cursor-pointer font-medium text-xs flex items-center gap-1 ${
            filter === "standalone"
              ? "bg-[#D3E3FD] text-[#041E49] dark:bg-[#004A77] dark:text-[#C2E7FF] font-semibold"
              : "bg-white dark:bg-[#282A2C] border border-[#DADCE0] dark:border-[#3C4043] text-[#5F6368] dark:text-[#9AA0A6] hover:bg-[#F8FAFD] dark:hover:bg-[#303134]"
          }`}
        >
          <Pin className="w-3 h-3" />
          <span>General</span>
        </button>

        <button
          type="button"
          onClick={() => setFilter("files")}
          className={`px-3 py-1 rounded-full whitespace-nowrap transition-colors cursor-pointer font-medium text-xs flex items-center gap-1 ${
            filter === "files"
              ? "bg-[#D3E3FD] text-[#041E49] dark:bg-[#004A77] dark:text-[#C2E7FF] font-semibold"
              : "bg-white dark:bg-[#282A2C] border border-[#DADCE0] dark:border-[#3C4043] text-[#5F6368] dark:text-[#9AA0A6] hover:bg-[#F8FAFD] dark:hover:bg-[#303134]"
          }`}
        >
          <FolderOpen className="w-3 h-3" />
          <span>Client Cases</span>
        </button>

        {urgentCount > 0 && (
          <button
            type="button"
            onClick={() => setFilter("urgent")}
            className={`px-3 py-1 rounded-full whitespace-nowrap transition-colors cursor-pointer font-medium text-xs flex items-center gap-1 ${
              filter === "urgent"
                ? "bg-[#FCE8E6] text-[#C5221F] dark:bg-[#3C1E1E] dark:text-[#F28B82] font-semibold"
                : "bg-white dark:bg-[#282A2C] border border-[#FAD2CF] text-[#D93025] hover:bg-[#FCE8E6]"
            }`}
          >
            <span>Urgent ({urgentCount})</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => setFilter("done")}
          className={`px-3 py-1 rounded-full whitespace-nowrap transition-colors cursor-pointer font-medium text-xs ${
            filter === "done"
              ? "bg-[#E6F4EA] text-[#137333] dark:bg-[#0F5132]/30 dark:text-[#81C995] font-semibold"
              : "bg-white dark:bg-[#282A2C] border border-[#DADCE0] dark:border-[#3C4043] text-[#5F6368] dark:text-[#9AA0A6] hover:bg-[#F8FAFD] dark:hover:bg-[#303134]"
          }`}
        >
          Completed
        </button>
      </div>

      {/* Task List */}
      <div className="space-y-3">
        {filteredTasks.length === 0 ? (
          <AdminCard>
            <AdminEmptyState
              icon={CheckSquare}
              title="No Tasks Found"
              description="No tasks currently match this filter."
              action={
                <AdminButton
                  variant="primary"
                  size="sm"
                  icon={Plus}
                  onClick={() => setIsAddOpen(true)}
                >
                  Create Task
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
                {/* Header: Checkbox, Title, Priority, Delete */}
                <AdminCardHeader
                  className="bg-white dark:bg-[#282A2C]"
                  action={
                    <div className="flex items-center gap-2 shrink-0">
                      {getPriorityBadge(task.priority)}
                      <AdminButton
                        variant="ghost"
                        size="icon-xs"
                        onClick={() => {
                          if (confirm(`Delete task "${task.title}"?`)) {
                            store.deleteTask(task.id);
                          }
                        }}
                        title="Delete Task"
                      >
                        <Trash2 className="w-3.5 h-3.5 text-[#5F6368] hover:text-[#D93025]" />
                      </AdminButton>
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
                          onClick={() => store.toggleChecklistItem(task.id, item.id)}
                          className="flex items-center gap-2 text-xs py-1 px-1.5 rounded-lg hover:bg-[#F8FAFD] dark:hover:bg-[#303134] cursor-pointer transition-colors"
                        >
                          {item.completed ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#1E8E3E] shrink-0" />
                          ) : (
                            <Square className="w-3.5 h-3.5 text-[#5F6368] shrink-0" />
                          )}
                          <span
                            className={`text-xs ${
                              item.completed
                                ? "line-through text-[#5F6368] dark:text-[#9AA0A6]"
                                : "text-[#202124] dark:text-[#E8EAED]"
                            }`}
                          >
                            {item.text}
                          </span>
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

      {/* Add Task Modal (AdminModal) */}
      <AdminModal
        open={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        title="Create New Task"
        description="Assign a duty, client case, or office reminder"
      >
        <form onSubmit={handleCreateTask} className="space-y-3">
          <AdminInput
            label="Task Title"
            required
            placeholder="e.g. Prepare written appeal for Extranjería"
            value={taskForm.title}
            onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
          />

          <AdminSelect
            label="Link to Client File (Optional)"
            value={taskForm.clientId}
            onChange={(e) => setTaskForm({ ...taskForm, clientId: e.target.value })}
          >
            <option value="">📌 General Office Task (No file linked)</option>
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                📁 {c.fullName} ({c.program})
              </option>
            ))}
          </AdminSelect>

          <div className="grid grid-cols-2 gap-3">
            {/* Assign To with Reminder option */}
            <AdminSelect
              label="Assign To"
              value={taskForm.assignedToId}
              onChange={(e) => setTaskForm({ ...taskForm, assignedToId: e.target.value })}
            >
              <option value="reminder">🔔 Reminder (Team-Wide)</option>
              {teamMembers.map((m) => (
                <option key={m.id} value={m.id}>
                  👤 {m.name} {m.id === currentUser.id ? "(You)" : ""}
                </option>
              ))}
            </AdminSelect>

            <AdminSelect
              label="Priority"
              value={taskForm.priority}
              onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value })}
            >
              <option value="urgent">🔴 Urgent</option>
              <option value="high">🟡 High</option>
              <option value="normal">🔵 Normal</option>
            </AdminSelect>
          </div>

          <AdminTextarea
            label="Description / Instructions"
            rows={2}
            placeholder="Details, requirements, or links..."
            value={taskForm.description}
            onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
          />

          <div className="pt-2 flex justify-end gap-2">
            <AdminButton variant="secondary" onClick={() => setIsAddOpen(false)}>
              Cancel
            </AdminButton>
            <AdminButton variant="primary" type="submit">
              Save Task
            </AdminButton>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
