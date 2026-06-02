import { useState, useEffect } from "react";
import { api } from "@/api/apiClient";
import { Pencil, Trash2, Star, Check, X } from "lucide-react";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";

const empty = { name: "", country: "", text: "", rating: 5, published: true };

function PanelCard({ children, className = "" }) {
  return (
    <div className={`rounded-2xl overflow-hidden ${className}`}
      style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}>
      {children}
    </div>
  );
}

function PanelHeader({ children }) {
  return (
    <div className="px-5 py-4" style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
      {children}
    </div>
  );
}

function DarkInput({ className = "", ...props }) {
  return (
    <input
      className={`w-full px-4 py-2.5 text-sm text-white/85 outline-none transition-all duration-200 placeholder:text-white/25 ${className}`}
      style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "12px" }}
      onFocus={e => { e.target.style.borderColor = "rgba(232,122,16,0.5)"; e.target.style.boxShadow = "0 0 0 3px rgba(232,122,16,0.08)"; }}
      onBlur={e => { e.target.style.borderColor = "rgba(255,255,255,0.08)"; e.target.style.boxShadow = "none"; }}
      {...props}
    />
  );
}

function DarkSelect({ className = "", ...props }) {
  return (
    <select
      className={`w-full px-4 py-2.5 text-sm text-white/75 outline-none transition-all duration-200 text-start ps-4 pe-10 ${className}`}
      style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "12px" }}
      onFocus={e => { e.target.style.borderColor = "rgba(232,122,16,0.5)"; }}
      onBlur={e => { e.target.style.borderColor = "rgba(255,255,255,0.08)"; }}
      {...props}
    />
  );
}

function StarRating({ value, onChange }) {
  const [hovered, setHovered] = useState(0);
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map(n => (
        <button key={n} type="button"
          onClick={() => onChange(n)}
          onMouseEnter={() => setHovered(n)}
          onMouseLeave={() => setHovered(0)}
          className="transition-transform duration-100 hover:scale-110">
          <Star className="w-5 h-5 transition-colors duration-150"
            fill={(hovered || value) >= n ? "#e87a10" : "transparent"}
            stroke={(hovered || value) >= n ? "#e87a10" : "rgba(255,255,255,0.2)"}
          />
        </button>
      ))}
    </div>
  );
}

