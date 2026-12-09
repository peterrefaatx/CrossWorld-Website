import React, { useState, useEffect, useMemo, Suspense } from "react";
import { Outlet, useNavigate, Navigate, useLocation } from "react-router-dom";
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
import { TeamSidebar } from "./TeamSidebar";
import { TeamMobileNav } from "./TeamMobileNav";
import { getTeamServiceWorkerRegistration, syncAppBadge } from "./teamNotifications";
import { AdminThemeProvider, useAdminTheme } from "@/lib/AdminThemeContext";
import { useAuth } from "@/lib/AuthContext";
import { useBodyScrollLock } from "@/lib/useBodyScrollLock";
import {
  AdminButton,
  AdminModal,
  AdminInput,
  AdminSelect,
  AdminDropdown,
  AdminTextarea,
  AdminShortcutsModal,
} from "@/components/admin";
import SEO from "@/components/SEO";

function TeamLayoutContent() {
  const { logout: authLogout } = useAuth();
  const { clients, tasks, teamMembers, currentUser, programs = [], syncStatus, store } = useTeamData();
  const programsList = programs && programs.length > 0 ? programs : INITIAL_PROGRAMS;
  const navigate = useNavigate();
  const location = useLocation();
  const { adminTheme, setAdminTheme, isDark } = useAdminTheme();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(() =>
    typeof window !== "undefined" && window.innerWidth >= 1024 ? false : true
  );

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

  // Initialize Service Worker & listen for SW push/click messages to recalculate live task badge
  useEffect(() => {
    getTeamServiceWorkerRegistration();
    if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return undefined;
    const onSwMessage = (event) => {
      if (
        event?.data?.type === "TEAM_PUSH_RECEIVED" ||
        event?.data?.type === "TEAM_NOTIFICATION_CLICKED"
      ) {
        store.syncWithBackend({ force: true });
      }
    };
    navigator.serviceWorker.addEventListener("message", onSwMessage);
    return () => navigator.serviceWorker.removeEventListener("message", onSwMessage);
  }, [store]);

  // Synchronize App Icon Badge whenever tasks change
  useEffect(() => {
    if (!tasks || !Array.isArray(tasks)) return;
    const myTasksCount = tasks.filter(
      (t) =>
        t.status !== "done" &&
        (t.assignedToId === currentUser?.id ||
          t.assignedToId === "all" ||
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
    nieOrPassport: "",
    expedienteNumber: "",
    stage: "En trámite",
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
    dueDate: "",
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

  // Filter standard tasks belonging to current user (reminders separated)
  const standardTasks = tasks.filter(
    (t) => !Boolean(t && (t.isReminder || t.assignedToId === "reminder"))
  );
  const userTasks = currentUser
    ? standardTasks.filter(
        (t) => currentUser.isAdmin || t.assignedToId === currentUser.id || t.assignedToId === "all"
      )
    : [];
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
    syncAppBadge(0);
    authLogout();
    store.logout();
    navigate("/team/login", { replace: true });
  };

  const handleCreateClient = (e) => {
    e.preventDefault();
    if (!clientForm.fullName.trim()) return;

    store.addClient({
      fullName: clientForm.fullName.trim(),
      phone: clientForm.phone.trim(),
      email: clientForm.email.trim(),
      nieOrPassport: clientForm.nieOrPassport.trim(),
      expedienteNumber: clientForm.expedienteNumber.trim(),
      stage: clientForm.stage || "En trámite",
      program: clientForm.program,
      notes: clientForm.notes.trim(),
      status: "Active",
    });

    setQuickAddOpen(false);
    setClientForm({
      fullName: "",
      phone: "",
      email: "",
      nieOrPassport: "",
      expedienteNumber: "",
      stage: "En trámite",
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
      dueDate: isReminder ? null : taskForm.dueDate || null,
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
      dueDate: "",
      remindTarget: "all",
      reminderIntervalHours: 12,
      priority: "normal",
    });
    navigate("/team/tasks");
  };

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileOpen(false);
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      setIsCollapsed(true);
    }
  }, [location.pathname]);

  // Maintain browser tab title
  useEffect(() => {
    document.title = "CrossWorld | Team Space";
  }, [location.pathname]);

  // Lock background scroll when mobile sidebar drawer is open using shared ref-counted utility
  useBodyScrollLock(mobileOpen, 1023);

  // Global Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      const isInput =
        e.target &&
        (e.target.matches?.("input, textarea, select") ||
          e.target.isContentEditable ||
          e.target.getAttribute?.("role") === "textbox");

      if (e.key === "Escape") {
        if (shortcutsOpen) {
          e.preventDefault();
          setShortcutsOpen(false);
          return;
        }
        if (mobileOpen) {
          e.preventDefault();
          setMobileOpen(false);
          return;
        }
        if (quickAddOpen) {
          e.preventDefault();
          setQuickAddOpen(false);
          return;
        }
      }

      if (isInput) return;
      if (e.ctrlKey || e.altKey || e.metaKey) return;

      // '?' or Shift + '/': Open Keyboard Shortcuts Modal
      if (e.key === "?" || (e.shiftKey && e.key === "/")) {
        e.preventDefault();
        setShortcutsOpen((prev) => !prev);
        return;
      }

      // '/': Focus active page search bar
      if (e.key === "/" && !e.shiftKey) {
        e.preventDefault();
        const searchInput = document.querySelector(
          'input[data-shortcut="search"], input[type="search"], input[placeholder*="search" i], input[placeholder*="Search" i]'
        );
        if (searchInput) {
          searchInput.focus();
          searchInput.select?.();
        }
        return;
      }

      if (e.key === "[") {
        e.preventDefault();
        setIsCollapsed((prev) => !prev);
        return;
      }

      if (e.key === "t" || e.key === "T") {
        e.preventDefault();
        setAdminTheme(isDark ? "zinc" : "dark");
        return;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [shortcutsOpen, mobileOpen, quickAddOpen, isDark, setAdminTheme]);

  // Guard: If not logged in, redirect to unified SSO login preserving destination (after all hooks)
  if (!currentUser) {
    const back = encodeURIComponent(`${location.pathname}${location.search || ""}`);
    return <Navigate to={`/team/login?redirect=${back}`} replace />;
  }

  const toggleTheme = () => {
    setAdminTheme(isDark ? "zinc" : "dark");
  };

  const themeBgMap = {
    zinc: "bg-[#F0F4F9] text-[#202124]",
    dark: "bg-[#081726] text-[#E8EAED] dark",
  };

  return (
    <div
      className={`min-h-screen admin-scope font-gsc antialiased ${
        themeBgMap[adminTheme] || themeBgMap.zinc
      } ${isDark ? "dark" : ""}`}
      dir="ltr"
    >
      <SEO
        title="CrossWorld Team Portal"
        description="Private internal workspace for CrossWorld legal team."
        noindex={true}
      />

      {/* ── Topbar (Stationary, Fixed Top-0, 100% Admin Panel Layout & Logo) ── */}
      <TeamTopbar
        clients={clients}
        tasks={tasks}
        currentUser={currentUser}
        syncStatus={syncStatus}
        onOpenQuickAdd={() => {
          setTaskForm({
            taskKind: "task",
            title: "",
            description: "",
            clientId: "",
            assignedToId: currentUser.id,
            dueDate: "",
            remindTarget: "all",
            reminderIntervalHours: 12,
            priority: "high",
          });
          setQuickAddOpen(true);
        }}
        onToggleSidebar={() => {
          if (typeof window !== "undefined" && window.innerWidth < 1024) {
            setMobileOpen((prev) => !prev);
          } else {
            setIsCollapsed((prev) => !prev);
          }
        }}
        onOpenShortcuts={() => setShortcutsOpen(true)}
        onLogout={handleLogout}
      />

      {/* ── Sidebar (Collapsible Desktop & Mobile Slide Drawer, Matching Admin Panel) ── */}
      <TeamSidebar
        isCollapsed={isCollapsed}
        onToggleCollapse={() => setIsCollapsed((prev) => !prev)}
        onOpen={() => setIsCollapsed(false)}
        onClose={() => setIsCollapsed(true)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        clients={clients}
        tasks={tasks}
        currentUser={currentUser}
        onLogout={handleLogout}
      />

      {/* ── Main Layout Wrapper (Padded top by 16 + safe-area-inset-top to sit below fixed header, padded left beside sidebar) ── */}
      <div
        className={`min-h-screen flex flex-col transition-all duration-200 ease-out ${
          isCollapsed ? "lg:pl-16" : "lg:pl-64"
        }`}
        style={{
          paddingTop: "calc(4rem + env(safe-area-inset-top, 0px))",
        }}
      >
        {/* Content Area with Mobile Safe Bottom Padding */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-3.5 sm:px-6 lg:px-8 py-4 sm:py-6 pb-24 lg:pb-8">
          <Suspense fallback={<div className="w-full min-h-[10vh]" />}>
            <Outlet />
          </Suspense>
        </main>
      </div>

      {/* ── Native Feel Mobile Bottom Navigation Bar (< lg screens, Matching Admin Panel) ── */}
      <TeamMobileNav
        onOpenDrawer={() => setMobileOpen(true)}
        clients={clients}
        tasks={tasks}
      />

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
          <div className="flex items-center gap-2 p-1 rounded-lg bg-[#F1F3F4] dark:bg-[#162C46]">
            <button
              type="button"
              onClick={() => setNewType("task")}
              className={`flex-1 py-1.5 px-3 rounded-md text-xs font-medium transition-colors cursor-pointer ${newType === "task"
                ? "bg-white dark:bg-[#081726] text-[#081726] dark:text-[#E8F0F8] shadow-sm font-semibold"
                : "text-[#5F6368] dark:text-[#94ADC7]"
                }`}
            >
              Task
            </button>
            <button
              type="button"
              onClick={() => setNewType("client")}
              className={`flex-1 py-1.5 px-3 rounded-md text-xs font-medium transition-colors cursor-pointer ${newType === "client"
                ? "bg-white dark:bg-[#081726] text-[#081726] dark:text-[#E8F0F8] shadow-sm font-semibold"
                : "text-[#5F6368] dark:text-[#94ADC7]"
                }`}
            >
              Client (Opened File)
            </button>
          </div>

          {newType === "task" ? (
            <form onSubmit={handleCreateTask} className="space-y-3">
              {/* Task Type Switcher: Standard Task vs Reminder */}
              <div className="grid grid-cols-2 p-1 rounded-xl bg-[#E1E8F5] dark:bg-[#0B1C2F] border-0 gap-1">
                <button
                  type="button"
                  onClick={() => setTaskForm({ ...taskForm, taskKind: "task" })}
                  className={`py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all border-0 ${taskForm.taskKind === "task"
                    ? "bg-white dark:bg-[#081726] text-[#111827] dark:text-white shadow-sm"
                    : "text-[#6B7280] dark:text-[#94ADC7] hover:text-[#111827] dark:hover:text-[#E8F0F8]"
                    }`}
                >
                  <CheckSquare className="w-3.5 h-3.5" />
                  <span>Standard Task</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTaskForm({ ...taskForm, taskKind: "reminder" })}
                  className={`py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all border-0 ${taskForm.taskKind === "reminder"
                    ? "bg-white dark:bg-[#081726] text-[#111827] dark:text-white shadow-sm"
                    : "text-[#6B7280] dark:text-[#94ADC7] hover:text-[#111827]"
                    }`}
                >
                  <Bell className="w-3.5 h-3.5 text-[#111827] dark:text-white" />
                  <span>Reminder</span>
                </button>
              </div>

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
                <div className="space-y-2 p-3.5 rounded-xl bg-[#F3F4F6] dark:bg-[#0F2136] border-0">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-[#111827] dark:text-[#E8F0F8] flex items-center gap-1.5">
                      <Bell className="w-3.5 h-3.5 text-[#111827] dark:text-white" />
                      <span>Remind Every (Hours)</span>
                    </label>
                    <span className="text-xs font-mono font-bold text-[#111827] dark:text-white">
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
                      className="w-20 h-10 px-3 text-xs border-0 rounded-xl bg-white dark:bg-[#081726] text-[#111827] dark:text-[#E8F0F8] font-mono focus:outline-none focus:ring-2 focus:ring-[#111827]/20"
                    />
                    <span className="text-xs text-[#6B7280] dark:text-[#94ADC7]">hours</span>

                    {/* Preset quick buttons */}
                    <div className="flex items-center gap-1 ml-auto flex-wrap">
                      {[1, 2, 4, 8, 12, 24].map((hrs) => (
                        <button
                          key={hrs}
                          type="button"
                          onClick={() => setTaskForm({ ...taskForm, reminderIntervalHours: hrs })}
                          className={`h-8 px-2.5 rounded-lg text-[11px] font-medium border-0 transition-all cursor-pointer ${(taskForm.reminderIntervalHours || 12) === hrs
                            ? "bg-[#111827] text-white dark:bg-white dark:text-[#111827] font-bold"
                            : "bg-white/80 dark:bg-[#0F2136] text-[#6B7280] dark:text-[#94ADC7] hover:text-[#111827] dark:hover:text-white"
                            }`}
                        >
                          {hrs}h
                        </button>
                      ))}
                    </div>
                  </div>

                  <p className="text-[11px] text-[#6B7280] dark:text-[#94ADC7] leading-relaxed">
                    Sends a phone notification and updates the app icon badge every <strong>{taskForm.reminderIntervalHours || 12} hours</strong> to <strong>{taskForm.remindTarget === "all" ? "the entire team" : "the selected member"}</strong> until completed.
                  </p>
                </div>
              )}

              <AdminTextarea
                label="Description / Instructions"
                rows={2}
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
                value={clientForm.fullName}
                onChange={(e) => setClientForm({ ...clientForm, fullName: e.target.value })}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <AdminInput
                  label="Phone / WhatsApp (Optional)"
                  type="tel"
                  value={clientForm.phone}
                  onChange={(e) => setClientForm({ ...clientForm, phone: e.target.value })}
                />

                <AdminInput
                  label="Email Address"
                  type="email"
                  value={clientForm.email}
                  onChange={(e) => setClientForm({ ...clientForm, email: e.target.value })}
                />
              </div>

              <AdminInput
                label="NIE / DNI / Passport"
                placeholder="Enter NIE or passport number"
                value={clientForm.nieOrPassport}
                onChange={(e) => setClientForm({ ...clientForm, nieOrPassport: e.target.value })}
              />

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

      {/* ── Keyboard Shortcuts Modal (Matching Admin Panel) ── */}
      <AdminShortcutsModal
        open={shortcutsOpen}
        onClose={() => setShortcutsOpen(false)}
      />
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
