import { useAuth } from "@/lib/AuthContext";
import { LogOut, User, Mail, Shield, Plus, Trash2, Edit, Users, Settings } from "lucide-react";
import { useState, useEffect } from "react";
import { api } from "@/api/apiClient";
import toast from "react-hot-toast";

function PanelCard({ children, className = "" }) {
  return (
    <div className={`rounded-2xl overflow-hidden ${className}`}
      style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}>
      {children}
    </div>
  );
}

function PanelHeader({ icon: Icon, title, sub, action }) {
  return (
    <div className="px-5 py-4 flex items-center justify-between"
      style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
      <div className="flex items-center gap-3">
        {Icon && (
          <div className="w-7 h-7 rounded-lg flex items-center justify-center"
            style={{ background: "rgba(232,122,16,0.12)", border: "1px solid rgba(232,122,16,0.18)" }}>
            <Icon className="w-3.5 h-3.5" style={{ color: "#e87a10" }} />
          </div>
        )}
        <div>
          <div className="text-sm font-bold text-white/85">{title}</div>
          {sub && <div className="text-[10px] text-white/30 font-medium mt-0.5">{sub}</div>}
        </div>
      </div>
      {action}
    </div>
  );
}

function DarkInput({ label, ...props }) {
  return (
    <div>
      {label && <label className="text-[10px] font-bold text-white/35 uppercase tracking-wider block mb-2">{label}</label>}
      <input
        className="w-full px-4 py-2.5 text-sm text-white/85 outline-none transition-all duration-200 placeholder:text-white/25"
        style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "12px" }}
        onFocus={e => { e.target.style.borderColor = "rgba(232,122,16,0.5)"; e.target.style.boxShadow = "0 0 0 3px rgba(232,122,16,0.08)"; }}
        onBlur={e => { e.target.style.borderColor = "rgba(255,255,255,0.08)"; e.target.style.boxShadow = "none"; }}
        {...props}
      />
    </div>
  );
}

function DarkSelect({ label, children, ...props }) {
  return (
    <div>
      {label && <label className="text-[10px] font-bold text-white/35 uppercase tracking-wider block mb-2">{label}</label>}
      <div className="relative">
        <select
          className="w-full px-4 py-2.5 text-sm text-white/75 outline-none transition-all duration-200 cursor-pointer appearance-none text-right pr-4 pl-10"
          style={{ 
            background: "rgba(255,255,255,0.04)", 
            border: "1px solid rgba(255,255,255,0.08)", 
            borderRadius: "12px" 
          }}
          onFocus={e => { e.target.style.borderColor = "rgba(232,122,16,0.5)"; e.target.style.boxShadow = "0 0 0 3px rgba(232,122,16,0.08)"; }}
          onBlur={e => { e.target.style.borderColor = "rgba(255,255,255,0.08)"; e.target.style.boxShadow = "none"; }}
          {...props}
        >
          {children}
        </select>
        <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none text-white/40">
          <svg fill="currentColor" height="16" viewBox="0 0 24 24" width="16" xmlns="http://www.w3.org/2000/svg">
            <path d="M7 10l5 5 5-5z"/>
          </svg>
        </div>
      </div>
    </div>
  );
}