export default function Testimonials() {
  const { t } = useTranslation();
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('approved');

  const load = async () => {
    setLoading(true);
    try {
      const data = await api.testimonials.getAllAdmin();
      setList(data);
    } catch (error) {
      toast.error('Failed to load testimonials');
    }
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.text) return toast.error(t('admin.fillRequired'));
    setSaving(true);
    try {
      if (editId) {
        await api.testimonials.update(editId, form);
        toast.success(t('admin.updateSuccess'));
      } else {
        await api.testimonials.create(form);
        toast.success(t('admin.addSuccess'));
      }
      setForm(empty);
      setEditId(null);
      load();
    } catch (error) {
      toast.error('Failed to save testimonial');
    }
    setSaving(false);
  };

  const edit = (testimonial) => {
    setEditId(testimonial.id);
    setForm({ name: testimonial.name, country: testimonial.country || "", text: testimonial.text, rating: testimonial.rating, published: testimonial.published !== false });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const del = async (id) => {
    if (!confirm(t('admin.confirmDeleteTestimonial'))) return;
    try {
      await api.testimonials.delete(id);
      toast.success(t('admin.deletedSuccess'));
      load();
    } catch (error) {
      toast.error('Failed to delete testimonial');
    }
  };

  const approve = async (id) => {
    try {
      console.log('Approving testimonial:', id);
      const result = await api.testimonials.approve(id);
      console.log('Approve result:', result);
      toast.success('Testimonial approved');
      load();
    } catch (error) {
      console.error('Approve error:', error);
      toast.error(error.message || 'Failed to approve testimonial');
    }
  };

  const reject = async (id) => {
    try {
      console.log('Rejecting testimonial:', id);
      const result = await api.testimonials.reject(id);
      console.log('Reject result:', result);
      toast.success('Testimonial rejected');
      load();
    } catch (error) {
      console.error('Reject error:', error);
      toast.error(error.message || 'Failed to reject testimonial');
    }
  };

  const approvedList = list.filter(item => item.status === 'approved' || (item.published && !item.status));
  const pendingList = list.filter(item => item.status === 'pending');
  const rejectedList = list.filter(item => item.status === 'rejected');

  const getCurrentList = () => {
    switch (activeTab) {
      case 'approved': return approvedList;
      case 'pending': return pendingList;
      case 'rejected': return rejectedList;
      default: return approvedList;
    }
  };

  const currentList = getCurrentList();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-white tracking-tight">{t('admin.testimonials')}</h1>
        <p className="text-sm text-white/35 mt-1 font-medium">Manage Client Reviews</p>
      </div>

      {/* Form */}
      <PanelCard>
        <PanelHeader>
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center"
              style={{ background: "rgba(232,122,16,0.15)", border: "1px solid rgba(232,122,16,0.2)" }}>
              <Star className="w-3.5 h-3.5 text-[#e87a10]" />
            </div>
            <div>
              <div className="text-sm font-bold text-white/85">{editId ? t('admin.editTestimonialTitle') : t('admin.addTestimonialTitle')}</div>
              <div className="text-[10px] text-white/30 font-medium mt-0.5">{editId ? "Edit Testimonial" : "New Testimonial"}</div>
            </div>
          </div>
        </PanelHeader>

        <form onSubmit={submit} className="p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-bold text-white/35 uppercase tracking-wider block mb-2">{t('admin.name')}</label>
              <DarkInput placeholder="John Doe" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
            </div>
            <div>
              <label className="text-[10px] font-bold text-white/35 uppercase tracking-wider block mb-2">{t('admin.country')}</label>
              <DarkInput placeholder="Spain" value={form.country} onChange={e => setForm({ ...form, country: e.target.value })} />
            </div>
          </div>

          <div>
            <label className="text-[10px] font-bold text-white/35 uppercase tracking-wider block mb-2">{t('admin.text')}</label>
            <textarea
              className="w-full px-4 py-3 text-sm text-white/75 outline-none transition-all duration-200 resize-none placeholder:text-white/25 text-start"
              style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "12px" }}
              onFocus={e => { e.target.style.borderColor = "rgba(232,122,16,0.5)"; e.target.style.boxShadow = "0 0 0 3px rgba(232,122,16,0.08)"; }}
              onBlur={e => { e.target.style.borderColor = "rgba(255,255,255,0.08)"; e.target.style.boxShadow = "none"; }}
              rows={3}
              value={form.text}
              onChange={e => setForm({ ...form, text: e.target.value })}
              placeholder="Write the review..."
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-bold text-white/35 uppercase tracking-wider block mb-2">{t('admin.rating')}</label>
              <StarRating value={form.rating} onChange={v => setForm({ ...form, rating: v })} />
            </div>
            <div>
              <label className="text-[10px] font-bold text-white/35 uppercase tracking-wider block mb-2">{t('admin.statusLabel')}</label>
              <DarkSelect value={form.published ? "true" : "false"} onChange={e => setForm({ ...form, published: e.target.value === "true" })}>
                <option value="true" style={{ background: "#01111d" }}>{t('admin.visible')}</option>
                <option value="false" style={{ background: "#01111d" }}>{t('admin.hidden')}</option>
              </DarkSelect>
            </div>
          </div>

          <div className="flex gap-2 pt-1">
            <button type="submit" disabled={saving}
              className="px-6 py-2.5 text-white text-xs font-bold rounded-xl transition-all duration-200 disabled:opacity-50 hover:scale-[1.02]"
              style={{ background: "linear-gradient(135deg, #e87a10, #f5a040)", boxShadow: "0 4px 15px rgba(232,122,16,0.25)" }}>
              {saving ? t('admin.loading') : editId ? t('admin.save') : t('admin.addTestimonial')}
            </button>
            {editId && (
              <button type="button" onClick={() => { setEditId(null); setForm(empty); }}
                className="px-5 py-2.5 text-xs font-semibold rounded-xl transition-all duration-200"
                style={{ border: "1px solid rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.45)", background: "rgba(255,255,255,0.04)" }}>
                {t('admin.cancel')}
              </button>
            )}
          </div>
        </form>
      </PanelCard>

      {/* List with Tabs */}
      <PanelCard>
        <PanelHeader>
          <div className="flex items-center justify-between flex-wrap gap-3">
            <span className="text-sm font-bold text-white/80">{t('admin.currentTestimonials')}</span>
            <div className="flex gap-2">
              <button
                onClick={() => setActiveTab('approved')}
                className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 ${
                  activeTab === 'approved'
                    ? 'bg-[#e87a10] text-white'
                    : 'bg-white/5 text-white/40 hover:bg-white/10'
                }`}>
                Approved ({approvedList.length})
              </button>
              <button
                onClick={() => setActiveTab('pending')}
                className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 relative ${
                  activeTab === 'pending'
                    ? 'bg-[#e87a10] text-white'
                    : 'bg-white/5 text-white/40 hover:bg-white/10'
                }`}>
                Pending ({pendingList.length})
                {pendingList.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                )}
              </button>
              <button
                onClick={() => setActiveTab('rejected')}
                className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 ${
                  activeTab === 'rejected'
                    ? 'bg-[#e87a10] text-white'
                    : 'bg-white/5 text-white/40 hover:bg-white/10'
                }`}>
                Rejected ({rejectedList.length})
              </button>
            </div>
          </div>
        </PanelHeader>

        {loading ? (
          <div className="p-5 space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="flex items-start gap-4">
                <div className="w-9 h-9 rounded-full animate-pulse" style={{ background: "rgba(255,255,255,0.06)" }} />
                <div className="flex-1 space-y-2">
                  <div className="h-3 w-32 rounded animate-pulse" style={{ background: "rgba(255,255,255,0.06)" }} />
                  <div className="h-2.5 w-20 rounded animate-pulse" style={{ background: "rgba(255,255,255,0.04)" }} />
                  <div className="h-2.5 w-56 rounded animate-pulse" style={{ background: "rgba(255,255,255,0.03)" }} />
                </div>
              </div>
            ))}
          </div>
        ) : currentList.length ? currentList.map((item, i) => (
          <div key={item.id}
            className="flex items-start gap-4 px-5 py-4 transition-all duration-150 hover:bg-white/[0.02] group"
            style={{ borderBottom: i < currentList.length - 1 ? "1px solid rgba(255,255,255,0.04)" : "none" }}>

            {item.photo ? (
              <img src={item.photo} alt={item.name} className="w-9 h-9 rounded-full object-cover flex-shrink-0" />
            ) : (
              <div className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-extrabold flex-shrink-0"
                style={{ background: "linear-gradient(135deg, #1a2a4a, #2c4a7c)" }}>
                {item.name?.slice(0, 2)}
              </div>
            )}

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <span className="text-sm font-bold text-white/85">{item.name}</span>
                {item.country && <span className="text-xs text-white/30 font-medium">— {item.country}</span>}
                {item.role && <span className="text-xs text-white/30 font-medium">• {item.role}</span>}
                {!item.published && (
                  <span className="text-[9px] px-2 py-0.5 rounded-full font-bold"
                    style={{ background: "rgba(255,255,255,0.06)", color: "rgba(255,255,255,0.35)" }}>
                    HIDDEN
                  </span>
                )}
                {item.status === 'pending' && (
                  <span className="text-[9px] px-2 py-0.5 rounded-full font-bold bg-yellow-500/20 text-yellow-300">
                    PENDING
                  </span>
                )}
              </div>
              <div className="flex gap-0.5 mb-1.5">
                {[1, 2, 3, 4, 5].map(n => (
                  <Star key={n} className="w-3.5 h-3.5"
                    fill={item.rating >= n ? "#e87a10" : "transparent"}
                    stroke={item.rating >= n ? "#e87a10" : "rgba(255,255,255,0.15)"}
                  />
                ))}
              </div>
              <p className="text-xs text-white/35 leading-relaxed line-clamp-2">{item.text}</p>
            </div>

            <div className="flex gap-1 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
              {item.status === 'pending' && (
                <>
                  <button onClick={() => approve(item.id)}
                    className="p-1.5 rounded-lg transition-all duration-200 text-white/30 hover:text-green-400"
                    onMouseEnter={e => { e.currentTarget.style.background = "rgba(34,197,94,0.1)"; }}
                    onMouseLeave={e => { e.currentTarget.style.background = "transparent"; }}
                    title="Approve">
                    <Check className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => reject(item.id)}
                    className="p-1.5 rounded-lg transition-all duration-200 text-white/30 hover:text-red-400"
                    onMouseEnter={e => { e.currentTarget.style.background = "rgba(239,68,68,0.1)"; }}
                    onMouseLeave={e => { e.currentTarget.style.background = "transparent"; }}
                    title="Reject">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </>
              )}
              <button onClick={() => edit(item)}
                className="p-1.5 rounded-lg transition-all duration-200 text-white/30 hover:text-white/80"
                onMouseEnter={e => { e.currentTarget.style.background = "rgba(255,255,255,0.06)"; }}
                onMouseLeave={e => { e.currentTarget.style.background = "transparent"; }}>
                <Pencil className="w-3.5 h-3.5" />
              </button>
              <button onClick={() => del(item.id)}
                className="p-1.5 rounded-lg transition-all duration-200 text-white/30 hover:text-red-400"
                onMouseEnter={e => { e.currentTarget.style.background = "rgba(239,68,68,0.08)"; }}
                onMouseLeave={e => { e.currentTarget.style.background = "transparent"; }}>
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )) : (
          <div className="flex flex-col items-center justify-center py-14 text-center">
            <Star className="w-8 h-8 text-white/15 mb-3" />
            <p className="text-sm text-white/30 font-semibold">
              {activeTab === 'pending' ? 'No pending testimonials' : 
               activeTab === 'rejected' ? 'No rejected testimonials' : 
               t('admin.noTestimonials')}
            </p>
          </div>
        )}
      </PanelCard>
    </div>
  );
}
