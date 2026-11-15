import React, { useState, useEffect, useMemo, Suspense } from "react";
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
  FolderOpen,
  Bell,
  User,
  AlertCircle,
  AlertTriangle,
  Sun,
  Moon,
  Building2,
  Lock,
  Settings,
} from "lucide-react";
import { useTeamData, INITIAL_PROGRAMS } from "./teamStore";
import { TeamTopbar } from "./TeamTopbar";
import { getTeamServiceWorkerRegistration, syncAppBadge } from "./teamNotifications";
import { AdminThemeProvider, useAdminTheme } from "@/lib/AdminThemeContext";
import {
  AdminButton,
  AdminModal,
  AdminInput,
  AdminSelect,
  AdminDropdown,
  AdminTextarea,
} from "@/components/admin";
import SEO from "@/components/SEO";

function TeamLayoutContent() {
  const { clients, tasks, teamMembers, currentUser, programs = [], store } = useTeamData();
  const programsList = programs && programs.length > 0 ? programs : INITIAL_PROGRAMS;
  const navigate = useNavigate();
  const location = useLocation();
  const { adminTheme, setAdminTheme, isDark } = useAdminTheme();

  // Switch Apple Touch Icon and Web Manifest specifically for /team PWA
  useEffect(() => {
    let touchIcon = document.querySelector('link[rel="apple-touch-icon"]');
    const prevTouchHref = touchIcon ? touchIcon.getAttribute("href") : null;
    if (touchIcon) {
      touchIcon.setAttribute("href", "/team-apple-touch-icon.png?v=20");
    }

    let manifest = document.querySelector('link[rel="manifest"]');
    const prevManifestHref = manifest ? manifest.getAttribute("href") : null;
    if (manifest) {
      manifest.setAttribute("href", "/team.webmanifest?v=20");
    }

    let appTitle = document.querySelector('meta[name="apple-mobile-web-app-title"]');
    const prevTitle = appTitle ? appTitle.getAttribute("content") : null;
    if (appTitle) {
      appTitle.setAttribute("content", "CrossWorld Tasks");
    }

    return () => {
      if (touchIcon && prevTouchHref) touchIcon.setAttribute("href", prevTouchHref);
      if (manifest && prevManifestHref) manifest.setAttribute("href", prevManifestHref);
      if (appTitle && prevTitle) appTitle.setAttribute("content", prevTitle);
    };
  }, []);

  // Initialize Service Worker for PWA Push Notifications & Mobile Badging
  useEffect(() => {
    getTeamServiceWorkerRegistration();
  }, []);

  // Synchronize App Icon Badge whenever tasks change
  useEffect(() => {
    if (!tasks || !Array.isArray(tasks)) return;
    const myTasksCount = tasks.filter(
      (t) =>
        t.status !== "done" &&
        (t.assignedToId === currentUser?.id ||
          ((t.isReminder || t.assignedToId === "reminder") &&
            (t.remindTarget === currentUser?.id || t.remindTarget === "all" || !t.remindTarget)))
    ).length;
    syncAppBadge(myTasksCount);
  }, [tasks, currentUser]);

  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [newType, setNewType] = useState("task"); // 'task' | 'client'

  // New Client Form State
  const [clientForm, setClientForm] = useState({
    fullName: "",
    phone: "",
    email: "",
    program: programsList[0] || "Digital Nomad Visa (3 Years)",
    notes: "",
  });

  // New Task Form State
  const [taskForm, setTaskForm] = useState({
    taskKind: "task", // 'task' | 'reminder'
    title: "",
    description: "",
    clientId: "",
    assignedToId: "",
    remindTarget: "all",
    reminderIntervalHours: 12,
    priority: "normal",
  });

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

  const programDropdownOptions = useMemo(
    () =>
      programsList.map((p) => ({
        value: p,
        label: p,
        icon: Briefcase,
      })),
    [programsList]
  );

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

  // Filter standard tasks belonging to current user (reminders separated)
  const standardTasks = tasks.filter(
    (t) => !Boolean(t && (t.isReminder || t.assignedToId === "reminder"))
  );
  const userTasks = standardTasks.filter(
    (t) => currentUser.isAdmin || t.assignedToId === currentUser.id
  );
  const pendingTasksCount = userTasks.filter((t) => t.status !== "done").length;
  const urgentTasksCount = userTasks.filter(
    (t) => t.status !== "done" && t.priority === "urgent"
  ).length;

  const remindersCount = tasks.filter(
    (t) =>
      Boolean(t && (t.isReminder || t.assignedToId === "reminder")) &&
      t.status !== "done"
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
      program: programsList[0] || "Digital Nomad Visa (3 Years)",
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

    const isReminder = taskForm.taskKind === "reminder";
    const selectedTargetMember =
      isReminder && taskForm.remindTarget !== "all"
        ? teamMembers.find((m) => m.id === taskForm.remindTarget)
        : null;

    const customHours = isReminder
      ? Math.max(1, parseInt(taskForm.reminderIntervalHours, 10) || 12)
      : null;

    store.addTask({
      title: taskForm.title.trim(),
      description: taskForm.description.trim(),
      clientId: linkedClient ? linkedClient.id : null,
      clientName: linkedClient ? linkedClient.fullName : null,
      isReminder,
      assignedToId: isReminder
        ? "reminder"
        : taskForm.assignedToId || currentUser.id,
      remindTarget: isReminder ? taskForm.remindTarget || "all" : null,
      remindTargetName: isReminder
        ? taskForm.remindTarget === "all"
          ? "Whole Team"
          : selectedTargetMember?.name || "Member"
        : null,
      reminderIntervalHours: customHours,
      priority: taskForm.priority,
      status: "todo",
      checklist: [],
      createdById: currentUser?.id || null,
      createdByName: currentUser?.name || null,
      lastRemindedAt: isReminder ? new Date().toISOString() : null,
    });

    setQuickAddOpen(false);
    setTaskForm({
      taskKind: "task",
      title: "",
      description: "",
      clientId: "",
      assignedToId: currentUser.id,
      remindTarget: "all",
      reminderIntervalHours: 12,
      priority: "normal",
    });
    navigate("/team/tasks");
  };

  const toggleTheme = () => {
    setAdminTheme(isDark ? "zinc" : "dark");
  };

  return (
    <div
      className={`min-h-screen admin-scope font-gsc antialiased ${
        isDark ? "bg-[#202124] text-[#E8EAED] dark" : "bg-[#F0F4F9] text-[#202124]"
      }`}
      dir="ltr"
    >
      <SEO
        title="CrossWorld Team Portal"
        description="Private internal workspace for CrossWorld legal team."
        noindex={true}
      />

      {/* ── Topbar (Fixed Top, Matching Admin Panel Header & Logo) ── */}
      <TeamTopbar
        clients={clients}
        tasks={tasks}
        currentUser={currentUser}
        onOpenQuickAdd={() => {
          setTaskForm({
            title: "",
            description: "",
            clientId: "",
            assignedToId: currentUser.id,
            priority: "high",
          });
          setQuickAddOpen(true);
        }}
        onLogout={handleLogout}
      />

      {/* ── Main Outlet Content ── */}
      <main
        className="w-[95%] sm:w-full max-w-5xl mx-auto px-0 sm:px-6"
        style={{
          paddingTop: "calc(5rem + env(safe-area-inset-top, 0px))",
          paddingBottom: "calc(6rem + env(safe-area-inset-bottom, 0px))",
        }}
      >
        <Suspense fallback={null}>
          <Outlet />
        </Suspense>
      </main>

      {/* ── Bottom Navigation Bar (Matching AdminMobileNav 3-Tab Style) ── */}
      <nav
        aria-label="Team Navigation"
        className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#282A2C]/95 backdrop-blur-md border-t border-[#DADCE0] dark:border-[#3C4043] px-2 py-1.5 transition-colors"
        style={{ paddingBottom: "calc(0.5rem + env(safe-area-inset-bottom, 0px))" }}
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

          {/* Tab 3: Reminders (Separated dedicated tab) */}
          <NavLink
            to="/team/reminders"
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
                  <Bell className="w-4 h-4 text-[#E37400]" strokeWidth={isActive ? 2.3 : 2} />
                  {remindersCount > 0 && (
                    <span className="absolute -top-1 -right-1 px-1 min-w-[14px] h-[14px] rounded-full bg-[#E37400] text-white text-[9px] font-bold flex items-center justify-center">
                      {remindersCount}
                    </span>
                  )}
                </div>
                <span className="text-[10px] tracking-tight mt-0.5 font-gsc leading-none">
                  Reminders
                </span>
              </>
            )}
          </NavLink>

          {/* Tab 4: Settings */}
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
                  <Settings className="w-4 h-4" strokeWidth={isActive ? 2.3 : 2} />
                </div>
                <span className="text-[10px] tracking-tight mt-0.5 font-gsc leading-none">
                  Settings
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
              {/* Task Type Switcher: Standard Task vs 12h Reminder */}
              <div className="grid grid-cols-2 p-1 rounded-lg bg-[#F1F3F4] dark:bg-[#303134] border border-[#DADCE0] dark:border-[#3C4043] gap-1">
                <button
                  type="button"
                  onClick={() => setTaskForm({ ...taskForm, taskKind: "task" })}
                  className={`py-1.5 px-3 rounded-md text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                    taskForm.taskKind === "task"
                      ? "bg-white dark:bg-[#202124] text-[#1A73E8] dark:text-[#8AB4F8] shadow-sm"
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
                      ? "bg-white dark:bg-[#202124] text-[#B06000] dark:text-[#FEEFC3] shadow-sm"
                      : "text-[#5F6368] dark:text-[#9AA0A6] hover:text-[#B06000]"
                  }`}
                >
                  <Bell className="w-3.5 h-3.5 text-[#E37400]" />
                  <span>12h Reminder</span>
                </button>
              </div>

              <AdminInput
                label="Task Title"
                required
                placeholder="e.g. Submit digital certificate renewal"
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

              <AdminDropdown
                label="Program Applying For"
                value={clientForm.program}
                onChange={(val) => setClientForm({ ...clientForm, program: val })}
                options={programDropdownOptions}
                className="w-full"
              />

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
