import React, { useState } from "react";
import { Outlet, NavLink, useNavigate, Navigate } from "react-router-dom";
import {
  FolderKanban,
  CheckSquare,
  CalendarDays,
  Users,
  Plus,
  X,
  LogOut,
  ChevronDown,
  Shield,
  Briefcase,
  Pin,
} from "lucide-react";
import { useTeamData } from "./teamStore";
import SEO from "@/components/SEO";

const POPULAR_PROGRAMS = [
  "Digital Nomad Visa (3 Years)",
  "Arraigo Sociolaboral",
  "Arraigo Socioformativo",
  "Non-Lucrative Residency",
  "Student Stay (FP / Master)",
  "Pareja de Hecho",
  "Schengen Visa",
  "Golden Visa (Investor)",
  "Other Legal Service",
];

export default function TeamLayout() {
  const { clients, tasks, teamMembers, currentUser, store } = useTeamData();
  const navigate = useNavigate();

  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [newType, setNewType] = useState("task"); // Default to task

  // New Client Form State
  const [clientForm, setClientForm] = useState({
    fullName: "",
    phone: "",
    email: "",
    program: POPULAR_PROGRAMS[0],
    notes: "",
  });

  // New Task Form State
  const [taskForm, setTaskForm] = useState({
    title: "",
    description: "",
    clientId: "", // Empty means standalone task!
    assignedToId: "",
    priority: "high",
    dueDate: new Date(Date.now() + 86400000 * 3).toISOString().split("T")[0],
  });

  // Guard: If not logged in, redirect to /team/login
  if (!currentUser) {
    return <Navigate to="/team/login" replace />;
  }

  // Filter tasks belonging to current user
  const userTasks = tasks.filter(
    (t) => currentUser.isAdmin || t.assignedToId === currentUser.id
  );
  const pendingTasksCount = userTasks.filter((t) => t.status !== "done").length;
  const urgentTasksCount = userTasks.filter(
    (t) => t.status !== "done" && t.priority === "urgent"
  ).length;

  const handleLogout = () => {
    store.logout();
    navigate("/team/login", { replace: true });
  };

  const handleCreateClient = (e) => {
    e.preventDefault();
    if (!clientForm.fullName.trim()) return;

    store.addClient({
      fullName: clientForm.fullName.trim(),
      phone: clientForm.phone.trim() || "+34600000000",
      email: clientForm.email.trim(),
      program: clientForm.program,
      notes: clientForm.notes.trim(),
      status: "Active",
    });

    setQuickAddOpen(false);
    setClientForm({
      fullName: "",
      phone: "",
      email: "",
      program: POPULAR_PROGRAMS[0],
      notes: "",
    });
    navigate("/team/files");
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
      assignedToId: taskForm.assignedToId || currentUser.id,
      priority: taskForm.priority,
      dueDate: taskForm.dueDate,
      status: "todo",
      checklist: [],
    });

    setQuickAddOpen(false);
    setTaskForm({
      title: "",
      description: "",
      clientId: "",
      assignedToId: currentUser.id,
      priority: "high",
      dueDate: new Date(Date.now() + 86400000 * 3).toISOString().split("T")[0],
    });
    navigate("/team/tasks");
  };

  return (
    <div className="min-h-screen bg-[#070d14] text-slate-100 font-sans antialiased flex flex-col selection:bg-[#F15F22] selection:text-white pb-24">
      <SEO
        title="CrossWorld Team Portal"
        description="Private internal portal for CrossWorld legal team members."
        noindex={true}
      />

      {/* Top Mobile Bar */}
      <header className="sticky top-0 z-30 bg-[#070d14]/90 backdrop-blur-xl border-b border-white/10 px-4 py-3 pt-[calc(env(safe-area-inset-top,0px)+0.75rem)]">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#F15F22] to-[#c74510] flex items-center justify-center shadow-lg shadow-[#F15F22]/20">
              <img
                src="/images/logo-official-brand.png"
                alt="CW"
                className="w-6 h-6 object-contain brightness-0 invert"
              />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold tracking-tight text-base text-white">CrossWorld</span>
                <span className="text-[10px] font-semibold tracking-wider uppercase px-1.5 py-0.5 rounded-full bg-[#F15F22]/20 text-[#F15F22] border border-[#F15F22]/30">
                  Team
                </span>
              </div>
              <p className="text-[11px] text-slate-400">Madrid Immigration Operations</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Quick Add Button */}
            <button
              onClick={() => {
                setTaskForm({
                  title: "",
                  description: "",
                  clientId: "",
                  assignedToId: currentUser.id,
                  priority: "high",
                  dueDate: new Date(Date.now() + 86400000 * 3).toISOString().split("T")[0],
                });
                setQuickAddOpen(true);
              }}
              className="w-9 h-9 rounded-full bg-[#F15F22] hover:bg-[#d94f18] text-white flex items-center justify-center shadow-md active:scale-95 transition-all cursor-pointer"
              aria-label="Create New"
            >
              <Plus className="w-5 h-5" />
            </button>

            {/* Logged In User Profile & Sign Out Button */}
            <div className="relative">
              <button
                onClick={() => setProfileMenuOpen(!profileMenuOpen)}
                className="flex items-center gap-1.5 pl-2 pr-2.5 py-1 rounded-full bg-slate-800/80 border border-slate-700/60 text-xs font-medium text-slate-200 active:scale-95 transition-all cursor-pointer"
              >
                <div
                  className={`w-6 h-6 rounded-full ${currentUser.color} flex items-center justify-center text-[10px] font-bold text-white shadow-sm`}
                >
                  {currentUser.avatar}
                </div>
                <span className="max-w-[75px] truncate">{currentUser.name.split(" ")[0]}</span>
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </button>

              {profileMenuOpen && (
                <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-[#0c1522] border border-white/15 shadow-2xl p-3 z-50 animate-in fade-in zoom-in-95 duration-150 space-y-2">
                  <div className="flex items-center gap-2.5 pb-2.5 border-b border-white/10">
                    <div
                      className={`w-9 h-9 rounded-full ${currentUser.color} flex items-center justify-center text-xs font-bold text-white`}
                    >
                      {currentUser.avatar}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-bold text-xs text-white truncate">{currentUser.name}</div>
                      <div className="text-[10px] text-slate-400 truncate">{currentUser.email}</div>
                      <div className="text-[9px] font-semibold text-[#F15F22] uppercase tracking-wider mt-0.5">
                        {currentUser.role}
                      </div>
                    </div>
                  </div>

                  <div className="text-[11px] text-slate-400 px-1 py-1">
                    {currentUser.isAdmin ? (
                      <span className="text-emerald-400 font-medium">🛡️ Admin (Manage Accounts)</span>
                    ) : (
                      <span className="text-blue-400 font-medium">🔒 Team Member View</span>
                    )}
                  </div>

                  <button
                    onClick={() => {
                      setProfileMenuOpen(false);
                      navigate("/team/settings");
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-left text-xs font-semibold text-slate-300 hover:bg-white/5 transition-colors cursor-pointer"
                  >
                    <Users className="w-4 h-4 text-[#F15F22]" />
                    <span>{currentUser.isAdmin ? "Manage Team Accounts" : "Team & App Info"}</span>
                  </button>

                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-left text-xs font-semibold text-red-400 hover:bg-red-500/15 transition-colors cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out of Workspace</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Screen Outlet */}
      <main className="flex-1 max-w-2xl w-full mx-auto px-4 py-4">
        <Outlet />
      </main>

      {/* Bottom iOS Native Blur Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-[#070d14]/92 backdrop-blur-2xl border-t border-white/10 pb-[env(safe-area-inset-bottom,0.5rem)]">
        <div className="max-w-md mx-auto grid grid-cols-4 items-center px-3 py-1.5">
          <NavLink
            to="/team/files"
            className={({ isActive }) =>
              `flex flex-col items-center justify-center py-1.5 gap-1 rounded-xl transition-all ${
                isActive
                  ? "text-[#F15F22] font-semibold"
                  : "text-slate-400 hover:text-slate-200"
              }`
            }
          >
            <div className="relative">
              <FolderKanban className="w-5 h-5" />
              {clients.length > 0 && (
                <span className="absolute -top-1 -right-2 px-1 min-w-[14px] h-[14px] rounded-full bg-slate-700 text-white text-[9px] font-bold flex items-center justify-center">
                  {clients.length}
                </span>
              )}
            </div>
            <span className="text-[10px] tracking-tight">Opened Files</span>
          </NavLink>

          <NavLink
            to="/team/tasks"
            className={({ isActive }) =>
              `flex flex-col items-center justify-center py-1.5 gap-1 rounded-xl transition-all ${
                isActive
                  ? "text-[#F15F22] font-semibold"
                  : "text-slate-400 hover:text-slate-200"
              }`
            }
          >
            <div className="relative">
              <CheckSquare className="w-5 h-5" />
              {pendingTasksCount > 0 && (
                <span
                  className={`absolute -top-1 -right-2 px-1 min-w-[14px] h-[14px] rounded-full text-white text-[9px] font-bold flex items-center justify-center ${
                    urgentTasksCount > 0 ? "bg-red-500 animate-pulse" : "bg-[#F15F22]"
                  }`}
                >
                  {pendingTasksCount}
                </span>
              )}
            </div>
            <span className="text-[10px] tracking-tight">Tasks</span>
          </NavLink>

          <NavLink
            to="/team/calendar"
            className={({ isActive }) =>
              `flex flex-col items-center justify-center py-1.5 gap-1 rounded-xl transition-all ${
                isActive
                  ? "text-[#F15F22] font-semibold"
                  : "text-slate-400 hover:text-slate-200"
              }`
            }
          >
            <div className="relative">
              <CalendarDays className="w-5 h-5" />
              {urgentTasksCount > 0 && (
                <span className="absolute top-0 right-0 w-2 h-2 rounded-full bg-red-500" />
              )}
            </div>
            <span className="text-[10px] tracking-tight">Deadlines</span>
          </NavLink>

          <NavLink
            to="/team/settings"
            className={({ isActive }) =>
              `flex flex-col items-center justify-center py-1.5 gap-1 rounded-xl transition-all ${
                isActive
                  ? "text-[#F15F22] font-semibold"
                  : "text-slate-400 hover:text-slate-200"
              }`
            }
          >
            <Users className="w-5 h-5" />
            <span className="text-[10px] tracking-tight">Profile & iOS</span>
          </NavLink>
        </div>
      </nav>

      {/* Quick Add Modal */}
      {quickAddOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full sm:max-w-lg bg-[#0c1522] border-t sm:border border-white/15 rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            {/* Header */}
            <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2 bg-slate-800/60 p-1 rounded-xl border border-white/5">
                <button
                  onClick={() => setNewType("task")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    newType === "task"
                      ? "bg-[#F15F22] text-white shadow-sm"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  ✅ New Task
                </button>
                <button
                  onClick={() => setNewType("client")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    newType === "client"
                      ? "bg-[#F15F22] text-white shadow-sm"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  👤 Opened File (Client)
                </button>
              </div>

              <button
                onClick={() => setQuickAddOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Form Body */}
            <div className="p-5 overflow-y-auto flex-1">
              {newType === "task" ? (
                <form onSubmit={handleCreateTask} className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Task Title *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Renew certificate, Call client, Review contract..."
                      value={taskForm.title}
                      onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-white/15 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-[#F15F22]"
                    />
                  </div>

                  {/* Standalone vs Client-Linked Option */}
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Link to Client (Optional)
                    </label>
                    <select
                      value={taskForm.clientId}
                      onChange={(e) => setTaskForm({ ...taskForm, clientId: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-white/15 text-white text-sm focus:outline-none focus:border-[#F15F22]"
                    >
                      <option value="">📌 Standalone General Task (No client linked)</option>
                      {clients.map((c) => (
                        <option key={c.id} value={c.id}>
                          👤 {c.fullName} ({c.program})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1">
                        Assign To
                      </label>
                      <select
                        value={taskForm.assignedToId || currentUser.id}
                        onChange={(e) => setTaskForm({ ...taskForm, assignedToId: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-white/15 text-white text-sm focus:outline-none focus:border-[#F15F22]"
                      >
                        {teamMembers.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.name} {m.id === currentUser.id ? "(You)" : ""}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1">
                        Priority
                      </label>
                      <select
                        value={taskForm.priority}
                        onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-white/15 text-white text-sm focus:outline-none focus:border-[#F15F22]"
                      >
                        <option value="urgent">🔴 Urgent</option>
                        <option value="high">🟡 High</option>
                        <option value="normal">🔵 Normal</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Due Date
                    </label>
                    <input
                      type="date"
                      value={taskForm.dueDate}
                      onChange={(e) => setTaskForm({ ...taskForm, dueDate: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-white/15 text-white text-sm focus:outline-none focus:border-[#F15F22]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Description / Instructions
                    </label>
                    <textarea
                      rows={2}
                      placeholder="Add details, instructions or links..."
                      value={taskForm.description}
                      onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-white/15 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-[#F15F22]"
                    />
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      className="w-full py-3 rounded-xl bg-[#F15F22] hover:bg-[#d94f18] text-white font-semibold text-sm shadow-lg shadow-[#F15F22]/25 active:scale-[0.98] transition-all cursor-pointer"
                    >
                      Save Task
                    </button>
                  </div>
                </form>
              ) : (
                <form onSubmit={handleCreateClient} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Client Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Mina Kamal Aziz"
                      value={clientForm.fullName}
                      onChange={(e) => setClientForm({ ...clientForm, fullName: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-white/15 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-[#F15F22]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        Phone (WhatsApp) *
                      </label>
                      <input
                        type="tel"
                        required
                        placeholder="+346XXXXXXXX"
                        value={clientForm.phone}
                        onChange={(e) => setClientForm({ ...clientForm, phone: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-white/15 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-[#F15F22]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        Email Address
                      </label>
                      <input
                        type="email"
                        placeholder="client@email.com"
                        value={clientForm.email}
                        onChange={(e) => setClientForm({ ...clientForm, email: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-white/15 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-[#F15F22]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Program Applying For *
                    </label>
                    <select
                      value={clientForm.program}
                      onChange={(e) => setClientForm({ ...clientForm, program: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-white/15 text-white text-sm focus:outline-none focus:border-[#F15F22]"
                    >
                      {POPULAR_PROGRAMS.map((prog) => (
                        <option key={prog} value={prog}>
                          {prog}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Client Notes / Details
                    </label>
                    <textarea
                      rows={2}
                      placeholder="Notes about background, contract, or nationality..."
                      value={clientForm.notes}
                      onChange={(e) => setClientForm({ ...clientForm, notes: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-white/15 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-[#F15F22]"
                    />
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      className="w-full py-3 rounded-xl bg-[#F15F22] hover:bg-[#d94f18] text-white font-semibold text-sm shadow-lg shadow-[#F15F22]/25 active:scale-[0.98] transition-all cursor-pointer"
                    >
                      Save Client File
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
