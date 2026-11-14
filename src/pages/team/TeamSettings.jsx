import React, { useState } from "react";
import {
  Share2,
  Smartphone,
  Users,
  Shield,
  RotateCcw,
  Plus,
  Pencil,
  Trash2,
  X,
  Check,
  UserCheck,
  User,
  Lock,
  Mail,
  Briefcase,
  AlertCircle,
  LogOut,
} from "lucide-react";
import { useTeamData } from "./teamStore";
import { useNavigate } from "react-router-dom";

const COLOR_OPTIONS = [
  { label: "Blue", value: "bg-blue-600", dot: "#2563eb" },
  { label: "Emerald", value: "bg-emerald-600", dot: "#059669" },
  { label: "Purple", value: "bg-purple-600", dot: "#9333ea" },
  { label: "Amber", value: "bg-amber-600", dot: "#d97706" },
  { label: "Rose", value: "bg-rose-600", dot: "#e11d48" },
  { label: "Cyan", value: "bg-cyan-600", dot: "#0891b2" },
];

export default function TeamSettings() {
  const { teamMembers, currentUser, store } = useTeamData();
  const navigate = useNavigate();

  // Modal State for Add / Edit User
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("add"); // 'add' | 'edit'
  const [editingUserId, setEditingUserId] = useState(null);
  const [formError, setFormError] = useState("");

  const [userForm, setUserForm] = useState({
    name: "",
    email: "",
    password: "123",
    role: "Immigration Specialist",
    isAdmin: false,
    color: "bg-blue-600",
  });

  const handleOpenAdd = () => {
    setModalMode("add");
    setEditingUserId(null);
    setFormError("");
    setUserForm({
      name: "",
      email: "",
      password: "123",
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
      password: user.password || "123",
      role: user.role || "Team Member",
      isAdmin: Boolean(user.isAdmin),
      color: user.color || "bg-blue-600",
    });
    setModalOpen(true);
  };

  const handleSaveUser = (e) => {
    e.preventDefault();
    setFormError("");

    if (!userForm.name.trim() || !userForm.email.trim() || !userForm.password.trim()) {
      setFormError("Name, email, and password are required.");
      return;
    }

    if (modalMode === "add") {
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
      const res = store.updateUser(editingUserId, {
        name: userForm.name.trim(),
        email: userForm.email.trim(),
        password: userForm.password.trim(),
        role: userForm.role.trim() || "Legal Assistant",
        isAdmin: userForm.isAdmin,
        color: userForm.color,
      });

      if (!res.success) {
        setFormError(res.error || "Failed to update user.");
        return;
      }
    }

    setModalOpen(false);
  };

  const handleDeleteUser = (user) => {
    if (user.id === currentUser?.id) {
      if (
        !confirm(
          `Are you sure you want to delete your own account (${user.name})? You will be logged out immediately.`
        )
      ) {
        return;
      }
    } else {
      if (!confirm(`Delete team account for "${user.name}" (${user.email})?`)) {
        return;
      }
    }

    const res = store.deleteUser(user.id);
    if (!res.success) {
      alert(res.error || "Could not delete user.");
    }
  };

  const handleResetData = () => {
    if (confirm("Reset local files, tasks, and team users to initial defaults?")) {
      localStorage.removeItem("cw_team_clients_v4");
      localStorage.removeItem("cw_team_tasks_v4");
      localStorage.removeItem("cw_team_users_v4");
      window.location.reload();
    }
  };

  const handleLogout = () => {
    store.logout();
    navigate("/team/login", { replace: true });
  };

  return (
    <div className="space-y-5">
      {/* Current User Profile Card */}
      <div className="p-4 rounded-3xl bg-gradient-to-br from-[#162a42] to-[#0c1522] border border-white/10 shadow-xl flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div
            className={`w-12 h-12 rounded-2xl ${currentUser?.color || "bg-blue-600"} text-white font-bold text-sm flex items-center justify-center shadow-md`}
          >
            {currentUser?.avatar || "CW"}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-white">{currentUser?.name}</h2>
              <span
                className={`text-[10px] px-2 py-0.5 rounded-full font-bold border ${
                  currentUser?.isAdmin
                    ? "bg-purple-500/20 text-purple-300 border-purple-500/30"
                    : "bg-blue-500/20 text-blue-300 border-blue-500/30"
                }`}
              >
                {currentUser?.isAdmin ? "Administrator" : "Team Member"}
              </span>
            </div>
            <p className="text-xs text-slate-300">{currentUser?.role}</p>
            <p className="text-[11px] text-slate-400 font-mono mt-0.5">{currentUser?.email}</p>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="p-2.5 rounded-xl bg-slate-800/80 hover:bg-red-500/20 text-slate-400 hover:text-red-400 border border-white/5 transition-colors cursor-pointer"
          title="Sign Out"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>

      {/* Team Accounts & User Management Section */}
      <div className="p-4 rounded-3xl bg-slate-900/80 border border-white/10 space-y-3.5 shadow-lg">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-bold text-white text-xs uppercase tracking-wider flex items-center gap-2">
              <Users className="w-4 h-4 text-[#F15F22]" />
              <span>Team Accounts ({teamMembers.length})</span>
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">
              {currentUser?.isAdmin
                ? "Admin mode: Create, edit, and delete team accounts"
                : "Directory of CrossWorld legal team members"}
            </p>
          </div>

          {/* Admin "+ Add User" Button */}
          {currentUser?.isAdmin && (
            <button
              onClick={handleOpenAdd}
              className="px-3 py-1.5 rounded-xl bg-[#F15F22] hover:bg-[#d94f18] text-white text-xs font-semibold flex items-center gap-1.5 shadow-md active:scale-95 transition-all cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add User</span>
            </button>
          )}
        </div>

        {/* User list */}
        <div className="space-y-2">
          {teamMembers.map((member) => {
            const isMe = currentUser?.id === member.id;

            return (
              <div
                key={member.id}
                className="flex items-center justify-between p-3 rounded-2xl bg-slate-800/50 border border-white/5 text-xs hover:border-white/15 transition-all"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div
                    className={`w-9 h-9 rounded-xl ${member.color || "bg-blue-600"} flex items-center justify-center text-xs font-bold text-white shadow-sm shrink-0`}
                  >
                    {member.avatar}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-bold text-white flex items-center gap-1.5 truncate">
                      <span className="truncate">{member.name}</span>
                      {isMe && (
                        <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-[#F15F22]/20 text-[#F15F22] font-semibold border border-[#F15F22]/30 shrink-0">
                          You
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-400 flex items-center gap-2 truncate">
                      <span className="truncate">{member.role}</span>
                      <span>•</span>
                      <span className="font-mono text-slate-400 truncate">{member.email}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 ml-2">
                  {/* Role Badge */}
                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded-lg border flex items-center gap-1 ${
                      member.isAdmin
                        ? "bg-purple-500/15 text-purple-300 border-purple-500/30"
                        : "bg-slate-700/50 text-slate-300 border-white/5"
                    }`}
                  >
                    {member.isAdmin ? (
                      <>
                        <Shield className="w-2.5 h-2.5 text-purple-400" />
                        <span>Admin</span>
                      </>
                    ) : (
                      <>
                        <User className="w-2.5 h-2.5 text-slate-400" />
                        <span>Member</span>
                      </>
                    )}
                  </span>

                  {/* Admin Actions: Edit & Delete */}
                  {currentUser?.isAdmin && (
                    <div className="flex items-center gap-1 pl-1 border-l border-white/10">
                      <button
                        onClick={() => handleOpenEdit(member)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700 transition-colors cursor-pointer"
                        title="Edit User"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => handleDeleteUser(member)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/20 transition-colors cursor-pointer"
                        title="Delete User"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {!currentUser?.isAdmin && (
          <p className="text-[11px] text-slate-400 italic text-center pt-1">
            Note: Only administrators can create, edit, or delete team accounts.
          </p>
        )}
      </div>

      {/* iOS "Add to Home Screen" Instructions Card */}
      <div className="p-5 rounded-3xl bg-gradient-to-br from-[#162a42] to-[#0c1522] border border-[#F15F22]/30 shadow-xl space-y-3.5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#F15F22] text-white flex items-center justify-center shadow-lg shadow-[#F15F22]/30">
            <Smartphone className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white">How to Install on iPhone / iPad</h2>
            <p className="text-xs text-slate-300">Run as a standalone native app</p>
          </div>
        </div>

        <div className="space-y-2 text-xs text-slate-300 pt-1">
          <div className="flex items-start gap-2.5">
            <span className="w-5 h-5 rounded-full bg-slate-800 text-white text-[11px] font-bold flex items-center justify-center shrink-0">
              1
            </span>
            <p>
              Open this page in <strong>Safari</strong> on your iPhone or iPad.
            </p>
          </div>

          <div className="flex items-start gap-2.5">
            <span className="w-5 h-5 rounded-full bg-slate-800 text-white text-[11px] font-bold flex items-center justify-center shrink-0">
              2
            </span>
            <p>
              Tap the <strong>Share</strong> button at the bottom of Safari (
              <Share2 className="w-3.5 h-3.5 inline text-[#F15F22]" />).
            </p>
          </div>

          <div className="flex items-start gap-2.5">
            <span className="w-5 h-5 rounded-full bg-slate-800 text-white text-[11px] font-bold flex items-center justify-center shrink-0">
              3
            </span>
            <p>
              Scroll down and tap <strong>"Add to Home Screen"</strong> (إضافة إلى الشاشة الرئيسية).
            </p>
          </div>

          <div className="flex items-start gap-2.5">
            <span className="w-5 h-5 rounded-full bg-slate-800 text-white text-[11px] font-bold flex items-center justify-center shrink-0">
              4
            </span>
            <p>
              The <strong>CrossWorld</strong> app icon will appear directly on your home screen and
              open full-screen without Safari browser bars!
            </p>
          </div>
        </div>
      </div>

      {/* Data Management */}
      <div className="p-4 rounded-2xl bg-slate-900/80 border border-white/10 space-y-3 text-xs">
        <h3 className="font-bold text-white text-xs uppercase tracking-wider flex items-center gap-2">
          <Shield className="w-4 h-4 text-slate-400" />
          <span>Storage & Offline Data</span>
        </h3>
        <p className="text-slate-400 leading-relaxed">
          All client files, tasks, and team users are stored locally on your device for instant
          offline access and rapid mobile speed.
        </p>

        <button
          onClick={handleResetData}
          className="w-full py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center justify-center gap-2 border border-white/5 active:scale-95 transition-all cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Sample Files, Tasks & Accounts</span>
        </button>
      </div>

      {/* Add / Edit User Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full sm:max-w-md bg-[#0c1522] border-t sm:border border-white/15 rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-white">
                  {modalMode === "add" ? "Add New Team User" : "Edit User Account"}
                </h2>
                <p className="text-xs text-slate-400">
                  {modalMode === "add"
                    ? "Create credentials for an admin or team member"
                    : "Update member permissions and credentials"}
                </p>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveUser} className="p-5 overflow-y-auto space-y-4">
              {formError && (
                <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/30 text-red-300 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Full Name */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Nour El-Din"
                  value={userForm.name}
                  onChange={(e) => setUserForm({ ...userForm, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-white/15 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-[#F15F22]"
                />
              </div>

              {/* Email */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  placeholder="nour@crossworldspain.com"
                  value={userForm.email}
                  onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-white/15 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-[#F15F22]"
                />
              </div>

              {/* Password */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Password *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Account password"
                  value={userForm.password}
                  onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-white/15 text-white placeholder-slate-500 text-sm font-mono focus:outline-none focus:border-[#F15F22]"
                />
              </div>

              {/* Job Title / Role */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Position / Job Title
                </label>
                <input
                  type="text"
                  placeholder="e.g. Senior Immigration Lawyer"
                  value={userForm.role}
                  onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-white/15 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-[#F15F22]"
                />
              </div>

              {/* System Permission Level */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-2">
                  System Access Level
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setUserForm({ ...userForm, isAdmin: false })}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      !userForm.isAdmin
                        ? "bg-[#F15F22]/20 border-[#F15F22] text-white"
                        : "bg-slate-900 border-white/10 text-slate-400 hover:text-white"
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-bold text-xs mb-1">
                      <User className="w-3.5 h-3.5" />
                      <span>Team Member</span>
                    </div>
                    <p className="text-[10px] text-slate-400 leading-tight">
                      Access to all client files & personal tasks
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setUserForm({ ...userForm, isAdmin: true })}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      userForm.isAdmin
                        ? "bg-purple-600/25 border-purple-500 text-white"
                        : "bg-slate-900 border-white/10 text-slate-400 hover:text-white"
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-bold text-xs mb-1 text-purple-300">
                      <Shield className="w-3.5 h-3.5 text-purple-400" />
                      <span>Administrator</span>
                    </div>
                    <p className="text-[10px] text-slate-400 leading-tight">
                      Can create/edit/delete users & view all tasks
                    </p>
                  </button>
                </div>
              </div>

              {/* Color Theme Selector */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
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
                      } ${userForm.color === c.value ? "ring-2 ring-white scale-110" : "opacity-70 hover:opacity-100"}`}
                    >
                      {userForm.color === c.value && <Check className="w-3.5 h-3.5 text-white" />}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-[#F15F22] hover:bg-[#d94f18] text-white font-semibold text-sm shadow-lg shadow-[#F15F22]/25 active:scale-[0.98] transition-all cursor-pointer"
                >
                  {modalMode === "add" ? "Create Account" : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
