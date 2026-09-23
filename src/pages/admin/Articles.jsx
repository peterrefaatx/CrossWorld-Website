import { useState, useEffect } from "react";
import { api } from "@/api/apiClient";
import { Plus, Pencil, Trash2, Eye, EyeOff, Newspaper, ChevronLeft, ImageIcon } from "lucide-react";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";

function PanelCard({ children, className = "" }) {
  return (
    <div className={`rounded-[7px] overflow-hidden bg-white border border-slate-100/90 shadow-sm ${className}`}>
      {children}
    </div>
  );
}

function PanelHeader({ children }) {
  return (
    <div className="px-4 sm:px-5 py-3.5 sm:py-4 flex items-center justify-between border-b border-slate-100">
      {children}
    </div>
  );
}

function FormInput({ className = "", ...props }) {
  return (
    <input
      className={`w-full px-3.5 py-2.5 text-xs text-[#032C48] bg-slate-50 border border-slate-200 rounded-[7px] outline-none transition-all duration-150 placeholder:text-[#032C48]/30 font-medium focus:bg-white focus:border-[#F15F22] focus:ring-1 focus:ring-[#F15F22]/20 ${className}`}
      {...props}
    />
  );
}

export default function Articles() {
  const { t } = useTranslation();
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState("list");
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ title: "", content: "", image: "", published: true });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const data = await api.articles.getAllAdmin();
      setArticles(Array.isArray(data) ? data : []);
    } catch (error) {
      toast.error("Failed to load articles");
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const openNew = () => {
    setEditing(null);
    setForm({ title: "", content: "", image: "", published: true });
    setView("form");
  };

  const openEdit = (a) => {
    setEditing(a);
    setForm({ title: a.title, content: a.content || "", image: a.image || "", published: !!a.published });
    setView("form");
  };

  const save = async (pub) => {
    if (!form.title || !form.content) return toast.error(t("admin.fillRequiredTitleContent", "Please fill in the title and content"));
    setSaving(true);
    try {
      const data = { ...form, published: pub };
      if (editing) {
        await api.articles.update(editing.id, data);
      } else {
        await api.articles.create(data);
      }
      toast.success(pub ? t("admin.publishedSuccess", "Published successfully") : t("admin.draftSavedSuccess", "Saved as draft"));
      setView("list");
      load();
    } catch (error) {
      toast.error("Failed to save article");
    }
    setSaving(false);
  };

  const del = async (id) => {
    if (!confirm(t("admin.confirmDeleteArticle", "Are you sure you want to delete this article?"))) return;
    try {
      await api.articles.delete(id);
      toast.success(t("admin.deletedSuccess", "Deleted successfully"));
      load();
    } catch (error) {
      toast.error("Failed to delete article");
    }
  };

  const toggle = async (a) => {
    try {
      await api.articles.update(a.id, { ...a, published: !a.published });
      load();
    } catch (error) {
      toast.error("Failed to update article");
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error(t("admin.chooseImage", "Please select an image"));
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error(t("admin.imageSizeLimit", "Image size limit 5MB"));
      return;
    }
    setUploading(true);
    try {
      const url = await api.upload.image(file);
      setForm({ ...form, image: url });
      toast.success(t("admin.imageUploadSuccess", "Image uploaded"));
    } catch (error) {
      toast.error(t("admin.imageUploadFailed", "Upload failed") + ": " + (error.message || ""));
    }
    setUploading(false);
  };

  /* ── FORM VIEW ── */
  if (view === "form") {
    return (
      <div className="space-y-5">
        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <button
            onClick={() => setView("list")}
            className="flex items-center gap-1.5 text-xs text-[#032C48]/60 hover:text-[#032C48] transition-colors font-semibold self-start"
          >
            <ChevronLeft className="w-4 h-4" />
            {t("admin.articles", "Articles")}
          </button>
          <div className="flex items-center justify-between sm:justify-end gap-2 w-full sm:w-auto">
            <button
              disabled={saving}
              onClick={() => save(false)}
              className="flex-1 sm:flex-none px-4 py-2 text-xs font-semibold rounded-[7px] border border-slate-200 bg-white text-[#032C48]/70 hover:bg-slate-50 transition-all duration-150"
            >
              {t("admin.saveDraft", "Save Draft")}
            </button>
            <button
              disabled={saving}
              onClick={() => save(true)}
              className="flex-1 sm:flex-none px-5 py-2 text-xs font-bold rounded-[7px] bg-[#F15F22] hover:bg-[#d94f18] text-white shadow-sm transition-all duration-150 disabled:opacity-50"
            >
              {saving ? "..." : t("admin.publish", "Publish")}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-5">
          {/* Editor */}
          <PanelCard>
            <input
              className="w-full px-4 sm:px-6 py-4 sm:py-5 text-xl sm:text-2xl font-bold text-[#032C48] outline-none placeholder:text-[#032C48]/25 bg-transparent border-b border-slate-100"
              placeholder={t("admin.articleTitlePlaceholder", "Article Title")}
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
            <textarea
              className="w-full px-4 sm:px-6 py-4 sm:py-5 text-xs sm:text-sm text-[#032C48]/80 outline-none resize-none placeholder:text-[#032C48]/25 leading-7 sm:leading-8 min-h-[380px] sm:min-h-[480px] bg-transparent"
              placeholder={t("admin.articleContentPlaceholder", "Write article content...")}
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
            />
          </PanelCard>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* Publishing Status Card */}
            <PanelCard>
              <PanelHeader>
                <span className="text-[10px] font-bold uppercase text-[#032C48]/40 tracking-wider">
                  {t("admin.publishArticle", "Status")}
                </span>
              </PanelHeader>
              <div className="p-4">
                <label className="flex items-center gap-3 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={form.published}
                    onChange={(e) => setForm({ ...form, published: e.target.checked })}
                    className="w-4 h-4 rounded text-[#F15F22] focus:ring-[#F15F22]"
                  />
                  <span className="text-xs font-semibold text-[#032C48]">
                    {form.published ? t("admin.published", "Published") : t("admin.draft", "Draft")}
                  </span>
                </label>
              </div>
            </PanelCard>

            {/* Featured Image */}
            <PanelCard>
              <PanelHeader>
                <span className="text-[10px] font-bold uppercase text-[#032C48]/40 tracking-wider">
                  {t("admin.articleImage", "Cover Image")}
                </span>
              </PanelHeader>
              <div className="p-4 space-y-3">
                <label
                  htmlFor="image-upload"
                  className="flex flex-col items-center justify-center gap-2 w-full py-5 rounded-[7px] cursor-pointer transition-all border-2 border-dashed border-slate-200 hover:border-[#F15F22]/40 hover:bg-[#FFF2EB]/20"
                >
                  {uploading ? (
                    <>
                      <div className="w-5 h-5 rounded-full border-2 border-[#032C48]/20 border-t-[#F15F22] animate-spin" />
                      <span className="text-xs text-[#032C48]/50">{t("admin.uploading", "Uploading...")}</span>
                    </>
                  ) : (
                    <>
                      <ImageIcon className="w-6 h-6 text-[#032C48]/30" />
                      <span className="text-xs text-[#032C48]/50 font-medium">
                        {t("admin.uploadImage", "Upload Image")}
                      </span>
                    </>
                  )}
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" id="image-upload" />
                </label>
                <div className="text-center text-[10px] text-[#032C48]/30 font-medium">{t("admin.or", "or image URL")}</div>
                <FormInput
                  placeholder={t("admin.imageUrlPlaceholder", "Image URL")}
                  dir="ltr"
                  value={form.image}
                  onChange={(e) => setForm({ ...form, image: e.target.value })}
                />
                {form.image && (
                  <img
                    src={form.image}
                    className="w-full aspect-video object-cover rounded-[7px] border border-slate-100"
                    alt=""
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#032C48] tracking-tight">{t("admin.articles", "Articles")}</h1>
          <p className="text-xs text-[#032C48]/40 mt-1 font-medium">{t("admin.addArticleDesc", "Manage published articles and drafts")}</p>
        </div>
        <button
          onClick={openNew}
          className="flex items-center gap-1.5 px-3.5 py-2 bg-[#F15F22] hover:bg-[#d94f18] text-white text-xs font-bold rounded-[7px] shadow-sm transition-all duration-150 self-start sm:self-auto"
        >
          <Plus className="w-3.5 h-3.5" />
          {t("admin.newArticle", "New Article")}
        </button>
      </div>

      <PanelCard>
        {loading ? (
          <div className="p-4 sm:p-5 space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-3 sm:gap-4">
                <div className="w-12 h-9 rounded-[7px] animate-pulse bg-slate-100 flex-shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 w-40 sm:w-48 rounded animate-pulse bg-slate-100" />
                  <div className="h-2.5 w-24 sm:w-28 rounded animate-pulse bg-slate-100" />
                </div>
              </div>
            ))}
          </div>
        ) : articles.length ? (
          <div>
            {articles.map((a, i) => (
              <div
                key={a.id}
                className="flex items-center gap-3 sm:gap-4 px-4 sm:px-5 py-3 sm:py-3.5 transition-colors hover:bg-slate-50/60"
                style={{ borderBottom: i < articles.length - 1 ? "1px solid #f1f5f9" : "none" }}
              >
                {a.image ? (
                  <img
                    src={a.image}
                    className="w-12 h-9 sm:w-14 sm:h-10 rounded-[7px] object-cover flex-shrink-0 border border-slate-100"
                    alt=""
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                ) : (
                  <div className="w-12 h-9 sm:w-14 sm:h-10 rounded-[7px] flex items-center justify-center flex-shrink-0 bg-slate-50 border border-slate-100">
                    <Newspaper className="w-4 h-4 text-[#032C48]/30" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="text-xs sm:text-sm font-semibold text-[#032C48] truncate">{a.title}</div>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-[10px] text-[#032C48]/40">
                      {new Date(a.created_at || a.createdAt).toLocaleDateString("en-US")}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.2 rounded-full ${
                        a.published ? "text-emerald-700 bg-emerald-50" : "text-amber-700 bg-amber-50"
                      }`}
                    >
                      {a.published ? "✓ " + t("admin.published", "Published") : "Draft"}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1 flex-shrink-0">
                  <button
                    onClick={() => toggle(a)}
                    className="p-1.5 rounded-[7px] text-[#032C48]/40 hover:text-[#032C48] hover:bg-slate-100 transition-colors"
                    title={a.published ? t("admin.hide", "Hide") : t("admin.publish", "Publish")}
                  >
                    {a.published ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    onClick={() => openEdit(a)}
                    className="p-1.5 rounded-[7px] text-[#032C48]/40 hover:text-[#032C48] hover:bg-slate-100 transition-colors"
                    title={t("admin.edit", "Edit")}
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => del(a.id)}
                    className="p-1.5 rounded-[7px] text-[#032C48]/40 hover:text-red-500 hover:bg-red-50 transition-colors"
                    title={t("admin.delete", "Delete")}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <Newspaper className="w-8 h-8 text-[#032C48]/20 mb-3" />
            <p className="text-xs text-[#032C48]/40 font-semibold mb-3">{t("admin.noArticles", "No articles found")}</p>
            <button onClick={openNew} className="text-xs font-bold text-[#F15F22] hover:underline">
              {t("admin.addFirstArticle", "+ Create your first article")}
            </button>
          </div>
        )}
      </PanelCard>
    </div>
  );
}