export default function AdminSettings() {
  const { user, logout } = useAuth();
  const [users, setUsers] = useState([]);
  const [showUserModal, setShowUserModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [userForm, setUserForm] = useState({ email: "", password: "", full_name: "", role: "editor" });
  const [loading, setLoading] = useState(false);
  const [passwordForm, setPasswordForm] = useState({ currentPassword: "", newPassword: "" });
  const [passwordLoading, setPasswordLoading] = useState(false);

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (!passwordForm.currentPassword || !passwordForm.newPassword) {
      return toast.error("يرجى ملء جميع الحقول");
    }
    if (passwordForm.newPassword.length < 8) {
      return toast.error("كلمة المرور الجديدة يجب أن تكون 8 أحرف على الأقل");
    }
    
    setPasswordLoading(true);
    try {
      await api.auth.changePassword(passwordForm.currentPassword, passwordForm.newPassword);
      toast.success("تم تغيير كلمة المرور بنجاح");
      setPasswordForm({ currentPassword: "", newPassword: "" });
    } catch (error) {
      toast.error(error.response?.data?.message || error.data?.message || error.message || "فشل تغيير كلمة المرور");
    } finally {
      setPasswordLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role === 'admin') loadUsers();
  }, [user]);

  const loadUsers = async () => {
    try {
      const data = await api.auth.getUsers();
      setUsers(data);
    } catch (error) {
      console.error('Failed to load users:', error);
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
    setLoading(true);
    try {
      if (editingUser) {
        await api.auth.updateUser(editingUser.id, userForm);
        toast.success('تم تحديث المستخدم بنجاح');
      } else {
        await api.auth.createUser(userForm);
        toast.success('تم إنشاء المستخدم بنجاح');
      }
      setShowUserModal(false);
      loadUsers();
    } catch (error) {
      const errMsg = error.data?.errors?.[0]?.msg || error.data?.message || error.message || 'فشل حفظ المستخدم';
      toast.error(errMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (id) => {
    if (!confirm('هل أنت متأكد من حذف هذا المستخدم؟')) return;
    try {
      await api.auth.deleteUser(id);
      toast.success('تم حذف المستخدم بنجاح');
      loadUsers();
    } catch (error) {
      toast.error(error.data?.message || 'فشل حذف المستخدم');
    }
  };

  const roleConfig = {
    admin: { label: "مدير", color: "#8b5cf6", bg: "rgba(139,92,246,0.12)", border: "rgba(139,92,246,0.2)" },
    editor: { label: "محرر", color: "#3b82f6", bg: "rgba(59,130,246,0.12)", border: "rgba(59,130,246,0.2)" },
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-white tracking-tight">الإعدادات</h1>
        <p className="text-sm text-white/35 mt-1 font-medium">إعدادات الحساب والنظام</p>
      </div>

      {/* Account Overview Card */}
      <PanelCard>
        <PanelHeader icon={User} title="معلومات الحساب" sub="Account Info" />
        <div className="p-5">
          <div className="flex items-center gap-4 mb-5">
            <div>
              <div className="text-base font-bold text-white">{user?.full_name || "Admin"}</div>
              <div className="text-sm text-white/40 font-medium mt-0.5" dir="ltr">{user?.email}</div>
              <span className="inline-flex mt-1.5 text-[10px] font-bold px-2.5 py-0.5 rounded-full"
                style={roleConfig[user?.role] ? {
                  color: roleConfig[user.role].color,
                  background: roleConfig[user.role].bg,
                  border: `1px solid ${roleConfig[user.role].border}`
                } : {}}>
                {user?.role === "admin" ? "مدير" : "محرر"}
              </span>
            </div>
          </div>

          <div className="space-y-0" style={{ borderRadius: "12px", overflow: "hidden", border: "1px solid rgba(255,255,255,0.06)" }}>
            {[
              { icon: User, label: "الاسم الكامل", value: user?.full_name },
              { icon: Mail, label: "البريد الإلكتروني", value: user?.email, ltr: true },
              { icon: Shield, label: "الدور", value: user?.role === "admin" ? "مدير النظام" : "محرر المحتوى" },
            ].map((row, i) => (
              <div key={i} className="flex items-center gap-3 px-4 py-3"
                style={{ borderBottom: i < 2 ? "1px solid rgba(255,255,255,0.04)" : "none", background: "rgba(255,255,255,0.01)" }}>
                <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ background: "rgba(255,255,255,0.05)" }}>
                  <row.icon className="w-3.5 h-3.5 text-white/30" />
                </div>
                <span className="text-xs text-white/30 font-medium w-32">{row.label}</span>
                <span className="text-sm font-semibold text-white/70" dir={row.ltr ? "ltr" : "rtl"}>{row.value || "—"}</span>
              </div>
            ))}
          </div>
        </div>
      </PanelCard>

      {/* Change Password Card - Admin Only */}
      {user?.role === 'admin' && (
        <PanelCard>
          <PanelHeader icon={Shield} title="تغيير كلمة المرور" sub="Change Password" />
          <form onSubmit={handlePasswordChange} className="p-5 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <DarkInput
                label="كلمة المرور الحالية"
                type="password"
                required
                value={passwordForm.currentPassword}
                onChange={e => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                placeholder="••••••••"
                dir="ltr"
              />
              <DarkInput
                label="كلمة المرور الجديدة"
                type="password"
                required
                value={passwordForm.newPassword}
                onChange={e => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                placeholder="••••••••"
                dir="ltr"
              />
            </div>
            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={passwordLoading}
                className="px-5 py-2.5 text-white text-xs font-bold rounded-xl transition-all duration-200 hover:scale-[1.02] disabled:opacity-50"
                style={{ background: "linear-gradient(135deg, #e87a10, #f5a040)", boxShadow: "0 4px 12px rgba(232,122,16,0.25)" }}
              >
                {passwordLoading ? 'جاري التحديث...' : 'تحديث كلمة المرور'}
              </button>
            </div>
          </form>
        </PanelCard>
      )}

      {/* User Management - Admin Only */}
      {user?.role === 'admin' && (
        <PanelCard>
          <PanelHeader
            icon={Users}
            title="إدارة المستخدمين"
            sub="Users Management"
            action={
              <button onClick={handleCreateUser}
                className="flex items-center gap-2 px-4 py-2 text-white text-xs font-bold rounded-xl transition-all duration-200 hover:scale-[1.02]"
                style={{ background: "linear-gradient(135deg, #e87a10, #f5a040)", boxShadow: "0 4px 12px rgba(232,122,16,0.25)" }}>
                <Plus className="w-3.5 h-3.5" />
                إضافة مستخدم
              </button>
            }
          />

          <div className="p-4 space-y-2">
            {users.map((u) => {
              const rc = roleConfig[u.role] || roleConfig.editor;
              return (
                <div key={u.id}
                  className="flex items-center justify-between p-4 rounded-2xl transition-all duration-200 group hover:bg-white/[0.02]"
                  style={{ border: "1px solid rgba(255,255,255,0.06)" }}>
                  <div className="flex items-center gap-3">
                    <div>
                      <div className="text-sm font-bold text-white/85">{u.full_name}</div>
                      <div className="text-xs text-white/35 font-medium mt-0.5" dir="ltr">{u.email}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold px-3 py-1 rounded-full"
                      style={{ color: rc.color, background: rc.bg, border: `1px solid ${rc.border}` }}>
                      {rc.label}
                    </span>
                    {u.id !== user.id && (
                      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                        <button onClick={() => handleEditUser(u)}
                          className="p-2 rounded-lg transition-all duration-200 text-white/30 hover:text-white/70"
                          onMouseEnter={e => { e.currentTarget.style.background = "rgba(255,255,255,0.06)"; }}
                          onMouseLeave={e => { e.currentTarget.style.background = "transparent"; }}>
                          <Edit className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleDeleteUser(u.id)}
                          className="p-2 rounded-lg transition-all duration-200 text-white/30 hover:text-red-400"
                          onMouseEnter={e => { e.currentTarget.style.background = "rgba(239,68,68,0.08)"; }}
                          onMouseLeave={e => { e.currentTarget.style.background = "transparent"; }}>
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </PanelCard>
      )}

      {/* Business Info */}
      <PanelCard>
        <PanelHeader icon={Settings} title="معلومات النشاط التجاري" sub="Business Info" />
        <div className="p-4 space-y-1">
          {[
            { label: "WhatsApp", value: "+34 604 811 874" },
            { label: "Email", value: "info@crossworldspain.com" },
            { label: "Location", value: "Madrid, España" },
          ].map((row, i) => (
            <div key={i} className="flex items-center gap-3 px-4 py-3 rounded-xl transition-colors hover:bg-white/[0.02]"
              style={{ border: i < 2 ? "none" : "none" }}>
              <span className="text-xs font-bold text-white/30 w-24">{row.label}</span>
              <span className="text-sm font-medium text-white/60" dir="ltr">{row.value}</span>
            </div>
          ))}
        </div>
      </PanelCard>

      {/* Logout */}
      <button onClick={logout}
        className="flex items-center gap-2.5 px-6 py-3 rounded-2xl text-sm font-bold transition-all duration-200 hover:scale-[1.02]"
        style={{ border: "1px solid rgba(239,68,68,0.15)", color: "#f87171", background: "rgba(239,68,68,0.04)" }}
        onMouseEnter={e => { e.currentTarget.style.background = "#ef4444"; e.currentTarget.style.color = "white"; e.currentTarget.style.boxShadow = "0 4px 20px rgba(239,68,68,0.3)"; e.currentTarget.style.borderColor = "transparent"; }}
        onMouseLeave={e => { e.currentTarget.style.background = "rgba(239,68,68,0.04)"; e.currentTarget.style.color = "#f87171"; e.currentTarget.style.boxShadow = "none"; e.currentTarget.style.borderColor = "rgba(239,68,68,0.15)"; }}>
        <LogOut className="w-4 h-4" />
        تسجيل الخروج
      </button>

      {/* User Modal */}
      {showUserModal && (
        <div className="fixed inset-0 flex items-center justify-center z-[100] p-4"
          style={{ background: "rgba(0,0,0,0.75)", backdropFilter: "blur(12px)" }}
          onClick={(e) => { if (e.target === e.currentTarget) setShowUserModal(false); }}>
          <div className="max-w-md w-full p-6 space-y-5 relative"
            style={{
              background: "linear-gradient(135deg, rgba(1,17,29,0.98), rgba(2,22,38,0.99))",
              border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: "24px",
              boxShadow: "0 40px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(232,122,16,0.05) inset",
            }}>

            {/* Ambient glow */}
            <div className="absolute top-0 right-0 left-0 h-32 pointer-events-none rounded-t-3xl"
              style={{ background: "radial-gradient(ellipse at 60% 0%, rgba(232,122,16,0.07), transparent)" }} />

            <div className="relative">
              <h2 className="text-lg font-extrabold text-white">
                {editingUser ? 'تعديل مستخدم' : 'إضافة مستخدم جديد'}
              </h2>
              <p className="text-xs text-white/35 mt-0.5 font-medium">
                {editingUser ? 'Edit User Account' : 'New User Account'}
              </p>
            </div>

            <div className="relative space-y-4">
              <DarkInput
                label="الاسم الكامل"
                type="text"
                value={userForm.full_name}
                onChange={(e) => setUserForm({ ...userForm, full_name: e.target.value })}
                dir="rtl"
                placeholder="الاسم الكامل"
              />
              <DarkInput
                label="البريد الإلكتروني"
                type="email"
                value={userForm.email}
                onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                dir="ltr"
                placeholder="email@example.com"
              />
              <DarkInput
                label={editingUser ? 'كلمة المرور الجديدة (اتركها فارغة للإبقاء على القديمة)' : 'كلمة المرور'}
                type="password"
                value={userForm.password}
                onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
                dir="ltr"
                placeholder="••••••••"
              />
              <DarkSelect
                label="الدور"
                value={userForm.role}
                onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}
              >
                <option value="editor" style={{ background: "#01111d", color: "rgba(255,255,255,0.8)" }}>محرر — مقالات وطلبات التواصل فقط</option>
                <option value="admin" style={{ background: "#01111d", color: "rgba(255,255,255,0.8)" }}>مدير — صلاحيات كاملة</option>
              </DarkSelect>
            </div>

            <div className="relative flex gap-3">
              <button onClick={handleSaveUser} disabled={loading}
                className="flex-1 py-2.5 rounded-xl text-white text-sm font-bold transition-all duration-200 disabled:opacity-50 hover:scale-[1.01]"
                style={{ background: "linear-gradient(135deg, #e87a10, #f5a040)", boxShadow: "0 4px 15px rgba(232,122,16,0.25)" }}>
                {loading ? 'جاري الحفظ...' : 'حفظ'}
              </button>
              <button onClick={() => setShowUserModal(false)}
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 hover:bg-white/[0.06]"
                style={{ border: "1px solid rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.5)" }}>
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}