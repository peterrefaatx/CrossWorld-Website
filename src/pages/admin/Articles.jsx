import { useState, useEffect } from "react";
import { api } from "@/api/apiClient";
import { Plus, Pencil, Trash2, Eye, EyeOff, Newspaper, ChevronLeft, ImageIcon, X, PlusCircle } from "lucide-react";
import { toast } from "sonner";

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
    <div className="px-5 py-4 flex items-center justify-between"
      style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
      {children}
    </div>
  );
}

function DarkInput({ className = "", ...props }) {
  return (
    <input
      className={`w-full px-4 py-2.5 text-sm text-white/85 outline-none transition-all duration-200 placeholder:text-white/25 ${className}`}
      style={{
        background: "rgba(255,255,255,0.04)",
        border: "1px solid rgba(255,255,255,0.08)",
        borderRadius: "12px",
      }}
      onFocus={e => {
        e.target.style.borderColor = "rgba(232,122,16,0.5)";
        e.target.style.background = "rgba(255,255,255,0.05)";
        e.target.style.boxShadow = "0 0 0 3px rgba(232,122,16,0.08)";
      }}
      onBlur={e => {
        e.target.style.borderColor = "rgba(255,255,255,0.08)";
        e.target.style.background = "rgba(255,255,255,0.04)";
        e.target.style.boxShadow = "none";
      }}
      {...props}
    />
  );
}

function DarkTextarea({ className = "", ...props }) {
  return (
    <textarea
      className={`w-full px-4 py-3 text-sm text-white/85 outline-none transition-all duration-200 placeholder:text-white/25 resize-none ${className}`}
      style={{
        background: "rgba(255,255,255,0.04)",
        border: "1px solid rgba(255,255,255,0.08)",
        borderRadius: "12px",
      }}
      onFocus={e => {
        e.target.style.borderColor = "rgba(232,122,16,0.5)";
        e.target.style.boxShadow = "0 0 0 3px rgba(232,122,16,0.08)";
      }}
      onBlur={e => {
        e.target.style.borderColor = "rgba(255,255,255,0.08)";
        e.target.style.boxShadow = "none";
      }}
      {...props}
    />
  );
}

