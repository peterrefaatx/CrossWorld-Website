import React, { useState } from "react";
import {
  Users,
  Shield,
  Plus,
  Pencil,
  Trash2,
  User,
  LogOut,
  AlertCircle,
  Briefcase,
  Bell,
  Smartphone,
  ChevronDown,
} from "lucide-react";
import { useTeamData } from "./teamStore";
import { useNavigate } from "react-router-dom";
import {
  enablePushNotifications,
  disablePushNotifications,
  getNotificationPermissionState,
} from "./teamNotifications";
import {
  AdminCard,
  AdminCardHeader,
  AdminCardContent,
  AdminCardSubStrip,
  AdminButton,
  AdminBadge,
  AdminInput,
  AdminModal,
  AdminConfirmModal,
} from "@/components/admin";

export default function TeamSettings() {
  const { teamMembers, currentUser, clients, programs = [], store } = useTeamData();
  const navigate = useNavigate();

  // Programs Management State
  const [programsCollapsed, setProgramsCollapsed] = useState(true);
  const [programModalOpen, setProgramModalOpen] = useState(false);
  const [programModalMode, setProgramModalMode] = useState("add"); // 'add' | 'edit'
  const [editingProgramName, setEditingProgramName] = useState("");
  const [programInputName, setProgramInputName] = useState("");
  const [programFormError, setProgramFormError] = useState("");
  const [deleteProgramConfirmOpen, setDeleteProgramConfirmOpen] = useState(false);
  const [programToDelete, setProgramToDelete] = useState(null);

  const [notificationState, setNotificationState] = useState(() => getNotificationPermissionState());
  const [notificationLoading, setNotificationLoading] = useState(false);
  const [notificationFeedback, setNotificationFeedback] = useState("");

  const handleToggleNotifications = async () => {
    setNotificationLoading(true);
    setNotificationFeedback("");
    try {
      if (notificationState === "granted") {
        await disablePushNotifications();
        setNotificationState("default");
        setNotificationFeedback("Notifications turned off on this device.");
      } else {
        const res = await enablePushNotifications(currentUser?.id);
        if (res.success) {
          setNotificationState("granted");
          setNotificationFeedback("✅ Notifications enabled!");
        } else {
          setNotificationFeedback(`⚠️ ${res.error}`);
        }
      }
    } finally {
      setNotificationLoading(false);
    }
  };

  const handleOpenAddProgram = () => {
    setProgramModalMode("add");
    setEditingProgramName("");
    setProgramInputName("");
    setProgramFormError("");
    setProgramModalOpen(true);
  };

  const handleOpenEditProgram = (prog) => {
    setProgramModalMode("edit");
    setEditingProgramName(prog);
    setProgramInputName(prog);
    setProgramFormError("");
    setProgramModalOpen(true);
  };

  const handleSaveProgram = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    setProgramFormError("");

    const trimmed = programInputName.trim();
    if (!trimmed) {
      setProgramFormError("Program name cannot be empty.");
      return;
    }

    if (programModalMode === "add") {
      const res = store.addProgram(trimmed);
      if (!res.success) {
        setProgramFormError(res.error || "Failed to add program.");
        return;
      }
    } else {
      const res = store.updateProgram(editingProgramName, trimmed);
      if (!res.success) {
        setProgramFormError(res.error || "Failed to update program.");
        return;
      }
    }

    setProgramModalOpen(false);
    setProgramInputName("");
    setEditingProgramName("");
  };

  const handlePromptDeleteProgram = (prog) => {
    setProgramToDelete(prog);
    setDeleteProgramConfirmOpen(true);
  };

  const handleConfirmDeleteProgram = () => {
    if (!programToDelete) return;
    store.deleteProgram(programToDelete);
    setDeleteProgramConfirmOpen(false);
    setProgramToDelete(null);
  };

  const handleLogout = () => {
    store.logout();
    navigate("/team/login", { replace: true });
  };

  return (
    <div className="space-y-4 font-gsc" dir="ltr">
      {/* Current User Card */}
      <AdminCard className="border-0 shadow-none">
        <AdminCardHeader
          title="Active Session"
          icon={User}
          className="bg-white dark:bg-[#0F2136]"
          action={
            <AdminButton
              variant="danger"
              size="sm"
              icon={LogOut}
              onClick={handleLogout}
            >
              Sign Out
            </AdminButton>
          }
        />
        <AdminCardContent className="bg-white dark:bg-[#0F2136] py-4">
          <div className="flex items-center gap-3">
            <div
              className={`w-12 h-12 rounded-full ${currentUser?.color || "bg-blue-600"} text-white font-bold text-sm flex items-center justify-center shadow-sm shrink-0`}
            >
              {currentUser?.avatar || "CW"}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-semibold text-[#202124] dark:text-[#E8F0F8]">
                  {currentUser?.name}
                </h3>
                {currentUser?.isAdmin ? (
                  <AdminBadge status="approved">Administrator</AdminBadge>
                ) : (
                  <AdminBadge status="read">Team Member</AdminBadge>
                )}
              </div>
              <p className="text-xs text-[#5F6368] dark:text-[#94ADC7]">{currentUser?.role}</p>
              <p className="text-xs text-[#1A73E8] dark:text-[#8AB4F8] font-mono mt-0.5">
                {currentUser?.email}
              </p>
            </div>
          </div>
        </AdminCardContent>
      </AdminCard>

      {/* Mobile Push Notifications & App Badge Card */}
      <AdminCard className="border-0 shadow-none">
        <AdminCardHeader
          title="Mobile Notifications & App Badge"
          icon={Bell}
          className="bg-white dark:bg-[#0F2136]"
          action={
            notificationState === "granted" ? (
              <AdminBadge status="approved">Active on this device</AdminBadge>
            ) : notificationState === "denied" ? (
              <AdminBadge status="rejected">Blocked</AdminBadge>
            ) : (
              <AdminBadge status="pending">Disabled</AdminBadge>
            )
          }
        />
        <AdminCardContent className="bg-white dark:bg-[#0F2136] py-4 space-y-3.5">
          <p className="text-xs text-[#5F6368] dark:text-[#94ADC7] leading-relaxed">
            Receive native lock-screen notification banners and an app icon badge dot on your mobile phone whenever a task is assigned to you or updated.
          </p>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <AdminButton
              variant={notificationState === "granted" ? "secondary" : "primary"}
              size="sm"
              icon={Smartphone}
              loading={notificationLoading}
              onClick={handleToggleNotifications}
            >
              {notificationState === "granted"
                ? "Turn Off on this Device"
                : "Enable Mobile Notifications"}
            </AdminButton>
          </div>

          {/* Feedback status message */}
          {notificationFeedback && (
            <div className="p-2.5 rounded-lg bg-[#F8FAFD] dark:bg-[#081726] border-0 text-xs text-[#202124] dark:text-[#E8F0F8]">
              {notificationFeedback}
            </div>
          )}
        </AdminCardContent>
      </AdminCard>

      {/* Team Accounts & Permissions Section */}
      <AdminCard className="border-0 shadow-none">
        <AdminCardHeader
          title={`Unified CrossWorld Accounts (${teamMembers.length})`}
          icon={Users}
          className="bg-white dark:bg-[#0F2136]"
          action={
            currentUser?.isAdmin && (
              <AdminButton
                variant="primary"
                size="sm"
                icon={Shield}
                onClick={() => navigate("/islamworld/settings")}
              >
                Manage Accounts
              </AdminButton>
            )
          }
        />

        <div className="px-4 py-2.5 bg-[#F8FAFD] dark:bg-[#081726] border-y border-[#F0F4F9] dark:border-[#213D5D] text-[11px] text-[#5F6368] dark:text-[#94ADC7]">
          All user accounts, passwords, and roles (Admin, Editor, Staff) across /islamworld, /datacenter, and /team are managed centrally in /islamworld/settings.
        </div>

        <AdminCardContent className="bg-white dark:bg-[#0F2136] p-0 divide-y divide-[#F0F4F9] dark:divide-[#213D5D]">
          {teamMembers.map((member) => {
            const isMe = currentUser?.id === member.id;

            return (
              <div
                key={member.id}
                className="flex items-center justify-between p-3.5 hover:bg-[#F8FAFD] dark:hover:bg-[#162C46] transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div
                    className={`w-8 h-8 rounded-full ${member.color || "bg-blue-600"} flex items-center justify-center text-xs font-bold text-white shadow-sm shrink-0`}
                  >
                    {member.avatar}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 font-semibold text-xs text-[#202124] dark:text-[#E8F0F8]">
                      <span className="truncate">{member.name}</span>
                      {isMe && (
                        <span className="text-[11px] text-[#1967D2] dark:text-[#8AB4F8] font-medium shrink-0">
                          (You)
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-[#5F6368] dark:text-[#94ADC7] flex items-center gap-2 truncate">
                      <span className="truncate">{member.role}</span>
                      <span>•</span>
                      <span className="font-mono truncate">{member.email}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 ml-2">
                  {member.isAdmin ? (
                    <AdminBadge status="approved">Admin</AdminBadge>
                  ) : (
                    <AdminBadge status="read">Member</AdminBadge>
                  )}
                </div>
              </div>
            );
          })}
        </AdminCardContent>

        {!currentUser?.isAdmin && (
          <AdminCardSubStrip className="bg-[#F8FAFD] dark:bg-[#081726] text-center justify-center">
            <span>Note: Only administrators can create, edit, or delete team accounts.</span>
          </AdminCardSubStrip>
        )}
      </AdminCard>

      {/* Immigration Programs & Services Section */}
      <AdminCard className="border-0 shadow-none">
        <AdminCardHeader
          title={`Immigration Programs & Services (${programs.length})`}
          icon={Briefcase}
          className="bg-white dark:bg-[#0F2136] cursor-pointer select-none"
          onClick={() => setProgramsCollapsed((prev) => !prev)}
          action={
            <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
              {currentUser?.isAdmin && (
                <AdminButton
                  variant="primary"
                  size="sm"
                  icon={Plus}
                  onClick={handleOpenAddProgram}
                >
                  Add Program
                </AdminButton>
              )}
              <button
                type="button"
                onClick={() => setProgramsCollapsed((prev) => !prev)}
                className="p-1.5 rounded-lg text-[#5F6368] hover:text-[#202124] dark:text-[#94ADC7] dark:hover:text-[#E8F0F8] hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer shrink-0"
                aria-label={programsCollapsed ? "Expand programs list" : "Collapse programs list"}
                title={programsCollapsed ? "Expand" : "Collapse"}
              >
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-200 ${programsCollapsed ? "" : "rotate-180"
                    }`}
                />
              </button>
            </div>
          }
        />

        {!programsCollapsed && (
          <AdminCardContent className="bg-white dark:bg-[#0F2136] p-0 divide-y divide-[#F0F4F9]/60 dark:divide-[#081726]">
            {programs.map((prog) => {
              const count = clients.filter(
                (c) => (c.program || "").toLowerCase() === prog.toLowerCase()
              ).length;

              return (
                <div
                  key={prog}
                  className="flex items-center justify-between p-3.5 hover:bg-[#F8FAFD] dark:hover:bg-[#162C46] transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className="w-8 h-8 rounded-full bg-[#E8F0FE] dark:bg-[#0E4B82] text-[#1A73E8] dark:text-[#C2E7FF] flex items-center justify-center shrink-0">
                      <Briefcase className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold text-xs text-[#202124] dark:text-[#E8F0F8] truncate">
                        {prog}
                      </div>
                      <div className="text-[11px] text-[#5F6368] dark:text-[#94ADC7] mt-0.5">
                        Available for opened client files
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 ml-2">
                    <AdminBadge status={count > 0 ? "active" : "read"}>
                      {count} {count === 1 ? "file" : "files"}
                    </AdminBadge>

                    <div className="flex items-center gap-1 pl-1 border-0">
                      <AdminButton
                        variant="ghost"
                        size="icon"
                        onClick={() => handleOpenEditProgram(prog)}
                        title="Edit Program Name"
                        aria-label={`Edit program ${prog}`}
                      >
                        <Pencil className="w-3.5 h-3.5 text-[#5F6368] hover:text-[#1A73E8]" />
                      </AdminButton>

                      <AdminButton
                        variant="ghost"
                        size="icon"
                        onClick={() => handlePromptDeleteProgram(prog)}
                        title="Delete Program"
                        aria-label={`Delete program ${prog}`}
                      >
                        <Trash2 className="w-3.5 h-3.5 text-[#5F6368] hover:text-[#D93025]" />
                      </AdminButton>
                    </div>
                  </div>
                </div>
              );
            })}
          </AdminCardContent>
        )}
      </AdminCard>

      {/* Add / Edit Program Modal */}
      <AdminModal
        open={programModalOpen}
        onClose={() => setProgramModalOpen(false)}
        title={programModalMode === "add" ? "Add Immigration Program" : "Edit Program Name"}
        description={
          programModalMode === "add"
            ? "Register a new immigration or legal service for opened files"
            : `Rename "${editingProgramName}". All associated client files will automatically update.`
        }
      >
        <form onSubmit={handleSaveProgram} className="space-y-3">
          {programFormError && (
            <div className="p-2.5 rounded-lg bg-[#FCE8E6] dark:bg-[#3C1E1E] text-[#D93025] dark:text-[#F28B82] text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{programFormError}</span>
            </div>
          )}

          <AdminInput
            label="Program / Service Name"
            required
            value={programInputName}
            onChange={(e) => setProgramInputName(e.target.value)}
          />

          {programModalMode === "edit" && (
            <p className="text-[11px] text-[#5F6368] dark:text-[#94ADC7] italic">
              Note: Renaming will automatically update the case type for all existing client files currently set to "{editingProgramName}".
            </p>
          )}

          <div className="pt-2 flex justify-end gap-2">
            <AdminButton variant="secondary" onClick={() => setProgramModalOpen(false)}>
              Cancel
            </AdminButton>
            <AdminButton variant="primary" type="submit">
              {programModalMode === "add" ? "Add Program" : "Save Changes"}
            </AdminButton>
          </div>
        </form>
      </AdminModal>

      {/* Delete Program Confirmation Modal */}
      <AdminConfirmModal
        open={deleteProgramConfirmOpen}
        onClose={() => {
          setDeleteProgramConfirmOpen(false);
          setProgramToDelete(null);
        }}
        onConfirm={handleConfirmDeleteProgram}
        title={`Delete "${programToDelete}"?`}
        description={`Are you sure you want to remove "${programToDelete}" from the list of programs? It will no longer appear in filters or file creation menus.`}
        confirmLabel="Delete Program"
        cancelLabel="Keep Program"
        variant="danger"
      />
    </div>
  );
}
