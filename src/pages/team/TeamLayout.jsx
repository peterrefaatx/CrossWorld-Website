import React, { useState, useEffect } from "react";
import { Outlet, NavLink, useNavigate, Navigate, useLocation } from "react-router-dom";
import {
  FolderKanban,
  CheckSquare,
  Users,
  Plus,
  X,
  LogOut,
  ChevronDown,
  Shield,
  Briefcase,
  Pin,
  Sun,
  Moon,
  Building2,
  Lock,
} from "lucide-react";
import { useTeamData } from "./teamStore";
import { AdminThemeProvider, useAdminTheme } from "@/lib/AdminThemeContext";
import {
  AdminButton,
  AdminModal,
  AdminInput,
  AdminSelect,
  AdminTextarea,
} from "@/components/admin";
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

function TeamLayoutContent() {
  const { clients, tasks, teamMembers, currentUser, store } = useTeamData();
  const navigate = useNavigate();
  const location = useLocation();
  const { adminTheme, setAdminTheme, isDark } = useAdminTheme();

  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [newType, setNewType] = useState("task"); // 'task' | 'client'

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
    clientId: "",
    assignedToId: "",
    priority: "high",
    dueDate: new Date(Date.now() + 86400000 * 3).toISOString().split("T")[0],
  });

  // Enforce LTR and English language on document
  useEffect(() => {
    document.documentElement.dir = "ltr";
    document.documentElement.lang = "en";
  }, []);

  // Close profile dropdown on navigation
  useEffect(() => {
    setProfileMenuOpen(false);
  }, [location.pathname]);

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

  const toggleTheme = () => {
    setAdminTheme(isDark ? "zinc" : "dark");
  };

  return (
    <div
      className={`min-h-screen admin-scope font-gsc transition-colors duration-150 antialiased ${
        isDark ? "bg-[#202124] text-[#E8EAED] dark" : "bg-[#F0F4F9] text-[#202124]"
      }`}
      dir="ltr"
    >
      <SEO
        title="CrossWorld Team Portal"
        description="Private internal workspace for CrossWorld legal team."
        noindex={true}
      />

      {/* ── Topbar (Fixed Top, Matching Admin Panel Style) ── */}
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-[#282A2C]/95 backdrop-blur-md border-b border-[#DADCE0] dark:border-[#3C4043] px-4 py-2.5 transition-colors">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          {/* Brand Left */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#1A73E8] text-white flex items-center justify-center shadow-sm">
              <Building2 className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-sm tracking-tight text-[#202124] dark:text-[#E8EAED]">
                  CrossWorld
                </span>
                <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-[#E8F0FE] text-[#1967D2] dark:bg-[#004A77] dark:text-[#C2E7FF]">
                  Team Portal
                </span>
              </div>
              <p className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6] hidden sm:block">
                Madrid Immigration Workspace
              </p>
            </div>
          </div>

          {/* Controls Right */}
          <div className="flex items-center gap-2">
            {/* Quick Add Button */}
            <AdminButton
              variant="primary"
              size="sm"
              icon={Plus}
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
            >
              <span className="hidden sm:inline">New</span>
            </AdminButton>

            {/* Dark / Light Theme Toggle */}
            <AdminButton
              variant="ghost"
              size="icon-sm"
              onClick={toggleTheme}
              title={isDark ? "Switch to light theme" : "Switch to dark theme"}
              aria-label="Toggle theme"
            >
              {isDark ? <Sun className="w-4 h-4 text-[#FDD663]" /> : <Moon className="w-4 h-4" />}
            </AdminButton>

            {/* User Profile Pill & Dropdown */}
            <div className="relative">
              <button
                onClick={() => setProfileMenuOpen(!profileMenuOpen)}
                className="flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-full bg-[#F1F3F4] dark:bg-[#303134] hover:bg-[#E8EAED] dark:hover:bg-[#3C4043] border border-transparent text-xs font-medium text-[#202124] dark:text-[#E8EAED] transition-colors cursor-pointer"
              >
                <div
                  className={`w-6 h-6 rounded-full ${currentUser.color || "bg-blue-600"} text-white text-[10px] font-bold flex items-center justify-center`}
                >
                  {currentUser.avatar}
                </div>
                <span className="max-w-[80px] truncate text-xs">{currentUser.name.split(" ")[0]}</span>
                <ChevronDown className="w-3.5 h-3.5 text-[#5F6368] dark:text-[#9AA0A6]" />
              </button>

              {profileMenuOpen && (
                <div className="absolute right-0 mt-2 w-64 rounded-xl bg-white dark:bg-[#282A2C] border border-[#DADCE0] dark:border-[#3C4043] shadow-lg p-3 z-50 animate-in fade-in zoom-in-95 duration-150 space-y-2">
                  <div className="flex items-center gap-2.5 pb-2.5 border-b border-[#F0F4F9] dark:border-[#3C4043]">
                    <div
                      className={`w-9 h-9 rounded-full ${currentUser.color || "bg-blue-600"} text-white text-xs font-bold flex items-center justify-center shrink-0`}
                    >
                      {currentUser.avatar}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold text-xs text-[#202124] dark:text-[#E8EAED] truncate">
                        {currentUser.name}
                      </div>
                      <div className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6] truncate font-mono">
                        {currentUser.email}
                      </div>
                      <div className="text-[10px] font-medium text-[#1A73E8] dark:text-[#8AB4F8] mt-0.5">
                        {currentUser.role}
                      </div>
                    </div>
                  </div>

                  <div className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6] px-1 py-0.5">
                    {currentUser.isAdmin ? (
                      <span className="text-[#137333] dark:text-[#81C995] font-medium flex items-center gap-1">
                        <Shield className="w-3.5 h-3.5" /> Administrator
                      </span>
                    ) : (
                      <span className="text-[#1A73E8] dark:text-[#8AB4F8] font-medium flex items-center gap-1">
                        <Lock className="w-3.5 h-3.5" /> Team Member
                      </span>
                    )}
                  </div>

                  <button
                    onClick={() => {
                      setProfileMenuOpen(false);
                      navigate("/team/settings");
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-left text-xs font-medium text-[#202124] dark:text-[#E8EAED] hover:bg-[#F1F3F4] dark:hover:bg-[#303134] transition-colors cursor-pointer"
                  >
                    <Users className="w-4 h-4 text-[#5F6368] dark:text-[#9AA0A6]" />
                    <span>{currentUser.isAdmin ? "Manage Team Accounts" : "Team & App Info"}</span>
                  </button>

                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-left text-xs font-medium text-[#D93025] hover:bg-[#FCE8E6] dark:hover:bg-[#3C1E1E] transition-colors cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* ── Main Outlet Content ── */}
      <main className="max-w-5xl mx-auto px-3.5 sm:px-6 py-5 pb-24">
        <Outlet />
      </main>

      {/* ── Bottom Navigation Bar (Matching AdminMobileNav 3-Tab Style) ── */}
      <nav
        aria-label="Team Navigation"
        className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#282A2C]/95 backdrop-blur-md border-t border-[#DADCE0] dark:border-[#3C4043] px-2 py-1.5 transition-colors"
        style={{ paddingBottom: "max(0.5rem, env(safe-area-inset-bottom))" }}
      >
        <div className="flex items-center justify-around max-w-md mx-auto">
          {/* Tab 1: Opened Files */}
          <NavLink
            to="/team/files"
            className={({ isActive }) =>
              `flex flex-col items-center justify-center flex-1 py-1 px-1 rounded-xl transition-all min-h-[46px] select-none ${
                isActive
                  ? "text-[#041E49] dark:text-[#C2E7FF] font-semibold"
                  : "text-[#5F6368] dark:text-[#9AA0A6] font-medium hover:text-[#202124] dark:hover:text-[#E8EAED]"
              }`
            }
          >
            {({ isActive }) => (
              <>
                <div
                  className={`flex items-center justify-center w-12 h-7 rounded-full transition-colors relative ${
                    isActive ? "bg-[#D3E3FD] dark:bg-[#004A77]" : ""
                  }`}
                >
                  <FolderKanban className="w-4 h-4" strokeWidth={isActive ? 2.3 : 2} />
                  {clients.length > 0 && (
                    <span className="absolute -top-1 -right-1 px-1 min-w-[14px] h-[14px] rounded-full bg-[#5F6368] text-white text-[9px] font-bold flex items-center justify-center">
                      {clients.length}
                    </span>
                  )}
                </div>
                <span className="text-[10px] tracking-tight mt-0.5 font-gsc leading-none">
                  Opened Files
                </span>
              </>
            )}
          </NavLink>

          {/* Tab 2: Tasks */}
          <NavLink
            to="/team/tasks"
            className={({ isActive }) =>
              `flex flex-col items-center justify-center flex-1 py-1 px-1 rounded-xl transition-all min-h-[46px] select-none ${
                isActive
                  ? "text-[#041E49] dark:text-[#C2E7FF] font-semibold"
                  : "text-[#5F6368] dark:text-[#9AA0A6] font-medium hover:text-[#202124] dark:hover:text-[#E8EAED]"
              }`
            }
          >
            {({ isActive }) => (
              <>
                <div
                  className={`flex items-center justify-center w-12 h-7 rounded-full transition-colors relative ${
                    isActive ? "bg-[#D3E3FD] dark:bg-[#004A77]" : ""
                  }`}
                >
                  <CheckSquare className="w-4 h-4" strokeWidth={isActive ? 2.3 : 2} />
                  {pendingTasksCount > 0 && (
                    <span
                      className={`absolute -top-1 -right-1 px-1 min-w-[14px] h-[14px] rounded-full text-white text-[9px] font-bold flex items-center justify-center ${
                        urgentTasksCount > 0 ? "bg-[#D93025]" : "bg-[#1A73E8]"
                      }`}
                    >
                      {pendingTasksCount}
                    </span>
                  )}
                </div>
                <span className="text-[10px] tracking-tight mt-0.5 font-gsc leading-none">
                  Tasks
                </span>
              </>
            )}
          </NavLink>

          {/* Tab 3: Team & Users */}
          <NavLink
            to="/team/settings"
            className={({ isActive }) =>
              `flex flex-col items-center justify-center flex-1 py-1 px-1 rounded-xl transition-all min-h-[46px] select-none ${
                isActive
                  ? "text-[#041E49] dark:text-[#C2E7FF] font-semibold"
                  : "text-[#5F6368] dark:text-[#9AA0A6] font-medium hover:text-[#202124] dark:hover:text-[#E8EAED]"
              }`
            }
          >
            {({ isActive }) => (
              <>
                <div
                  className={`flex items-center justify-center w-12 h-7 rounded-full transition-colors ${
                    isActive ? "bg-[#D3E3FD] dark:bg-[#004A77]" : ""
                  }`}
                >
                  <Users className="w-4 h-4" strokeWidth={isActive ? 2.3 : 2} />
                </div>
                <span className="text-[10px] tracking-tight mt-0.5 font-gsc leading-none">
                  Team & Users
                </span>
              </>
            )}
          </NavLink>
        </div>
      </nav>

      {/* ── Quick Add Modal (AdminModal) ── */}
      <AdminModal
        open={quickAddOpen}
        onClose={() => setQuickAddOpen(false)}
        title={newType === "task" ? "Create New Task" : "Add Client (Open File)"}
        description={
          newType === "task"
            ? "Create an office duty or client-linked action item"
            : "Register a new client in the shared office directory"
        }
      >
        <div className="space-y-4">
          {/* Type Selector Pills */}
          <div className="flex items-center gap-2 p-1 rounded-lg bg-[#F1F3F4] dark:bg-[#303134]">
            <button
              type="button"
              onClick={() => setNewType("task")}
              className={`flex-1 py-1.5 px-3 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                newType === "task"
                  ? "bg-white dark:bg-[#202124] text-[#202124] dark:text-[#E8EAED] shadow-sm font-semibold"
                  : "text-[#5F6368] dark:text-[#9AA0A6]"
              }`}
            >
              Task
            </button>
            <button
              type="button"
              onClick={() => setNewType("client")}
              className={`flex-1 py-1.5 px-3 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                newType === "client"
                  ? "bg-white dark:bg-[#202124] text-[#202124] dark:text-[#E8EAED] shadow-sm font-semibold"
                  : "text-[#5F6368] dark:text-[#9AA0A6]"
              }`}
            >
              Client (Opened File)
            </button>
          </div>

          {newType === "task" ? (
            <form onSubmit={handleCreateTask} className="space-y-3">
              <AdminInput
                label="Task Title"
                required
                placeholder="e.g. Submit digital certificate renewal"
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
                <AdminSelect
                  label="Assign To"
                  value={taskForm.assignedToId || currentUser.id}
                  onChange={(e) => setTaskForm({ ...taskForm, assignedToId: e.target.value })}
                >
                  {teamMembers.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} {m.id === currentUser.id ? "(You)" : ""}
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

              <AdminInput
                label="Due Date"
                type="date"
                value={taskForm.dueDate}
                onChange={(e) => setTaskForm({ ...taskForm, dueDate: e.target.value })}
              />

              <AdminTextarea
                label="Description / Instructions"
                rows={2}
                placeholder="Instructions, document references, or notes..."
                value={taskForm.description}
                onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
              />

              <div className="pt-2 flex justify-end gap-2">
                <AdminButton variant="secondary" onClick={() => setQuickAddOpen(false)}>
                  Cancel
                </AdminButton>
                <AdminButton variant="primary" type="submit">
                  Save Task
                </AdminButton>
              </div>
            </form>
          ) : (
            <form onSubmit={handleCreateClient} className="space-y-3">
              <AdminInput
                label="Client Full Name"
                required
                placeholder="e.g. Mina Kamal Aziz"
                value={clientForm.fullName}
                onChange={(e) => setClientForm({ ...clientForm, fullName: e.target.value })}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <AdminInput
                  label="Phone / WhatsApp"
                  required
                  type="tel"
                  placeholder="+346XXXXXXXX"
                  value={clientForm.phone}
                  onChange={(e) => setClientForm({ ...clientForm, phone: e.target.value })}
                />

                <AdminInput
                  label="Email Address"
                  type="email"
                  placeholder="client@email.com"
                  value={clientForm.email}
                  onChange={(e) => setClientForm({ ...clientForm, email: e.target.value })}
                />
              </div>

              <AdminSelect
                label="Program Applying For"
                value={clientForm.program}
                onChange={(e) => setClientForm({ ...clientForm, program: e.target.value })}
              >
                {POPULAR_PROGRAMS.map((prog) => (
                  <option key={prog} value={prog}>
                    {prog}
                  </option>
                ))}
              </AdminSelect>

              <AdminTextarea
                label="Client Notes"
                rows={2}
                placeholder="Contract details, nationality, appointment schedule..."
                value={clientForm.notes}
                onChange={(e) => setClientForm({ ...clientForm, notes: e.target.value })}
              />

              <div className="pt-2 flex justify-end gap-2">
                <AdminButton variant="secondary" onClick={() => setQuickAddOpen(false)}>
                  Cancel
                </AdminButton>
                <AdminButton variant="primary" type="submit">
                  Save Client File
                </AdminButton>
              </div>
            </form>
          )}
        </div>
      </AdminModal>
    </div>
  );
}

export default function TeamLayout() {
  return (
    <AdminThemeProvider>
      <TeamLayoutContent />
    </AdminThemeProvider>
  );
}