export default function Articles() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState("list");
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ title: "", content: "", image: "", published: true, steps: [], steps_title: "" });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadingSteps, setUploadingSteps] = useState({});

  const load = async () => {
    setLoading(true);
    try {
      const data = await api.articles.getAllAdmin();
      setArticles(data);
    } catch (error) {
      toast.error('Failed to load articles');
    }
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const openNew = () => {
    setEditing(null);
    setForm({ title: "", content: "", image: "", published: true, steps: [], steps_title: "" });
    setView("form");
  };

  const openEdit = (a) => {
    setEditing(a);
    setForm({ title: a.title, content: a.content || "", image: a.image || "", published: !!a.published, steps: a.steps || [], steps_title: a.steps_title || "" });
    setView("form");
  };

  const save = async (pub) => {
    if (!form.title || !form.content) return toast.error("يرجى ملء العنوان والمحتوى");
    setSaving(true);
    try {
      const data = { ...form, published: pub };
      if (editing) {
        await api.articles.update(editing.id, data);
      } else {
        await api.articles.create(data);
      }
      toast.success(pub ? "✓ تم النشر" : "تم الحفظ كمسودة");
      setView("list");
      load();
    } catch (error) {
      toast.error('Failed to save article');
    }
    setSaving(false);
  };

  const del = async (id) => {
    if (!confirm("حذف هذا المقال نهائياً؟")) return;
    try {
      await api.articles.delete(id);
      toast.success("تم الحذف");
      load();
    } catch (error) {
      toast.error('Failed to delete article');
    }
  };

  const toggle = async (a) => {
    try {
      await api.articles.update(a.id, { ...a, published: !a.published });
      load();
    } catch (error) {
      toast.error('Failed to update article');
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { toast.error('يرجى اختيار صورة'); return; }
    if (file.size > 5 * 1024 * 1024) { toast.error('حجم الصورة كبير جداً (الحد الأقصى 5MB)'); return; }
    setUploading(true);
    try {
      const url = await api.upload.image(file);
      setForm({ ...form, image: url });
      toast.success('تم رفع الصورة بنجاح');
    } catch (error) {
      toast.error('فشل رفع الصورة: ' + (error.message || 'خطأ غير معروف'));
    }
    setUploading(false);
  };

  const handleStepImageUpload = async (e, index) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { toast.error('يرجى اختيار صورة'); return; }
    if (file.size > 5 * 1024 * 1024) { toast.error('حجم الصورة كبير جداً (الحد الأقصى 5MB)'); return; }
    
    setUploadingSteps(prev => ({ ...prev, [index]: true }));
    try {
      const url = await api.upload.image(file);
      const newSteps = [...form.steps];
      newSteps[index].image = url;
      setForm({ ...form, steps: newSteps });
      toast.success('تم رفع الصورة بنجاح');
    } catch (error) {
      toast.error('فشل رفع الصورة: ' + (error.message || 'خطأ غير معروف'));
    }
    setUploadingSteps(prev => ({ ...prev, [index]: false }));
  };

  /* ── FORM VIEW ── */
  if (view === "form") {
    return (
      <div className="space-y-5">
        {/* Toolbar */}
        <div className="flex items-center justify-between">
          <button onClick={() => setView("list")}
            className="flex items-center gap-1.5 text-sm text-white/40 hover:text-white/80 transition-colors font-medium">
            <ChevronLeft className="w-4 h-4 rotate-180" />
            المقالات
          </button>
          <h2 className="text-sm font-bold text-white/80">{editing ? "تعديل المقال" : "مقال جديد"}</h2>
          <div className="flex gap-2">
            <button disabled={saving} onClick={() => save(false)}
              className="px-4 py-2 text-xs font-semibold rounded-xl transition-all duration-200"
              style={{ border: "1px solid rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.6)", background: "rgba(255,255,255,0.04)" }}>
              حفظ مسودة
            </button>
            <button disabled={saving} onClick={() => save(true)}
              className="px-5 py-2 text-xs font-bold rounded-xl text-white transition-all duration-200 disabled:opacity-50"
              style={{ background: "linear-gradient(135deg, #e87a10, #f5a040)", boxShadow: "0 4px 15px rgba(232,122,16,0.25)" }}>
              {saving ? "..." : "نشر ✓"}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_260px] gap-5">
          {/* Editor */}
          <PanelCard>
            <input
              className="w-full px-6 py-5 text-2xl font-bold text-white/90 outline-none placeholder:text-white/20 bg-transparent"
              style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}
              placeholder="عنوان المقال..."
              value={form.title}
              onChange={e => setForm({ ...form, title: e.target.value })}
            />
            <textarea
              className="w-full px-6 py-5 text-sm text-white/75 outline-none resize-none placeholder:text-white/25 leading-8 min-h-[480px] bg-transparent"
              placeholder="اكتب محتوى المقال الكامل هنا..."
              value={form.content}
              onChange={e => setForm({ ...form, content: e.target.value })}
            />
          </PanelCard>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* Publishing */}
            <PanelCard>
              <PanelHeader>
                <span className="text-[10px] font-bold uppercase text-white/30 tracking-widest">نشر المقال</span>
              </PanelHeader>
              <div className="p-4">
                <label className="flex items-center gap-3 cursor-pointer group">
                  <div
                    className="relative w-10 h-5.5 rounded-full transition-all duration-300 cursor-pointer"
                    style={{
                      background: form.published ? "linear-gradient(135deg, #e87a10, #f5a040)" : "rgba(255,255,255,0.08)",
                      boxShadow: form.published ? "0 2px 10px rgba(232,122,16,0.3)" : "none",
                      height: "22px", minWidth: "40px"
                    }}
                    onClick={() => setForm({ ...form, published: !form.published })}>
                    <div
                      className="absolute top-0.5 w-4 h-4 rounded-full transition-all duration-300 shadow-sm"
                      style={{
                        background: "white",
                        left: form.published ? "calc(100% - 18px)" : "2px",
                      }} />
                  </div>
                  <span className="text-xs font-semibold text-white/60 group-hover:text-white/80 transition-colors">
                    {form.published ? "منشور" : "مسودة"}
                  </span>
                </label>
              </div>
            </PanelCard>

            {/* Image */}
            <PanelCard>
              <PanelHeader>
                <span className="text-[10px] font-bold uppercase text-white/30 tracking-widest">صورة المقال</span>
              </PanelHeader>
              <div className="p-4 space-y-3">
                <label htmlFor="image-upload"
                  className="flex flex-col items-center justify-center gap-2 w-full py-5 rounded-xl cursor-pointer transition-all duration-200 group"
                  style={{ border: "2px dashed rgba(255,255,255,0.1)" }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = "rgba(232,122,16,0.4)"; e.currentTarget.style.background = "rgba(232,122,16,0.04)"; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)"; e.currentTarget.style.background = "transparent"; }}>
                  {uploading ? (
                    <>
                      <div className="w-5 h-5 rounded-full border-2 border-white/20 border-t-[#e87a10] animate-spin" />
                      <span className="text-xs text-white/40">جاري الرفع...</span>
                    </>
                  ) : (
                    <>
                      <ImageIcon className="w-6 h-6 text-white/20 group-hover:text-[#e87a10]/60 transition-colors" />
                      <span className="text-xs text-white/30 group-hover:text-white/50 transition-colors font-medium">رفع صورة</span>
                    </>
                  )}
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" id="image-upload" />
                </label>

                <div className="text-center text-[10px] text-white/20 font-medium">أو</div>

                <DarkInput
                  placeholder="رابط الصورة..."
                  dir="ltr"
                  value={form.image}
                  onChange={e => setForm({ ...form, image: e.target.value })}
                />

                {form.image && (
                  <img src={form.image} className="w-full aspect-video object-cover rounded-xl"
                    style={{ border: "1px solid rgba(255,255,255,0.08)" }}
                    alt="" onError={e => { e.currentTarget.style.display = 'none'; }} />
                )}
              </div>
            </PanelCard>

            {/* Steps */}
            <PanelCard>
              <PanelHeader>
                <span className="text-[10px] font-bold uppercase text-white/30 tracking-widest">الخطوات (اختياري)</span>
              </PanelHeader>
              <div className="p-4 space-y-3">
                <div>
                  <label className="text-[10px] font-bold text-white/35 block mb-1.5">عنوان دليل الخطوات (اختياري)</label>
                  <DarkInput
                    placeholder="مثال: دليل الخطوات المصور للحصول على الرقم:"
                    value={form.steps_title || ""}
                    onChange={e => setForm({ ...form, steps_title: e.target.value })}
                  />
                </div>

                <div className="w-full h-px bg-white/5 my-2" />
                <button
                  onClick={() => setForm({ ...form, steps: [...form.steps, { step: form.steps.length + 1, title: "", description: "", image: "" }] })}
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl transition-all duration-200 text-xs font-semibold"
                  style={{ border: "1px dashed rgba(255,255,255,0.15)", color: "rgba(255,255,255,0.5)" }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = "rgba(232,122,16,0.4)"; e.currentTarget.style.color = "rgba(255,255,255,0.8)"; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.15)"; e.currentTarget.style.color = "rgba(255,255,255,0.5)"; }}>
                  <PlusCircle className="w-4 h-4" />
                  إضافة خطوة
                </button>

                {form.steps.length > 0 && (
                  <div className="space-y-3 mt-4">
                    {form.steps.map((step, index) => (
                      <div key={index} className="p-3 rounded-xl space-y-2" style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.05)" }}>
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-white/40">الخطوة {step.step}</span>
                          <button
                            onClick={() => {
                              const updatedSteps = form.steps
                                .filter((_, i) => i !== index)
                                .map((s, idx) => ({ ...s, step: idx + 1 }));
                              setForm({ ...form, steps: updatedSteps });
                            }}
                            className="p-1 rounded-lg text-white/20 hover:text-red-400 transition-colors">
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <DarkInput
                          placeholder="عنوان الخطوة..."
                          value={step.title}
                          onChange={e => {
                            const newSteps = [...form.steps];
                            newSteps[index].title = e.target.value;
                            setForm({ ...form, steps: newSteps });
                          }}
                        />
                        <DarkTextarea
                          placeholder="وصف الخطوة..."
                          rows={2}
                          value={step.description}
                          onChange={e => {
                            const newSteps = [...form.steps];
                            newSteps[index].description = e.target.value;
                            setForm({ ...form, steps: newSteps });
                          }}
                        />
                        <div className="space-y-2">
                          <label htmlFor={`step-image-upload-${index}`}
                            className="flex flex-col items-center justify-center gap-1.5 w-full py-3 rounded-xl cursor-pointer transition-all duration-200 group"
                            style={{ border: "2px dashed rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.01)" }}
                            onMouseEnter={e => { e.currentTarget.style.borderColor = "rgba(232,122,16,0.4)"; e.currentTarget.style.background = "rgba(232,122,16,0.04)"; }}
                            onMouseLeave={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)"; e.currentTarget.style.background = "rgba(255,255,255,0.01)"; }}>
                            {uploadingSteps[index] ? (
                              <>
                                <div className="w-4 h-4 rounded-full border-2 border-white/20 border-t-[#e87a10] animate-spin" />
                                <span className="text-[10px] text-white/40">جاري الرفع...</span>
                              </>
                            ) : (
                              <>
                                <ImageIcon className="w-4 h-4 text-white/20 group-hover:text-[#e87a10]/60 transition-colors" />
                                <span className="text-[10px] text-white/30 group-hover:text-white/50 transition-colors font-medium">رفع صورة للخطوة</span>
                              </>
                            )}
                            <input type="file" accept="image/*" onChange={e => handleStepImageUpload(e, index)} className="hidden" id={`step-image-upload-${index}`} />
                          </label>

                          <div className="text-center text-[9px] text-white/15 font-medium">أو</div>

                          <DarkInput
                            placeholder="رابط صورة الخطوة (اختياري)..."
                            dir="ltr"
                            value={step.image}
                            onChange={e => {
                              const newSteps = [...form.steps];
                              newSteps[index].image = e.target.value;
                              setForm({ ...form, steps: newSteps });
                            }}
                          />
                        </div>

                        {step.image && (
                          <img src={step.image} className="w-full aspect-video object-cover rounded-lg mt-2"
                            style={{ border: "1px solid rgba(255,255,255,0.08)" }}
                            alt="" onError={e => { e.currentTarget.style.display = 'none'; }} />
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </PanelCard>
          </div>
        </div>
      </div>
    );
  }

  /* ── LIST VIEW ── */
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">المقالات</h1>
          <p className="text-sm text-white/35 mt-1 font-medium">إدارة الأخبار والمستجدات</p>
        </div>
        <button onClick={openNew}
          className="flex items-center gap-2 px-5 py-2.5 text-white text-xs font-bold rounded-xl transition-all duration-200 hover:scale-[1.02]"
          style={{ background: "linear-gradient(135deg, #e87a10, #f5a040)", boxShadow: "0 4px 15px rgba(232,122,16,0.25)" }}>
          <Plus className="w-3.5 h-3.5" />
          مقال جديد
        </button>
      </div>

      <PanelCard>
        {loading ? (
          <div className="p-5 space-y-3">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="flex items-center gap-4">
                <div className="w-14 h-10 rounded-lg animate-pulse" style={{ background: "rgba(255,255,255,0.06)" }} />
                <div className="flex-1 space-y-2">
                  <div className="h-3 w-48 rounded animate-pulse" style={{ background: "rgba(255,255,255,0.06)" }} />
                  <div className="h-2.5 w-28 rounded animate-pulse" style={{ background: "rgba(255,255,255,0.04)" }} />
                </div>
              </div>
            ))}
          </div>
        ) : articles.length ? (
          <div>
            {articles.map((a, i) => (
              <div key={a.id}
                className="flex items-center gap-4 px-5 py-4 transition-all duration-150 hover:bg-white/[0.02] group"
                style={{ borderBottom: i < articles.length - 1 ? "1px solid rgba(255,255,255,0.04)" : "none" }}>

                {a.image ? (
                  <img src={a.image} className="w-14 h-10 rounded-lg object-cover flex-shrink-0"
                    style={{ border: "1px solid rgba(255,255,255,0.08)" }}
                    alt="" onError={e => { e.currentTarget.style.display = 'none'; }} />
                ) : (
                  <div className="w-14 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                    style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.07)" }}>
                    <Newspaper className="w-4 h-4 text-white/20" />
                  </div>
                )}

                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold text-white/80 truncate group-hover:text-white transition-colors">{a.title}</div>
                  <div className="flex items-center gap-2.5 mt-0.5">
                    <span className="text-[10px] text-white/25 font-medium">
                      {new Date(a.created_at).toLocaleDateString('ar', {
                        year: 'numeric',
                        month: 'numeric',
                        day: 'numeric',
                      })} - {new Date(a.created_at).toLocaleTimeString('ar', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                    <span className={`text-[10px] font-bold ${a.published ? "text-emerald-400" : "text-white/30"}`}>
                      {a.published ? "✓ منشور" : "📝 مسودة"}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                  <button onClick={() => toggle(a)}
                    className="p-2 rounded-lg transition-all duration-200 text-white/30 hover:text-white/80"
                    style={{ background: "transparent" }}
                    onMouseEnter={e => { e.currentTarget.style.background = "rgba(255,255,255,0.06)"; }}
                    onMouseLeave={e => { e.currentTarget.style.background = "transparent"; }}
                    title={a.published ? "إخفاء" : "نشر"}>
                    {a.published ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                  <button onClick={() => openEdit(a)}
                    className="p-2 rounded-lg transition-all duration-200 text-white/30 hover:text-white/80"
                    onMouseEnter={e => { e.currentTarget.style.background = "rgba(255,255,255,0.06)"; }}
                    onMouseLeave={e => { e.currentTarget.style.background = "transparent"; }}>
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => del(a.id)}
                    className="p-2 rounded-lg transition-all duration-200 text-white/30 hover:text-red-400"
                    onMouseEnter={e => { e.currentTarget.style.background = "rgba(239,68,68,0.08)"; }}
                    onMouseLeave={e => { e.currentTarget.style.background = "transparent"; }}>
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4"
              style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}>
              <Newspaper className="w-7 h-7 text-white/20" />
            </div>
            <p className="text-sm text-white/30 font-semibold mb-3">لا توجد مقالات بعد</p>
            <button onClick={openNew}
              className="text-xs font-bold transition-colors"
              style={{ color: "#e87a10" }}>
              أضف أول مقال ←
            </button>
          </div>
        )}
      </PanelCard>
    </div>
  );
}