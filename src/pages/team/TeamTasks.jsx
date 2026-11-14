import React, { useState, useMemo } from "react";
import {
  CheckSquare,
  Square,
  Clock,
  AlertCircle,
  FolderOpen,
  Plus,
  Trash2,
  CheckCircle2,
  Pin,
  Shield,
  Layers,
} from "lucide-react";
import { useTeamData } from "./teamStore";

export default function TeamTasks() {
  const { tasks, teamMembers, currentUser, store } = useTeamData();

  // Admin view toggle (Admin can see all or their own; non-admin strictly sees their own)
  const [adminViewAll, setAdminViewAll] = useState(false);
  const [filter, setFilter] = useState("pending"); // 'pending', 'standalone', 'files', 'urgent', 'done'
  const [newChecklistText, setNewChecklistText] = useState({});

  // Base tasks for current user
  const userVisibleTasks = useMemo(() => {
    if (currentUser?.isAdmin && adminViewAll) {
      return tasks;
    }
    // Strictly tasks assigned to current user
    return tasks.filter((t) => t.assignedToId === currentUser?.id);
  }, [tasks, currentUser, adminViewAll]);

  // Filter tasks
  const filteredTasks = useMemo(() => {
    return userVisibleTasks.filter((t) => {
      const isClientLinked = Boolean(t.clientId || t.fileId);
      if (filter === "standalone") return !isClientLinked && t.status !== "done";
      if (filter === "files") return isClientLinked && t.status !== "done";
      if (filter === "urgent") return t.priority === "urgent" && t.status !== "done";
      if (filter === "done") return t.status === "done";
      // 'pending' shows all pending tasks
      return t.status !== "done";
    });
  }, [userVisibleTasks, filter]);

  const getAssignee = (assignedId) => {
    return teamMembers.find((m) => m.id === assignedId) || teamMembers[0];
  };

  const getPriorityBadge = (priority) => {
    switch (priority) {
      case "urgent":
        return (
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-500/20 text-red-400 border border-red-500/30 flex items-center gap-1">
            <AlertCircle className="w-3 h-3" /> Urgent
          </span>
        );
      case "high":
        return (
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30">
            High
          </span>
        );
      default:
        return (
          <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
            Normal
          </span>
        );
    }
  };

  const getDueDateDisplay = (dueDate) => {
    if (!dueDate) return null;
    const due = new Date(dueDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    due.setHours(0, 0, 0, 0);

    const diffDays = Math.ceil((due - today) / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      return <span className="text-red-400 font-bold">⚠️ Overdue by {Math.abs(diffDays)}d</span>;
    }
    if (diffDays === 0) {
      return <span className="text-amber-400 font-bold">⏰ Due Today</span>;
    }
    if (diffDays === 1) {
      return <span className="text-amber-300">Due Tomorrow</span>;
    }
    return <span className="text-slate-400">Due in {diffDays} days</span>;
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

  const pendingCount = userVisibleTasks.filter((t) => t.status !== "done").length;
  const urgentCount = userVisibleTasks.filter((t) => t.priority === "urgent" && t.status !== "done").length;

  return (
    <div className="space-y-4">
      {/* Title & Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
            <span>{adminViewAll ? "All Team Tasks" : "My Tasks"}</span>
            <span className="text-sm font-semibold text-slate-400">({pendingCount})</span>
          </h1>
          <p className="text-xs text-slate-400">
            {adminViewAll
              ? "Director Overview: Showing tasks across all members"
              : `Logged in as ${currentUser?.name} • Personal assignments`}
          </p>
        </div>

        {/* Admin Overview Switcher (Only visible to Admin) */}
        {currentUser?.isAdmin && (
          <button
            onClick={() => setAdminViewAll(!adminViewAll)}
            className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition-all cursor-pointer ${
              adminViewAll
                ? "bg-[#F15F22] text-white border-[#F15F22] shadow-md shadow-[#F15F22]/20"
                : "bg-slate-800 text-slate-300 border-white/10 hover:text-white"
            }`}
          >
            <Shield className="w-3.5 h-3.5" />
            <span>{adminViewAll ? "Showing All" : "Admin View"}</span>
          </button>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 text-xs">
        <button
          onClick={() => setFilter("pending")}
          className={`px-3 py-1.5 rounded-full font-semibold whitespace-nowrap transition-all cursor-pointer ${
            filter === "pending"
              ? "bg-[#F15F22] text-white shadow-md shadow-[#F15F22]/20"
              : "bg-slate-800/80 text-slate-400 hover:text-white border border-white/5"
          }`}
        >
          All Pending ({pendingCount})
        </button>

        <button
          onClick={() => setFilter("standalone")}
          className={`px-3 py-1.5 rounded-full font-semibold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1 ${
            filter === "standalone"
              ? "bg-[#F15F22] text-white shadow-md shadow-[#F15F22]/20"
              : "bg-slate-800/80 text-slate-400 hover:text-white border border-white/5"
          }`}
        >
          <Pin className="w-3 h-3" />
          <span>General Tasks</span>
        </button>

        <button
          onClick={() => setFilter("files")}
          className={`px-3 py-1.5 rounded-full font-semibold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1 ${
            filter === "files"
              ? "bg-[#F15F22] text-white shadow-md shadow-[#F15F22]/20"
              : "bg-slate-800/80 text-slate-400 hover:text-white border border-white/5"
          }`}
        >
          <FolderOpen className="w-3 h-3" />
          <span>Client Cases</span>
        </button>

        {urgentCount > 0 && (
          <button
            onClick={() => setFilter("urgent")}
            className={`px-3 py-1.5 rounded-full font-semibold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1 ${
              filter === "urgent"
                ? "bg-red-500 text-white shadow-md shadow-red-500/20"
                : "bg-slate-800/80 text-red-400 hover:text-red-300 border border-red-500/20"
            }`}
          >
            <span>🔥 Urgent ({urgentCount})</span>
          </button>
        )}

        <button
          onClick={() => setFilter("done")}
          className={`px-3 py-1.5 rounded-full font-semibold whitespace-nowrap transition-all cursor-pointer ${
            filter === "done"
              ? "bg-emerald-600 text-white shadow-md"
              : "bg-slate-800/80 text-slate-400 hover:text-white border border-white/5"
          }`}
        >
          Completed
        </button>
      </div>

      {/* Tasks List */}
      <div className="space-y-3">
        {filteredTasks.length === 0 ? (
          <div className="text-center py-12 px-4 rounded-3xl bg-slate-900/50 border border-white/5">
            <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-2" />
            <p className="text-sm font-medium text-slate-300">No tasks in this list</p>
            <p className="text-xs text-slate-500 mt-1">Tap the (+) button above to create one</p>
          </div>
        ) : (
          filteredTasks.map((task) => {
            const assignee = getAssignee(task.assignedToId);
            const isAssignedToMe = task.assignedToId === currentUser?.id;
            const completedCount = task.checklist?.filter((c) => c.completed).length || 0;
            const totalCount = task.checklist?.length || 0;

            return (
              <div
                key={task.id}
                className={`p-4 rounded-2xl border transition-all ${
                  task.status === "done"
                    ? "bg-slate-900/40 border-white/5 opacity-60"
                    : "bg-gradient-to-br from-slate-900/90 to-[#0e1724]/90 border-white/10 shadow-lg shadow-black/20"
                }`}
              >
                {/* Header: Checkbox + Title + Priority */}
                <div className="flex items-start gap-3">
                  <button
                    onClick={() => store.toggleTaskStatus(task.id)}
                    className="mt-0.5 text-slate-400 hover:text-[#F15F22] active:scale-90 transition-transform cursor-pointer"
                  >
                    {task.status === "done" ? (
                      <CheckSquare className="w-5 h-5 text-emerald-400" />
                    ) : (
                      <Square className="w-5 h-5" />
                    )}
                  </button>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h3
                        className={`text-sm font-bold text-white leading-snug ${
                          task.status === "done" ? "line-through text-slate-400" : ""
                        }`}
                      >
                        {task.title}
                      </h3>
                      {getPriorityBadge(task.priority)}
                    </div>

                    {task.description && (
                      <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                        {task.description}
                      </p>
                    )}
                  </div>
                </div>

                {/* Scope Tag: Client File vs Standalone General Task */}
                <div className="mt-2.5">
                  {(task.clientId || task.fileId) ? (
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-500/10 border border-blue-500/20 text-[11px] text-blue-300 font-medium">
                      <FolderOpen className="w-3.5 h-3.5 text-blue-400" />
                      <span>Case: {task.clientName || "Client File"}</span>
                    </div>
                  ) : (
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-500/20 text-[11px] text-amber-300 font-medium">
                      <Pin className="w-3.5 h-3.5 text-amber-400" />
                      <span>General Office Task (No file linked)</span>
                    </div>
                  )}
                </div>

                {/* Checklist (Subtasks) */}
                {task.checklist && task.checklist.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-white/5 space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
                      <span>Checklist</span>
                      <span>
                        {completedCount} / {totalCount} completed
                      </span>
                    </div>

                    {task.checklist.map((item) => (
                      <div
                        key={item.id}
                        onClick={() => store.toggleChecklistItem(task.id, item.id)}
                        className="flex items-center gap-2 text-xs py-1 px-1.5 rounded-lg hover:bg-white/5 cursor-pointer"
                      >
                        {item.completed ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        ) : (
                          <Square className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                        )}
                        <span
                          className={`text-slate-300 truncate ${
                            item.completed ? "line-through text-slate-500" : ""
                          }`}
                        >
                          {item.text}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Add checklist item form */}
                <form
                  onSubmit={(e) => handleAddChecklist(task.id, e)}
                  className="mt-2 flex gap-1.5"
                >
                  <input
                    type="text"
                    placeholder="+ Add checklist step..."
                    value={newChecklistText[task.id] || ""}
                    onChange={(e) =>
                      setNewChecklistText({
                        ...newChecklistText,
                        [task.id]: e.target.value,
                      })
                    }
                    className="flex-1 px-2.5 py-1 rounded-lg bg-slate-950/60 border border-white/10 text-white placeholder-slate-500 text-[11px] focus:outline-none focus:border-[#F15F22]"
                  />
                  {newChecklistText[task.id] && (
                    <button
                      type="submit"
                      className="px-2.5 py-1 rounded-lg bg-[#F15F22] text-white text-[11px] font-semibold"
                    >
                      Add
                    </button>
                  )}
                </form>

                {/* Footer: Due date + Assignee */}
                <div className="mt-3 pt-2.5 border-t border-white/5 flex items-center justify-between text-[11px]">
                  <div className="flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-slate-500" />
                    {getDueDateDisplay(task.dueDate)}
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1.5">
                      <div
                        className={`w-5 h-5 rounded-full ${assignee.color} flex items-center justify-center text-[9px] font-bold text-white`}
                      >
                        {assignee.avatar}
                      </div>
                      <span className="text-slate-300">
                        {isAssignedToMe ? "You" : assignee.name.split(" ")[0]}
                      </span>
                    </div>

                    <button
                      onClick={() => {
                        if (confirm("Delete this task?")) {
                          store.deleteTask(task.id);
                        }
                      }}
                      className="text-slate-500 hover:text-red-400 p-1 rounded transition-colors"
                      title="Delete Task"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
