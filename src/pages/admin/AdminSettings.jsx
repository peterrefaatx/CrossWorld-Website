import { useAuth } from "@/lib/AuthContext";
import { LogOut, User, Mail, Shield, Plus, Trash2, Edit, Users, Settings, X, KeyRound } from "lucide-react";
import { useState, useEffect } from "react";
import { api } from "@/api/apiClient";
import toast from "react-hot-toast";
import { useTranslation } from "react-i18next";

function PanelCard({ children, className = "" }) {
  return (
    <div className={`bg-white border border-slate-100/90 rounded-[7px] shadow-sm overflow-hidden ${className}`}>
      {children}
    </div>
  );
}

function PanelHeader({ icon: Icon, title, sub, action }) {
  return (
    <div className="px-5 py-4 flex items-center justify-between border-b border-slate-100">
      <div className="flex items-center gap-3">
        {Icon && <Icon className="w-4 h-4 text-[#F15F22]" />}
        <div>
          <div className="text-sm font-bold text-[#032C48]">{title}</div>
          {sub && <div className="text-[11px] text-[#032C48]/40 font-medium mt-0.5">{sub}</div>}
        </div>
      </div>
      {action}
    </div>
  );
}

function FormInput({ label, helperText, error, ...props }) {
  return (
    <div>
      {label && (
        <label className="text-[11px] font-bold text-[#032C48]/70 uppercase tracking-wider block mb-1.5">
          {label}
        </label>
      )}
      <input
        className="w-full px-3.5 py-2.5 text-xs text-[#032C48] bg-slate-50 border border-slate-200 rounded-[7px] outline-none transition-all duration-150 placeholder:text-[#032C48]/30 font-medium focus:bg-white focus:border-[#F15F22] focus:ring-1 focus:ring-[#F15F22]/20"
        {...props}
      />
      {helperText && <p className="text-[11px] text-[#032C48]/40 mt-1 font-medium">{helperText}</p>}
      {error && <p className="text-[11px] text-red-500 font-semibold mt-1">{error}</p>}
    </div>
  );
}

function FormSelect({ label, children, ...props }) {
  return (
    <div>
      {label && (
        <label className="text-[11px] font-bold text-[#032C48]/70 uppercase tracking-wider block mb-1.5">
          {label}
        </label>
      )}
      <div className="relative">
        <select
          className="w-full px-3.5 py-2.5 text-xs text-[#032C48] bg-slate-50 border border-slate-200 rounded-[7px] outline-none transition-all duration-150 cursor-pointer font-medium appearance-none focus:bg-white focus:border-[#F15F22] focus:ring-1 focus:ring-[#F15F22]/20 pe-8"
          {...props}
        >
          {children}
        </select>
        <div className="absolute end-3 top-1/2 -translate-y-1/2 pointer-events-none text-[#032C48]/40">
          <svg fill="currentColor" height="14" viewBox="0 0 24 24" width="14" xmlns="http://www.w3.org/2000/svg">
            <path d="M7 10l5 5 5-5z" />
          </svg>
        </div>
      </div>
    </div>
  );
}

