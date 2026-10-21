import React, { useState, useEffect } from "react";
import { useAuth } from "@/lib/AuthContext";
import {
  User,
  Shield,
  KeyRound,
  Users,
  Plus,
  Pencil,
  Trash2,
  Copy,
} from "lucide-react";
import { api } from "@/api/apiClient";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import { useAdminTheme } from "@/lib/AdminThemeContext";
import {
  AdminPageHeader,
  AdminCard,
  AdminCardHeader,
  AdminCardSubStrip,
  AdminCardContent,
  AdminBadge,
  AdminButton,
  AdminInput,
  AdminDropdown,
  AdminModal,
  AdminConfirmModal,
} from "@/components/admin";

export default function AdminSettings() {
  const { user, logout } = useAuth();
  const { t } = useTranslation();
  const { adminTheme, isDark } = useAdminTheme();
  const [users, setUsers] = useState([]);
  const [showUserModal, setShowUserModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [userForm, setUserForm] = useState({
    email: "",
    password: "",
    full_name: "",
    role: "editor",
  });
  const [loading, setLoading] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
  });
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);

  useEffect(() => {
    if (user?.role === "admin") {
      loadUsers();
    }
  }, [user]);

  const loadUsers = async () => {
    try {
      const data = await api.auth.getUsers();
      setUsers(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Failed to load users:", error);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (!passwordForm.currentPassword || !passwordForm.newPassword) {
      return toast.error(
        t("admin.fillRequired", "Please fill all required password fields")
      );
    }
    if (passwordForm.newPassword.length < 8) {
      return toast.error(
        t(
          "admin.passwordMinLength",
          "New password must be at least 8 characters long"
        )
      );
    }
    setPasswordLoading(true);
    try {
      await api.auth.changePassword(
        passwordForm.currentPassword,
        passwordForm.newPassword
      );
      toast.success(
        t("admin.passwordChangedSuccess", "Password changed successfully")
      );
      setPasswordForm({ currentPassword: "", newPassword: "" });
    } catch (error) {
      const errMsg =
        error.data?.message ||
        error.message ||
        t("admin.failed", "Failed to update password");
      toast.error(errMsg);
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleCreateUser = () => {
    setEditingUser(null);
    setUserForm({ email: "", password: "", full_name: "", role: "editor" });
    setShowUserModal(true);
  };

  const handleEditUser = (u) => {
    setEditingUser(u);
    setUserForm({
      email: u.email,
      password: "",
      full_name: u.full_name,
      role: u.role,
    });
    setShowUserModal(true);
  };

  const handleSaveUser = async () => {
    if (!userForm.full_name.trim() || !userForm.email.trim()) {
      return toast.error(
        t("admin.fillRequired", "Please fill name and email")
      );
    }
    if (!editingUser && (!userForm.password || userForm.password.length < 8)) {
      return toast.error(
        t(
          "admin.passwordMinLength",
          "Password must be at least 8 characters long"
        )
      );
    }
    if (editingUser && userForm.password && userForm.password.length < 8) {
      return toast.error(
        t(
          "admin.passwordMinLength",
          "Password must be at least 8 characters long"
        )
      );
    }

    setLoading(true);
    try {
      if (editingUser) {
        const payload = {
          email: userForm.email,
          full_name: userForm.full_name,
          role: userForm.role,
        };
        if (userForm.password && userForm.password.trim() !== "") {
          payload.password = userForm.password;
        }
        await api.auth.updateUser(editingUser.id, payload);
        toast.success(t("admin.updateSuccess", "User updated successfully"));
      } else {
        await api.auth.createUser(userForm);
        toast.success(t("admin.addSuccess", "User added successfully"));
      }
      setShowUserModal(false);
      loadUsers();
    } catch (error) {
      const errMsg =
        error.data?.message ||
        error.message ||
        t("admin.failed", "Operation failed");
      toast.error(errMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleCopyEmail = (email) => {
    navigator.clipboard
      .writeText(email)
      .then(() => toast.success("Email copied to clipboard"))
      .catch(() => toast.error("Failed to copy email"));
  };

  const handleDeleteUser = (id, email) => {
    if (id === user?.id) {
      return toast.error(
        t("admin.cannotDeleteSelf", "You cannot delete your own account")
      );
    }
    setConfirmDelete({ id, email });
  };

  const handleConfirmDeleteUser = async () => {
    const { id, email } = confirmDelete;
    setConfirmDelete(null);
    try {
      await api.auth.deleteUser(id);
      toast.success(t("admin.deletedSuccess", "User deleted successfully"));
      loadUsers();
    } catch (error) {
      const errMsg =
        error.data?.message ||
        error.message ||
        t("admin.failed", "Failed to delete user");
      toast.error(errMsg);
    }
  };

  return (
    <div className="space-y-6">
      {/* ── Page Header ── */}
      <AdminPageHeader
        title={t("admin.settings", "Settings")}
        description="Manage your account profile, security credentials, and administrative team members"
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left Column (1 col): Profile & Security */}
        <div className="space-y-6">
          {/* Account Profile Card */}
          <AdminCard>
            <AdminCardHeader
              icon={User}
              title="Profile Overview"
              description="Current session account information"
            />
            <AdminCardContent className="space-y-3">
              <div className={`flex items-center gap-3 pb-3 border-b ${isDark ? "border-zinc-800" : "border-zinc-100"}`}>
                <div className={`w-10 h-10 rounded-full border text-sm font-semibold flex items-center justify-center shrink-0 uppercase ${
                  isDark
                    ? "bg-zinc-800 border-zinc-700 text-zinc-100"
                    : "bg-zinc-100 border-zinc-200 text-zinc-800"
                }`}>
                  {String(user?.full_name || user?.email || "A").slice(0, 1)}
                </div>
                <div className="min-w-0">
                  <div className={`text-xs font-semibold truncate ${isDark ? "text-zinc-100" : "text-zinc-900"}`}>
                    {user?.full_name || "Administrator"}
                  </div>
                  <div className={`text-[11px] truncate ${isDark ? "text-zinc-400" : "text-zinc-400"}`}>
                    {user?.email}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs pt-1">
                <span className={isDark ? "text-zinc-400" : "text-zinc-500"}>System Role</span>
                <AdminBadge status={user?.role === "admin" ? "admin" : "editor"} />
              </div>

              <div className="flex items-center justify-between text-xs pt-1">
                <span className={isDark ? "text-zinc-400" : "text-zinc-500"}>Access Level</span>
                <span className={`font-medium ${isDark ? "text-zinc-200" : "text-zinc-700"}`}>
                  {user?.role === "admin" ? "Full Access" : "Content Editor"}
                </span>
              </div>
            </AdminCardContent>
          </AdminCard>

          {/* Change Password Card */}
          <AdminCard>
            <AdminCardHeader
              icon={KeyRound}
              title="Security & Password"
              description="Update your admin authentication password"
            />
            <AdminCardContent>
              <form onSubmit={handlePasswordChange} className="space-y-4">
                <AdminInput
                  label="Current Password"
                  type="password"
                  required
                  placeholder="••••••••"
                  value={passwordForm.currentPassword}
                  onChange={(e) =>
                    setPasswordForm({
                      ...passwordForm,
                      currentPassword: e.target.value,
                    })
                  }
                />

                <AdminInput
                  label="New Password"
                  type="password"
                  required
                  helperText="Minimum 8 characters"
                  placeholder="••••••••"
                  value={passwordForm.newPassword}
                  onChange={(e) =>
                    setPasswordForm({
                      ...passwordForm,
                      newPassword: e.target.value,
                    })
                  }
                />

                <AdminButton
                  type="submit"
                  variant="primary"
                  className="w-full"
                  disabled={passwordLoading}
                  loading={passwordLoading}
                >
                  Update Password
                </AdminButton>
              </form>
            </AdminCardContent>
          </AdminCard>
        </div>

        {/* Right Column (2 cols): Team & User Management */}
        <div className="lg:col-span-2">
          {user?.role === "admin" ? (
            <AdminCard>
              <AdminCardHeader
                icon={Users}
                title="Team Management"
                description="Manage team member accounts and access permissions"
                action={
                  <AdminButton
                    variant="accent"
                    size="xs"
                    icon={Plus}
                    onClick={handleCreateUser}
                  >
                    Add Member
                  </AdminButton>
                }
              />

              <AdminCardSubStrip>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-zinc-900 dark:text-zinc-100">Team Roster</span>
                  <span className="text-[11px] px-2 py-0.2 rounded font-mono font-medium border bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-200/60 dark:border-zinc-700/60">
                    {users.length} members
                  </span>
                </div>
                <div className="text-[11px] text-zinc-400 dark:text-zinc-500 hidden sm:flex items-center gap-2">
                  <span className="flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    Role-based Access
                  </span>
                </div>
              </AdminCardSubStrip>

              <div className="overflow-x-auto">
                {users.length > 0 ? (
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className={`border-b text-[11px] font-semibold uppercase tracking-wider ${
                        isDark
                          ? "border-zinc-800 bg-zinc-900/90 text-zinc-400"
                          : "border-zinc-100 bg-zinc-50/70 text-zinc-400"
                      }`}>
                        <th className="py-2.5 px-5">Team Member</th>
                        <th className="py-2.5 px-4 hidden sm:table-cell">Email</th>
                        <th className="py-2.5 px-4 text-center">Role</th>
                        <th className="py-2.5 px-5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className={`divide-y text-xs ${isDark ? "divide-zinc-800/80" : "divide-zinc-100"}`}>
                      {users.map((u) => (
                        <tr
                          key={u.id}
                          className={`transition-colors group ${
                            isDark ? "hover:bg-zinc-900/60" : "hover:bg-zinc-50/70"
                          }`}
                        >
                          <td className="py-3 px-5">
                            <div className="flex items-center gap-3">
                              <div className={`w-8 h-8 rounded-full border text-[11px] font-semibold flex items-center justify-center shrink-0 uppercase font-mono shadow-[0_1px_2px_rgba(0,0,0,0.04)] ${
                                isDark
                                  ? "bg-zinc-800 border-zinc-700 text-zinc-200"
                                  : "bg-zinc-100 border-zinc-200/80 text-zinc-700"
                              }`}>
                                {String(u.full_name || u.email || "U").slice(0, 1)}
                              </div>
                              <div className="min-w-0">
                                <div className={`font-semibold truncate ${isDark ? "text-zinc-100" : "text-zinc-900"}`}>
                                  {u.full_name || "Unnamed Member"}
                                </div>
                                <div className={`text-[11px] truncate sm:hidden font-mono ${isDark ? "text-zinc-400" : "text-zinc-500"}`}>
                                  {u.email}
                                </div>
                              </div>
                            </div>
                          </td>

                          <td className={`py-3 px-4 hidden sm:table-cell font-mono text-xs ${isDark ? "text-zinc-400" : "text-zinc-500"}`}>
                            {u.email}
                          </td>

                          <td className="py-3 px-4 text-center">
                            <AdminBadge
                              status={u.role === "admin" ? "admin" : "editor"}
                            />
                          </td>

                          <td className="py-3 px-5 text-right">
                            <div className="flex items-center justify-end gap-1">
                              <button
                                onClick={() => handleCopyEmail(u.email)}
                                className={`p-1.5 rounded transition-colors ${
                                  isDark
                                    ? "text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800"
                                    : "text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100"
                                }`}
                                title="Copy email address"
                              >
                                <Copy className="w-3.5 h-3.5" />
                              </button>

                              <button
                                onClick={() => handleEditUser(u)}
                                className={`p-1.5 rounded transition-colors ${
                                  isDark
                                    ? "text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800"
                                    : "text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100"
                                }`}
                                title="Edit user"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>

                              {u.id !== user?.id && (
                                <button
                                  onClick={() => handleDeleteUser(u.id, u.email)}
                                  className={`p-1.5 rounded transition-colors ${
                                    isDark
                                      ? "text-zinc-400 hover:text-rose-400 hover:bg-rose-950/40"
                                      : "text-zinc-400 hover:text-rose-600 hover:bg-rose-50"
                                  }`}
                                  title="Delete user"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <div className="p-8 text-center text-xs text-slate-400">
                    Loading team accounts...
                  </div>
                )}
              </div>
            </AdminCard>
          ) : (
            <AdminCard>
              <AdminCardHeader
                icon={Shield}
                title="Access Restrictions"
                description="Administrative controls"
              />
              <AdminCardContent>
                <div className="p-6 text-center text-xs text-slate-500 space-y-1">
                  <p className="font-semibold text-slate-700">
                    Administrator Privileges Required
                  </p>
                  <p>
                    Team account management and user administration are restricted to admin users.
                  </p>
                </div>
              </AdminCardContent>
            </AdminCard>
          )}
        </div>
      </div>

      {/* ── Add / Edit User Modal ── */}
      <AdminModal
        open={showUserModal}
        onClose={() => setShowUserModal(false)}
        title={editingUser ? "Edit Team Member" : "Add Team Member"}
        description="Manage system permissions and administrative credentials"
        footer={
          <>
            <AdminButton
              variant="outline"
              disabled={loading}
              onClick={() => setShowUserModal(false)}
            >
              Cancel
            </AdminButton>
            <AdminButton
              variant="accent"
              disabled={loading}
              loading={loading}
              onClick={handleSaveUser}
            >
              {editingUser ? "Save Changes" : "Create Account"}
            </AdminButton>
          </>
        }
      >
        <div className="space-y-4">
          <AdminInput
            label="Full Name"
            required
            placeholder="e.g. Maria Gonzalez"
            value={userForm.full_name}
            onChange={(e) =>
              setUserForm({ ...userForm, full_name: e.target.value })
            }
          />

          <AdminInput
            label="Email Address"
            type="email"
            required
            placeholder="maria@crossworld.com"
            value={userForm.email}
            onChange={(e) =>
              setUserForm({ ...userForm, email: e.target.value })
            }
          />

          <AdminDropdown
            label="Account Role & Permissions"
            options={[
              { value: "editor", label: "Editor — Can manage articles, submissions & invoices" },
              { value: "admin", label: "Admin — Full system access including team & testimonials" },
            ]}
            value={userForm.role}
            onChange={(val) =>
              setUserForm({ ...userForm, role: val })
            }
            size="sm"
          />

          <AdminInput
            label={editingUser ? "New Password (Leave blank to keep unchanged)" : "Initial Password"}
            type="password"
            required={!editingUser}
            helperText="Minimum 8 characters"
            placeholder="••••••••"
            value={userForm.password}
            onChange={(e) =>
              setUserForm({ ...userForm, password: e.target.value })
            }
          />
        </div>
      </AdminModal>

      <AdminConfirmModal
        open={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        onConfirm={handleConfirmDeleteUser}
        title={t("admin.confirmDeleteUser", `Delete user ${confirmDelete?.email || ""}?`)}
        description={t(
          "admin.confirmDeleteUserDesc",
          "This action cannot be undone. The user account will be permanently removed."
        )}
        confirmLabel={t("admin.delete", "Delete")}
        cancelLabel={t("admin.cancel", "Cancel")}
        variant="danger"
      />
    </div>
  );
}