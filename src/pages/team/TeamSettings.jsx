import React, { useState } from "react";
import {
  Users,
  Shield,
  Plus,
  Pencil,
  Trash2,
  Check,
  User,
  Lock,
  LogOut,
  AlertCircle,
  Building2,
  Briefcase,
  Bell,
  Smartphone,
  Send,
} from "lucide-react";
import { useTeamData } from "./teamStore";
import { useNavigate } from "react-router-dom";
import {
  enablePushNotifications,
  disablePushNotifications,
  sendTestNotification,
  getNotificationPermissionState,
  isPushNotificationSupported,
} from "./teamNotifications";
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
  AdminModal,
  AdminConfirmModal,
} from "@/components/admin";

const COLOR_OPTIONS = [
  { label: "Blue", value: "bg-blue-600", dot: "#1A73E8" },
  { label: "Emerald", value: "bg-emerald-600", dot: "#1E8E3E" },
  { label: "Purple", value: "bg-purple-600", dot: "#9334E9" },
  { label: "Amber", value: "bg-amber-600", dot: "#D97706" },
  { label: "Rose", value: "bg-rose-600", dot: "#E11D48" },
  { label: "Cyan", value: "bg-cyan-600", dot: "#0891B2" },
];

export default function TeamSettings() {
  const { teamMembers, currentUser, clients, programs = [], store } = useTeamData();
  const navigate = useNavigate();

  // Modal State for Add / Edit User
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("add"); // 'add' | 'edit'
  const [editingUserId, setEditingUserId] = useState(null);
  const [formError, setFormError] = useState("");

  // In-DOM Confirm Modal State (Never blocked by mobile browsers)
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [deleteError, setDeleteError] = useState("");

  // Programs Management State
  const [programModalOpen, setProgramModalOpen] = useState(false);
  const [programModalMode, setProgramModalMode] = useState("add"); // 'add' | 'edit'
  const [editingProgramName, setEditingProgramName] = useState("");
  const [programInputName, setProgramInputName] = useState("");
  const [programFormError, setProgramFormError] = useState("");
  const [deleteProgramConfirmOpen, setDeleteProgramConfirmOpen] = useState(false);
  const [programToDelete, setProgramToDelete] = useState(null);

  const [userForm, setUserForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "Immigration Specialist",
    isAdmin: false,
    color: "bg-blue-600",
  });

  const [notificationState, setNotificationState] = useState(() => getNotificationPermissionState());
  const [notificationLoading, setNotificationLoading] = useState(false);
  const [testNotificationStatus, setTestNotificationStatus] = useState("");

  const handleToggleNotifications = async () => {
    setNotificationLoading(true);
    setTestNotificationStatus("");
    try {
      if (notificationState === "granted") {
        await disablePushNotifications();
        setNotificationState("default");
        setTestNotificationStatus("Notifications turned off on this device.");
      } else {
        const res = await enablePushNotifications(currentUser?.id);
        if (res.success) {
          setNotificationState("granted");
          setTestNotificationStatus("✅ Notifications enabled! Check your screen for the welcome alert.");
        } else {
          setTestNotificationStatus(`⚠️ ${res.error}`);
        }
      }
    } finally {
      setNotificationLoading(false);
    }
  };

  const handleSendTest = async () => {
    setNotificationLoading(true);
    setTestNotificationStatus("");
    try {
      const res = await sendTestNotification(currentUser?.id);
      if (res.success) {
        setTestNotificationStatus("✅ Test notification sent! Check your phone's lock screen.");
      } else {
        setTestNotificationStatus(`⚠️ Error sending test: ${res.error}`);
      }
    } finally {
      setNotificationLoading(false);
    }
  };

  const handleOpenAdd = () => {
    setModalMode("add");
    setEditingUserId(null);
    setFormError("");
    setUserForm({
      name: "",
      email: "",
      password: "",
      role: "Immigration Specialist",
      isAdmin: false,
      color: COLOR_OPTIONS[Math.floor(Math.random() * COLOR_OPTIONS.length)].value,
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (user) => {
    setModalMode("edit");
    setEditingUserId(user.id);
    setFormError("");
    setUserForm({
      name: user.name,
      email: user.email,
      password: "",
      role: user.role || "Team Member",
      isAdmin: Boolean(user.isAdmin),
      color: user.color || "bg-blue-600",
    });
    setModalOpen(true);
  };

  const handleSaveUser = (e) => {
    e.preventDefault();
    setFormError("");

    if (!userForm.name.trim() || !userForm.email.trim()) {
      setFormError("Name and email are required.");
      return;
    }

    if (modalMode === "add") {
      if (!userForm.password.trim()) {
        setFormError("Password is required for new accounts.");
        return;
      }
      const res = store.addUser({
        name: userForm.name.trim(),
        email: userForm.email.trim(),
        password: userForm.password.trim(),
        role: userForm.role.trim() || "Legal Assistant",
        isAdmin: userForm.isAdmin,
        color: userForm.color,
      });

      if (!res.success) {
        setFormError(res.error || "Failed to create user.");
        return;
      }
    } else {
      const updatePayload = {
        name: userForm.name.trim(),
        email: userForm.email.trim(),
        role: userForm.role.trim() || "Legal Assistant",
        isAdmin: userForm.isAdmin,
        color: userForm.color,
      };
      if (userForm.password.trim()) {
        updatePayload.password = userForm.password.trim();
      }

      const res = store.updateUser(editingUserId, updatePayload);

      if (!res.success) {
        setFormError(res.error || "Failed to update user.");
        return;
      }
    }

    setModalOpen(false);
  };

  const handlePromptDelete = (user) => {
    setDeleteError("");
    setUserToDelete(user);
    setDeleteConfirmOpen(true);
  };

  const handleConfirmDelete = () => {
    if (!userToDelete) return;
    setDeleteError("");

    const res = store.deleteUser(userToDelete.id);
    if (!res.success) {
      setDeleteError(res.error || "Could not delete user.");
      return;
    }

    setDeleteConfirmOpen(false);
    setUserToDelete(null);
  };

  // Program Management Handlers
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
      {/* Page Header (Admin Style) */}
      <AdminPageHeader
        title="Team & App Settings"
      />

      {/* Delete error notification if any */}
      {deleteError && (
        <div className="p-3 rounded-lg bg-[#FCE8E6] dark:bg-[#3C1E1E] text-[#D93025] dark:text-[#F28B82] text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{deleteError}</span>
          </div>
          <button
            type="button"
            onClick={() => setDeleteError("")}
            className="text-xs font-semibold hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Current User Card */}
      <AdminCard className="border border-[#DADCE0] dark:border-[#3C4043]">
        <AdminCardHeader
          title="Active Session"
          icon={User}
          className="bg-white dark:bg-[#282A2C]"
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
        <AdminCardContent className="bg-white dark:bg-[#282A2C] py-4">
          <div className="flex items-center gap-3">
            <div
              className={`w-12 h-12 rounded-full ${currentUser?.color || "bg-blue-600"} text-white font-bold text-sm flex items-center justify-center shadow-sm shrink-0`}
            >
              {currentUser?.avatar || "CW"}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-semibold text-[#202124] dark:text-[#E8EAED]">
                  {currentUser?.name}
                </h3>
                {currentUser?.isAdmin ? (
                  <AdminBadge status="approved">Administrator</AdminBadge>
                ) : (
                  <AdminBadge status="read">Team Member</AdminBadge>
                )}
              </div>
              <p className="text-xs text-[#5F6368] dark:text-[#9AA0A6]">{currentUser?.role}</p>
              <p className="text-xs text-[#1A73E8] dark:text-[#8AB4F8] font-mono mt-0.5">
                {currentUser?.email}
              </p>
            </div>
          </div>
        </AdminCardContent>
      </AdminCard>

      {/* Mobile Push Notifications & App Badge Card */}
      <AdminCard className="border border-[#DADCE0] dark:border-[#3C4043]">
        <AdminCardHeader
          title="Mobile Notifications & App Badge"
          icon={Bell}
          className="bg-white dark:bg-[#282A2C]"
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
        <AdminCardContent className="bg-white dark:bg-[#282A2C] py-4 space-y-3.5">
          <p className="text-xs text-[#5F6368] dark:text-[#9AA0A6] leading-relaxed">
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

            {notificationState === "granted" && (
              <AdminButton
                variant="outline"
                size="sm"
                icon={Send}
                loading={notificationLoading}
                onClick={handleSendTest}
              >
                Send Test Alert to Phone
              </AdminButton>
            )}
          </div>

          {/* Feedback status message */}
          {testNotificationStatus && (
            <div className="p-2.5 rounded-lg bg-[#F8FAFD] dark:bg-[#202124] border border-[#DADCE0] dark:border-[#3C4043] text-xs text-[#202124] dark:text-[#E8EAED]">
              {testNotificationStatus}
            </div>
          )}

          <div className="p-3 rounded-lg bg-[#F8FAFD] dark:bg-[#202124] border border-[#DADCE0] dark:border-[#3C4043] text-[11px] text-[#5F6368] dark:text-[#9AA0A6] space-y-1">
            <div className="font-semibold text-[#202124] dark:text-[#E8EAED] flex items-center gap-1.5">
              <span>📱 iPhone / iPad Notice</span>
            </div>
            <p>
              On iOS devices, make sure you have added this portal to your Home Screen (tap <strong>Share</strong> → <strong>Add to Home Screen</strong>). Apple enables Web Push notifications exclusively for installed home screen web apps.
            </p>
          </div>
        </AdminCardContent>
      </AdminCard>

      {/* Team Accounts & Permissions Section */}
      <AdminCard className="border border-[#DADCE0] dark:border-[#3C4043]">
        <AdminCardHeader
          title={`Team Accounts (${teamMembers.length})`}
          icon={Users}
          className="bg-white dark:bg-[#282A2C]"
          action={
            currentUser?.isAdmin && (
              <AdminButton
                variant="primary"
                size="sm"
                icon={Plus}
                onClick={handleOpenAdd}
              >
                Add User
              </AdminButton>
            )
          }
        />

        <AdminCardContent className="bg-white dark:bg-[#282A2C] p-0 divide-y divide-[#F0F4F9] dark:divide-[#3C4043]">
          {teamMembers.map((member) => {
            const isMe = currentUser?.id === member.id;

            return (
              <div
                key={member.id}
                className="flex items-center justify-between p-3.5 hover:bg-[#F8FAFD] dark:hover:bg-[#303134] transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div
                    className={`w-8 h-8 rounded-full ${member.color || "bg-blue-600"} flex items-center justify-center text-xs font-bold text-white shadow-sm shrink-0`}
                  >
                    {member.avatar}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 font-semibold text-xs text-[#202124] dark:text-[#E8EAED]">
                      <span className="truncate">{member.name}</span>
                      {isMe && (
                        <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-[#E8F0FE] text-[#1967D2] dark:bg-[#004A77] dark:text-[#C2E7FF] font-medium shrink-0">
                          You
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6] flex items-center gap-2 truncate">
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

                  {currentUser?.isAdmin && (
                    <div className="flex items-center gap-1 pl-1 border-l border-[#DADCE0] dark:border-[#3C4043]">
                      <AdminButton
                        variant="ghost"
                        size="icon-xs"
                        onClick={() => handleOpenEdit(member)}
                        title="Edit User"
                      >
                        <Pencil className="w-3.5 h-3.5 text-[#5F6368] hover:text-[#1A73E8]" />
                      </AdminButton>

                      <AdminButton
                        variant="ghost"
                        size="icon-xs"
                        onClick={() => handlePromptDelete(member)}
                        title="Delete User"
                      >
                        <Trash2 className="w-3.5 h-3.5 text-[#5F6368] hover:text-[#D93025]" />
                      </AdminButton>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </AdminCardContent>

        {!currentUser?.isAdmin && (
          <AdminCardSubStrip className="bg-[#F8FAFD] dark:bg-[#202124] text-center justify-center">
            <span>Note: Only administrators can create, edit, or delete team accounts.</span>
          </AdminCardSubStrip>
        )}
      </AdminCard>

      {/* Immigration Programs & Services Section */}
      <AdminCard className="border border-[#DADCE0] dark:border-[#3C4043]">
        <AdminCardHeader
          title={`Immigration Programs & Services (${programs.length})`}
          icon={Briefcase}
          className="bg-white dark:bg-[#282A2C]"
          action={
            <AdminButton
              variant="primary"
              size="sm"
              icon={Plus}
              onClick={handleOpenAddProgram}
            >
              Add Program
            </AdminButton>
          }
        />

        <AdminCardContent className="bg-white dark:bg-[#282A2C] p-0 divide-y divide-[#F0F4F9] dark:divide-[#3C4043]">
          {programs.map((prog) => {
            const count = clients.filter(
              (c) => (c.program || "").toLowerCase() === prog.toLowerCase()
            ).length;

            return (
              <div
                key={prog}
                className="flex items-center justify-between p-3.5 hover:bg-[#F8FAFD] dark:hover:bg-[#303134] transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="w-8 h-8 rounded-full bg-[#E8F0FE] dark:bg-[#004A77] text-[#1A73E8] dark:text-[#C2E7FF] flex items-center justify-center shrink-0">
                    <Briefcase className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold text-xs text-[#202124] dark:text-[#E8EAED] truncate">
                      {prog}
                    </div>
                    <div className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6] mt-0.5">
                      Available for opened client files
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 ml-2">
                  <AdminBadge status={count > 0 ? "active" : "read"}>
                    {count} {count === 1 ? "file" : "files"}
                  </AdminBadge>

                  <div className="flex items-center gap-1 pl-1 border-l border-[#DADCE0] dark:border-[#3C4043]">
                    <AdminButton
                      variant="ghost"
                      size="icon-xs"
                      onClick={() => handleOpenEditProgram(prog)}
                      title="Edit Program Name"
                    >
                      <Pencil className="w-3.5 h-3.5 text-[#5F6368] hover:text-[#1A73E8]" />
                    </AdminButton>

                    <AdminButton
                      variant="ghost"
                      size="icon-xs"
                      onClick={() => handlePromptDeleteProgram(prog)}
                      title="Delete Program"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-[#5F6368] hover:text-[#D93025]" />
                    </AdminButton>
                  </div>
                </div>
              </div>
            );
          })}
        </AdminCardContent>
      </AdminCard>

      {/* Add / Edit User Modal (AdminModal) */}
      <AdminModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={modalMode === "add" ? "Add New Team User" : "Edit User Account"}
        description={
          modalMode === "add"
            ? "Create credentials for an admin or team member"
            : "Update member permissions and credentials"
        }
      >
        <form onSubmit={handleSaveUser} className="space-y-3">
          {formError && (
            <div className="p-2.5 rounded-lg bg-[#FCE8E6] dark:bg-[#3C1E1E] text-[#D93025] dark:text-[#F28B82] text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <AdminInput
            label="Full Name"
            required
            placeholder="e.g. Nour El-Din"
            value={userForm.name}
            onChange={(e) => setUserForm({ ...userForm, name: e.target.value })}
          />

          <AdminInput
            label="Email Address"
            required
            type="email"
            placeholder="name@company.com"
            value={userForm.email}
            onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
          />

          <AdminInput
            label={modalMode === "add" ? "Password" : "New Password (Optional)"}
            required={modalMode === "add"}
            type="password"
            placeholder={modalMode === "add" ? "Enter secure password" : "Leave blank to keep existing password"}
            value={userForm.password}
            onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
          />

          <AdminInput
            label="Position / Job Title"
            placeholder="e.g. Senior Immigration Lawyer"
            value={userForm.role}
            onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}
          />

          <AdminDropdown
            label="System Access Level"
            value={userForm.isAdmin ? "admin" : "member"}
            onChange={(val) => setUserForm({ ...userForm, isAdmin: val === "admin" })}
            options={[
              { value: "member", label: "Team Member (Standard access)", icon: User },
              { value: "admin", label: "Administrator (Full system management)", icon: Shield },
            ]}
            className="w-full"
          />

          {/* Color theme */}
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#202124] dark:text-[#E8EAED]">
              Avatar Color
            </label>
            <div className="flex items-center gap-2">
              {COLOR_OPTIONS.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  onClick={() => setUserForm({ ...userForm, color: c.value })}
                  className={`w-7 h-7 rounded-full flex items-center justify-center transition-transform cursor-pointer ${
                    c.value
                  } ${userForm.color === c.value ? "ring-2 ring-offset-2 ring-[#1A73E8] scale-110" : "opacity-80 hover:opacity-100"}`}
                >
                  {userForm.color === c.value && <Check className="w-3.5 h-3.5 text-white" />}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <AdminButton variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </AdminButton>
            <AdminButton variant="primary" type="submit">
              {modalMode === "add" ? "Create Account" : "Save Changes"}
            </AdminButton>
          </div>
        </form>
      </AdminModal>

      {/* Delete User Confirmation Modal (AdminConfirmModal) */}
      <AdminConfirmModal
        open={deleteConfirmOpen}
        onClose={() => {
          setDeleteConfirmOpen(false);
          setUserToDelete(null);
        }}
        onConfirm={handleConfirmDelete}
        title={
          userToDelete?.id === currentUser?.id
            ? "Delete Your Account?"
            : `Delete "${userToDelete?.name}"?`
        }
        description={
          userToDelete?.id === currentUser?.id
            ? "You are about to delete your own account. You will be logged out immediately."
            : `Are you sure you want to delete the account for ${userToDelete?.name} (${userToDelete?.email})? This user will no longer be able to log in.`
        }
        confirmLabel="Delete Account"
        cancelLabel="Keep Account"
        variant="danger"
      />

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
            placeholder="e.g. Digital Nomad Visa (3 Years)"
            value={programInputName}
            onChange={(e) => setProgramInputName(e.target.value)}
          />

          {programModalMode === "edit" && (
            <p className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6] italic">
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