export default function AdminSettings() {
  const { user, logout } = useAuth();
  const { t } = useTranslation();
  const [users, setUsers] = useState([]);
  const [showUserModal, setShowUserModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [userForm, setUserForm] = useState({ email: "", password: "", full_name: "", role: "editor" });
  const [loading, setLoading] = useState(false);
  const [passwordForm, setPasswordForm] = useState({ currentPassword: "", newPassword: "" });
  const [passwordLoading, setPasswordLoading] = useState(false);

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
      return toast.error(t("admin.fillRequired", "Please fill all required fields"));
    }
    if (passwordForm.newPassword.length < 8) {
      return toast.error(t("admin.passwordMinLength", "New password must be at least 8 characters long"));
    }
    setPasswordLoading(true);
    try {
      await api.auth.changePassword(passwordForm.currentPassword, passwordForm.newPassword);
      toast.success(t("admin.passwordChangedSuccess", "Password changed successfully"));
      setPasswordForm({ currentPassword: "", newPassword: "" });
    } catch (error) {
      const errMsg = error.data?.message || error.message || t("admin.failed", "Failed to update password");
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
    setUserForm({ email: u.email, password: "", full_name: u.full_name, role: u.role });
    setShowUserModal(true);
  };

  const handleSaveUser = async () => {
    if (!userForm.full_name || !userForm.email) {
      return toast.error(t("admin.fillRequired", "Please fill all required fields"));
    }
    if (!editingUser && (!userForm.password || userForm.password.length < 8)) {
      return toast.error(t("admin.passwordMinLength", "Password must be at least 8 characters long"));
    }
    if (editingUser && userForm.password && userForm.password.length < 8) {
      return toast.error(t("admin.passwordMinLength", "Password must be at least 8 characters long"));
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
      const errMsg = error.data?.errors?.[0]?.msg || error.data?.message || error.message || "Failed";
      toast.error(errMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (id) => {
    if (!confirm(t("admin.confirmDeleteUser", "Are you sure you want to delete this user?"))) return;
    try {
      await api.auth.deleteUser(id);
      toast.success(t("admin.deletedSuccess", "Deleted successfully"));
      loadUsers();
    } catch (error) {
      toast.error(error.data?.message || "Failed");
    }
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#032C48] tracking-tight">{t("admin.settings", "Settings")}</h1>
        <p className="text-xs text-[#032C48]/40 mt-1 font-medium">Account & System Settings</p>
      </div>

      {/* Account Info */}
      <PanelCard>
        <PanelHeader icon={User} title={t("admin.accountInfo", "Account Info")} sub="Personal Account Details" />
        <div className="p-5">
          <div className="flex items-center gap-4 mb-5">
            <div>
              <div className="text-base font-bold text-[#032C48]">{user?.full_name || "Admin"}</div>
              <div className="text-xs text-[#032C48]/50 font-medium mt-0.5" dir="ltr">
                {user?.email}
              </div>
              <span
                className={`inline-flex mt-2 text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                  user?.role === "admin"
                    ? "text-[#032C48] bg-[#032C48]/10 border border-[#032C48]/20"
                    : "text-[#F15F22] bg-[#F15F22]/10 border border-[#F15F22]/20"
                }`}
              >
                {user?.role === "admin" ? t("admin.roleAdmin", "Admin") : t("admin.roleEditor", "Editor")}
              </span>
            </div>
          </div>

          <div className="border border-slate-100 rounded-[7px] overflow-hidden bg-slate-50/50">
            {[
              { label: t("admin.fullName", "Full Name"), value: user?.full_name },
              { label: t("admin.email", "Email"), value: user?.email, ltr: true },
              {
                label: t("admin.role", "Role"),
                value: user?.role === "admin" ? t("admin.roleAdmin", "Admin") : t("admin.roleEditor", "Editor"),
              },
            ].map((row, i) => (
              <div
                key={i}
                className="flex items-center gap-3 px-4 py-3"
                style={{ borderBottom: i < 2 ? "1px solid #f1f5f9" : "none" }}
              >
                <span className="text-xs text-[#032C48]/40 font-semibold w-32">{row.label}</span>
                <span className="text-xs font-bold text-[#032C48]" dir={row.ltr ? "ltr" : undefined}>
                  {row.value || "—"}
                </span>
              </div>
            ))}
          </div>
        </div>
      </PanelCard>

      {/* Change Password (accessible to admins and all authenticated users) */}
      <PanelCard>
        <PanelHeader
          icon={KeyRound}
          title={t("admin.changePassword", "Change Password")}
          sub="Update your account password securely"
        />
        <form onSubmit={handlePasswordChange} className="p-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormInput
              label={t("admin.currentPassword", "Current Password")}
              type="password"
              required
              value={passwordForm.currentPassword}
              onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
              placeholder="••••••••"
              dir="ltr"
            />
            <FormInput
              label={t("admin.newPassword", "New Password")}
              type="password"
              required
              value={passwordForm.newPassword}
              onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
              placeholder="••••••••"
              dir="ltr"
              helperText={t("admin.passwordMinLength", "Must be at least 8 characters long")}
            />
          </div>
          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={passwordLoading}
              className="px-5 py-2.5 bg-[#F15F22] hover:bg-[#d94f18] text-white text-xs font-bold rounded-[7px] shadow-sm transition-all duration-150 disabled:opacity-50 active:scale-[0.99]"
            >
              {passwordLoading ? t("admin.loading", "Saving...") : t("admin.save", "Save Changes")}
            </button>
          </div>
        </form>
      </PanelCard>

      {/* User Management (Admin only) */}
      {user?.role === "admin" && (
        <PanelCard>
          <PanelHeader
            icon={Users}
            title={t("admin.userManagement", "User Management")}
            sub="Manage admin and editor accounts"
            action={
              <button
                onClick={handleCreateUser}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-[#F15F22] hover:bg-[#d94f18] text-white text-xs font-bold rounded-[7px] shadow-sm transition-all duration-150 active:scale-[0.99]"
              >
                <Plus className="w-3.5 h-3.5" />
                {t("admin.addUser", "Add User")}
              </button>
            }
          />
          <div className="p-4 space-y-2">
            {users.map((u) => {
              const isAdmin = u.role === "admin";
              return (
                <div
                  key={u.id}
                  className="flex items-center justify-between p-3.5 rounded-[7px] border border-slate-100 hover:border-slate-200 bg-slate-50/50 hover:bg-slate-50 transition-all duration-150"
                >
                  <div className="flex items-center gap-3">
                    <div>
                      <div className="text-xs font-bold text-[#032C48]">{u.full_name}</div>
                      <div className="text-[11px] text-[#032C48]/45 font-medium mt-0.5" dir="ltr">
                        {u.email}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                        isAdmin
                          ? "text-[#032C48] bg-[#032C48]/10 border border-[#032C48]/20"
                          : "text-[#F15F22] bg-[#F15F22]/10 border border-[#F15F22]/20"
                      }`}
                    >
                      {isAdmin ? t("admin.roleAdmin", "Admin") : t("admin.roleEditor", "Editor")}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleEditUser(u)}
                        className="p-1.5 rounded-[7px] text-[#032C48]/40 hover:text-[#032C48] hover:bg-slate-200/60 transition-all duration-150"
                        title={t("admin.edit", "Edit")}
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      {u.id !== user?.id && (
                        <button
                          onClick={() => handleDeleteUser(u.id)}
                          className="p-1.5 rounded-[7px] text-[#032C48]/40 hover:text-red-500 hover:bg-red-50 transition-all duration-150"
                          title={t("admin.delete", "Delete")}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </PanelCard>
      )}

      {/* Business Info */}
      <PanelCard>
        <PanelHeader icon={Settings} title={t("admin.businessInfo", "Business Info")} sub="Global Contact Information" />
        <div className="p-4 space-y-1">
          {[
            { label: "WhatsApp", value: "+34 624 78 35 98" },
            { label: "Email", value: "info@crossworldspain.com" },
            { label: "Location", value: "Madrid, España" },
          ].map((row, i) => (
            <div key={i} className="flex items-center gap-3 px-4 py-2.5 rounded-[7px]">
              <span className="text-xs font-bold text-[#032C48]/40 w-24">{row.label}</span>
              <span className="text-xs font-semibold text-[#032C48]/75" dir="ltr">
                {row.value}
              </span>
            </div>
          ))}
        </div>
      </PanelCard>

      {/* Logout */}
      <button
        onClick={logout}
        className="flex items-center gap-2 px-5 py-2.5 rounded-[7px] text-xs font-bold transition-all duration-150 border border-red-200 text-red-500 hover:bg-red-50 hover:border-red-300"
      >
        <LogOut className="w-3.5 h-3.5" />
        {t("admin.logout", "Logout")}
      </button>

      {/* Add / Edit User Modal */}
      {showUserModal && (
        <div
          className="fixed inset-0 flex items-center justify-center z-[100] p-4 bg-[#032C48]/50 backdrop-blur-sm animate-in fade-in duration-200"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowUserModal(false);
          }}
        >
          <div className="bg-white border border-slate-100 rounded-[7px] shadow-2xl max-w-md w-full p-6 space-y-5 relative animate-in zoom-in-95 duration-200">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-base font-extrabold text-[#032C48]">
                  {editingUser ? t("admin.editUser", "Edit User") : t("admin.addUser", "Add User")}
                </h2>
                <p className="text-xs text-[#032C48]/40 font-medium mt-0.5">
                  {editingUser ? "Update account details and role permissions" : "Create a new user account with role permissions"}
                </p>
              </div>
              <button
                onClick={() => setShowUserModal(false)}
                className="text-[#032C48]/40 hover:text-[#032C48] p-1 rounded-[7px] hover:bg-slate-100 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSaveUser();
              }}
              className="space-y-4"
            >
              <FormInput
                label={t("admin.fullName", "Full Name")}
                type="text"
                required
                value={userForm.full_name}
                onChange={(e) => setUserForm({ ...userForm, full_name: e.target.value })}
                placeholder={t("admin.fullName", "Full Name")}
              />
              <FormInput
                label={t("admin.email", "Email")}
                type="email"
                required
                value={userForm.email}
                onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                dir="ltr"
                placeholder="email@example.com"
              />
              <FormInput
                label={
                  editingUser
                    ? t("admin.newPasswordOptional", "Password (leave empty to keep current)")
                    : t("admin.password", "Password")
                }
                type="password"
                required={!editingUser}
                value={userForm.password}
                onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
                dir="ltr"
                placeholder="••••••••"
                helperText={
                  editingUser
                    ? undefined
                    : t("admin.passwordMinLength", "Must be at least 8 characters long")
                }
              />
              <FormSelect
                label={t("admin.role", "Role")}
                value={userForm.role}
                onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}
              >
                <option value="editor">{t("admin.roleEditorDesc", "Editor — articles and submissions only")}</option>
                <option value="admin">{t("admin.roleAdminDesc", "Admin — full permissions")}</option>
              </FormSelect>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 py-2.5 bg-[#F15F22] hover:bg-[#d94f18] text-white text-xs font-bold rounded-[7px] shadow-sm transition-all duration-150 disabled:opacity-50 active:scale-[0.99]"
                >
                  {loading ? t("admin.loading", "Loading...") : t("admin.save", "Save")}
                </button>
                <button
                  type="button"
                  onClick={() => setShowUserModal(false)}
                  className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-[#032C48]/70 hover:text-[#032C48] text-xs font-semibold rounded-[7px] transition-all duration-150"
                >
                  {t("admin.cancel", "Cancel")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}