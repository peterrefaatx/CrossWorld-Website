import React, { useState, useEffect } from "react";
import { api } from "@/api/apiClient";
import {
  Plus,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  Newspaper,
  ChevronLeft,
  ImageIcon,
  Search,
  Copy,
} from "lucide-react";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import {
  AdminPageHeader,
  AdminCard,
  AdminCardHeader,
  AdminCardSubStrip,
  AdminCardContent,
  AdminBadge,
  AdminButton,
  AdminInput,
  AdminTextarea,
  AdminTableSkeleton,
  AdminEmptyState,
  AdminConfirmModal,
} from "@/components/admin";
import { useAdminTheme } from "@/lib/AdminThemeContext";

export default function Articles() {
  const { t } = useTranslation();
  const { adminTheme, isDark } = useAdminTheme();

  const themeTabs = {
    zinc: {
      track: "bg-zinc-100/90 border-zinc-200/80",
      active: "bg-white text-zinc-900 shadow-[0_1px_2px_rgba(24,24,27,0.06)] font-semibold",
      inactive: "text-zinc-600 hover:text-zinc-900",
      badge: "bg-zinc-100 text-zinc-700 border-zinc-200/60",
    },
    dark: {
      track: "bg-zinc-900 border-zinc-800",
      active: "bg-zinc-800 text-zinc-100 shadow-[0_1px_2px_rgba(0,0,0,0.5)] border border-zinc-700/60 font-semibold",
      inactive: "text-zinc-400 hover:text-zinc-200",
      badge: "bg-zinc-800 text-zinc-300 border-zinc-700/60",
    },
  };
  const th = themeTabs[adminTheme] || themeTabs.zinc;

  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState("list");
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    title: "",
    content: "",
    image: "",
    published: true,
  });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterTab, setFilterTab] = useState("all"); // all | published | draft
  const [confirmDelete, setConfirmDelete] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const data = await api.articles.getAllAdmin();
      if (Array.isArray(data) && data.length > 0) {
        setArticles(data);
      } else {
        const fallback = await api.articles.getPublished();
        setArticles(Array.isArray(fallback) ? fallback : []);
      }
    } catch (error) {
      try {
        const fallback = await api.articles.getPublished();
        setArticles(Array.isArray(fallback) ? fallback : []);
      } catch {
        toast.error("Failed to load articles");
      }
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

  // Keyboard Shortcuts for Articles (Esc to return to list, N for new article, R to reload)
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Escape returns to list if in form view
      if (e.key === "Escape") {
        if (view === "form") {
          e.preventDefault();
          setView("list");
          setEditing(null);
          return;
        }
        return;
      }

      const isInput =
        e.target &&
        (e.target.matches?.("input, textarea, select") ||
          e.target.isContentEditable ||
          e.target.getAttribute?.("role") === "textbox");

      if (isInput) return;
      if (e.ctrlKey || e.altKey || e.metaKey) return;

      // 'n' or 'N': Open new article
      if (e.key === "n" || e.key === "N") {
        if (view === "list") {
          e.preventDefault();
          openNew();
        }
        return;
      }

      // 'r' or 'R': Reload articles
      if (e.key === "r" || e.key === "R") {
        e.preventDefault();
        toast.info("Reloading articles...");
        load();
        return;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [view]);

  const openEdit = (a) => {
    setEditing(a);
    setForm({
      title: a.title || "",
      content: a.content || "",
      image: a.image || "",
      published: !!a.published,
    });
    setView("form");
  };

  const save = async (pub) => {
    if (!form.title.trim() || !form.content.trim()) {
      return toast.error(
        t("admin.fillRequiredTitleContent", "Please fill in the title and content")
      );
    }
    setSaving(true);
    try {
      const data = { ...form, published: pub };
      if (editing) {
        await api.articles.update(editing.id || editing._id, data);
        toast.success(t("admin.updateSuccess", "Article updated successfully"));
      } else {
        await api.articles.create(data);
        toast.success(
          pub
            ? t("admin.publishedSuccess", "Article published successfully")
            : t("admin.draftSavedSuccess", "Article saved as draft")
        );
      }
      setView("list");
      load();
    } catch (error) {
      toast.error("Failed to save article");
    }
    setSaving(false);
  };

  const handleCopyLink = (a) => {
    const slugOrId = a.slug || a.id || a._id;
    const url = `${window.location.origin}/article/${slugOrId}`;
    navigator.clipboard
      .writeText(url)
      .then(() => toast.success("Article link copied to clipboard!"))
      .catch(() => toast.error("Failed to copy article link to clipboard"));
  };

  const del = (id) => setConfirmDelete(id);

  const handleConfirmDelete = async () => {
    const id = confirmDelete;
    setConfirmDelete(null);
    try {
      await api.articles.delete(id);
      toast.success(t("admin.deletedSuccess", "Deleted successfully"));
      load();
    } catch (error) {
      toast.error("Failed to delete article");
    }
  };

  const toggle = async (a) => {
    const articleId = a.id || a._id;
    try {
      await api.articles.update(articleId, { ...a, published: !a.published });
      toast.success(
        a.published ? "Article moved to drafts" : "Article published"
      );
      load();
    } catch (error) {
      toast.error("Failed to update article status");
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
      setForm((prev) => ({ ...prev, image: url }));
      toast.success(t("admin.imageUploadSuccess", "Image uploaded successfully"));
    } catch (error) {
      toast.error(
        t("admin.imageUploadFailed", "Upload failed") +
          ": " +
          (error.message || "")
      );
    }
    setUploading(false);
  };

  const filteredArticles = articles.filter((a) => {
    if (filterTab === "published" && !a.published) return false;
    if (filterTab === "draft" && a.published) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = (a.title || "").toLowerCase().includes(q);
      const matchContent = (a.content || "").toLowerCase().includes(q);
      return matchTitle || matchContent;
    }
    return true;
  });

  /* ══════════════════════════════════════════
     FORM VIEW (Editor)
     ══════════════════════════════════════════ */
  if (view === "form") {
    return (
      <div className="space-y-6">
        {/* Navigation Toolbar */}
        <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b ${
          isDark ? "border-zinc-800" : "border-zinc-200"
        }`}>
          <button
            onClick={() => setView("list")}
            className={`inline-flex items-center gap-1.5 text-xs font-medium transition-colors self-start cursor-pointer ${
              isDark ? "text-zinc-400 hover:text-zinc-100" : "text-zinc-600 hover:text-zinc-900"
            }`}
          >
            <ChevronLeft className="w-4 h-4 opacity-70" />
            <span>Back to Articles</span>
          </button>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <AdminButton
              variant="outline"
              disabled={saving}
              onClick={() => save(false)}
              className="flex-1 sm:flex-none justify-center"
            >
              {t("admin.saveDraft", "Save as Draft")}
            </AdminButton>

            <AdminButton
              variant="accent"
              disabled={saving}
              loading={saving}
              onClick={() => save(true)}
              className="flex-1 sm:flex-none justify-center"
            >
              {editing ? "Save & Publish" : t("admin.publish", "Publish Article")}
            </AdminButton>
          </div>
        </div>

        {/* 2-Column Editor Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* Main Content Area (2 cols) */}
          <div className="lg:col-span-2 space-y-5">
            <AdminCard>
              <AdminCardHeader
                title={editing ? "Edit Article" : "New Article"}
                description="Draft the article title, summary, and body text"
              />
              <AdminCardContent className="space-y-4">
                <AdminInput
                  label={t("admin.articleTitle", "Article Title")}
                  placeholder="e.g. New Spanish Residency Regulations Announced for 2026"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                />

                <AdminTextarea
                  label={t("admin.articleContent", "Article Body Content")}
                  placeholder="Write the full content of the article here..."
                  required
                  rows={14}
                  value={form.content}
                  onChange={(e) => setForm({ ...form, content: e.target.value })}
                />
              </AdminCardContent>
            </AdminCard>
          </div>

          {/* Sidebar Settings (1 col) */}
          <div className="space-y-6">
            {/* Publishing Settings */}
            <AdminCard>
              <AdminCardHeader title="Publication Status" />
              <AdminCardContent className="space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className={isDark ? "text-zinc-400" : "text-zinc-600"}>Current Status</span>
                  <AdminBadge status={form.published ? "published" : "draft"} />
                </div>
                <p className={`text-[11px] ${isDark ? "text-zinc-500" : "text-zinc-400"}`}>
                  Articles published will be immediately visible on the public website news section.
                </p>
              </AdminCardContent>
            </AdminCard>

            {/* Featured Image */}
            <AdminCard>
              <AdminCardHeader title={t("admin.articleImage", "Cover Image")} />
              <AdminCardContent className="space-y-3">
                <label
                  htmlFor="image-upload"
                  className={`flex flex-col items-center justify-center gap-2 w-full py-6 rounded-md cursor-pointer transition-colors border border-dashed ${
                    isDark
                      ? "border-zinc-700 hover:border-zinc-600 bg-zinc-900/60 hover:bg-zinc-900"
                      : "border-zinc-300 hover:border-zinc-400 bg-zinc-50/50 hover:bg-zinc-50"
                  }`}
                >
                  {uploading ? (
                    <div className="flex flex-col items-center gap-2">
                      <div className={`w-5 h-5 rounded-full border-2 animate-spin ${
                        isDark ? "border-zinc-700 border-t-zinc-200" : "border-zinc-300 border-t-zinc-900"
                      }`} />
                      <span className={`text-xs font-medium ${isDark ? "text-zinc-400" : "text-zinc-500"}`}>
                        Uploading to CDN...
                      </span>
                    </div>
                  ) : (
                    <>
                      <ImageIcon className={`w-5 h-5 ${isDark ? "text-zinc-500" : "text-zinc-400"}`} />
                      <span className={`text-xs font-medium ${isDark ? "text-zinc-300" : "text-zinc-600"}`}>
                        Click to upload image
                      </span>
                      <span className={`text-[10px] ${isDark ? "text-zinc-500" : "text-zinc-400"}`}>
                        PNG, JPG or WebP up to 5MB
                      </span>
                    </>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                    id="image-upload"
                  />
                </label>

                <div className={`text-center text-[11px] ${isDark ? "text-zinc-500" : "text-zinc-400"}`}>
                  or enter direct image URL
                </div>

                <AdminInput
                  placeholder="https://images.unsplash.com/..."
                  value={form.image}
                  onChange={(e) => setForm({ ...form, image: e.target.value })}
                />

                {form.image && (
                  <div className={`relative rounded-md overflow-hidden border aspect-video ${
                    isDark ? "border-zinc-800 bg-zinc-900" : "border-zinc-200 bg-zinc-100"
                  }`}>
                    <img
                      src={form.image}
                      alt="Cover preview"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  </div>
                )}
              </AdminCardContent>
            </AdminCard>
          </div>
        </div>
      </div>
    );
  }

  /* ══════════════════════════════════════════
     LIST VIEW (Articles Table)
     ══════════════════════════════════════════ */
  return (
    <>
    <div className="space-y-6">
      {/* ── Page Header ── */}
      <AdminPageHeader
        title={t("admin.articles", "Articles")}
        description={t(
          "admin.addArticleDesc",
          "Manage published articles, immigration legal news, and drafts"
        )}
        actions={
          <AdminButton
            variant="accent"
            icon={Plus}
            onClick={openNew}
          >
            {t("admin.newArticle", "New Article")}
          </AdminButton>
        }
      />

      {/* ── Filter & Search Toolbar ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {/* Filter Tabs - Responsive Segmented Control (Zero horizontal scroll on mobile) */}
        <div className={`grid grid-cols-3 gap-1 p-1 rounded-xl border ${th.track} w-full sm:w-auto sm:flex sm:items-center`}>
          {[
            { id: "all", label: "All", fullLabel: "All Articles", count: articles.length },
            {
              id: "published",
              label: "Published",
              fullLabel: "Published",
              count: articles.filter((a) => a.published).length,
            },
            {
              id: "draft",
              label: "Drafts",
              fullLabel: "Drafts",
              count: articles.filter((a) => !a.published).length,
            },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilterTab(tab.id)}
              className={`px-2 sm:px-3 py-1.5 text-xs rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                filterTab === tab.id ? th.active : th.inactive
              }`}
            >
              <span className="sm:hidden">{tab.label}</span>
              <span className="hidden sm:inline">{tab.fullLabel}</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded font-mono font-medium border ${th.badge}`}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="w-full sm:w-64">
          <AdminInput
            icon={Search}
            data-shortcut="search"
            placeholder="Search articles... (/)"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* ── Articles Data Container ── */}
      <AdminCard>
        <AdminCardSubStrip>
          <div className="flex items-center gap-2">
            <span className="font-semibold text-zinc-900 dark:text-zinc-100">
              {filterTab === "all" ? "All Articles" : filterTab === "published" ? "Published Articles" : "Draft Articles"}
            </span>
            <span className="text-[11px] px-2 py-0.2 rounded font-mono font-medium border bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-200/60 dark:border-zinc-700/60">
              {filteredArticles.length} of {articles.length}
            </span>
          </div>
          <div className="text-[11px] text-zinc-400 dark:text-zinc-500 hidden sm:flex items-center gap-2">
            <span className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              CMS Publishing
            </span>
          </div>
        </AdminCardSubStrip>

        {/* ── Mobile Article Cards List (< sm screens - No horizontal scroll!) ── */}
        <div className="sm:hidden divide-y divide-zinc-200/80 dark:divide-zinc-800">
          {loading ? (
            <div className="p-4 space-y-3">
              <div className="h-24 bg-zinc-100 dark:bg-zinc-800 rounded-xl animate-pulse" />
              <div className="h-24 bg-zinc-100 dark:bg-zinc-800 rounded-xl animate-pulse" />
              <div className="h-24 bg-zinc-100 dark:bg-zinc-800 rounded-xl animate-pulse" />
            </div>
          ) : filteredArticles.length > 0 ? (
            filteredArticles.map((a) => (
              <div
                key={a.id || a._id}
                className="p-3.5 space-y-2.5 transition-colors hover:bg-zinc-50/50 dark:hover:bg-zinc-900/40"
              >
                {/* Top Row: Thumbnail + Title + Status + Date */}
                <div className="flex items-start gap-3">
                  {a.image ? (
                    <img
                      src={a.image}
                      alt=""
                      className={`w-14 h-14 rounded-xl object-cover border shrink-0 shadow-2xs ${
                        isDark ? "border-zinc-800 bg-zinc-900" : "border-zinc-200/80 bg-zinc-100"
                      }`}
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  ) : (
                    <div
                      className={`w-14 h-14 rounded-xl flex items-center justify-center border shrink-0 shadow-2xs ${
                        isDark
                          ? "bg-zinc-800/90 border-zinc-700/80 text-zinc-400"
                          : "bg-zinc-100 border-zinc-200/80 text-zinc-500"
                      }`}
                    >
                      <Newspaper className="w-5 h-5" />
                    </div>
                  )}

                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-1.5 flex-wrap">
                      <AdminBadge status={a.published ? "published" : "draft"} />
                      <span
                        className={`text-[10px] font-mono tabular-nums ${
                          isDark ? "text-zinc-500" : "text-zinc-400"
                        }`}
                      >
                        {new Date(a.created_at || a.createdAt || Date.now()).toLocaleDateString("en-GB", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    </div>

                    <h4
                      className={`text-xs font-semibold leading-snug line-clamp-2 ${
                        isDark ? "text-zinc-100" : "text-zinc-900"
                      }`}
                    >
                      {a.title}
                    </h4>
                  </div>
                </div>

                {/* Excerpt if present */}
                {a.content && (
                  <p
                    className={`text-[11px] line-clamp-2 leading-relaxed ${
                      isDark ? "text-zinc-400" : "text-zinc-500"
                    }`}
                  >
                    {a.content.replace(/<[^>]*>?/gm, "").slice(0, 130)}
                  </p>
                )}

                {/* Bottom Touch Actions Strip */}
                <div className="flex items-center justify-between gap-2 pt-1 border-t border-dashed border-zinc-200/60 dark:border-zinc-800/80">
                  <button
                    type="button"
                    onClick={() => toggle(a)}
                    className={`flex-1 py-1.5 px-2 rounded-lg text-[11px] font-medium border flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                      a.published
                        ? "bg-amber-50/60 dark:bg-amber-950/20 text-amber-700 dark:text-amber-400 border-amber-200/80 dark:border-amber-900/40 hover:bg-amber-100/60"
                        : "bg-emerald-50/60 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 border-emerald-200/80 dark:border-emerald-900/40 hover:bg-emerald-100/60"
                    }`}
                  >
                    {a.published ? <EyeOff className="w-3.5 h-3.5 shrink-0" /> : <Eye className="w-3.5 h-3.5 shrink-0" />}
                    <span>{a.published ? "Move to Draft" : "Publish"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => openEdit(a)}
                    className="flex-1 py-1.5 px-2 rounded-lg text-[11px] font-medium border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-700 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5 shrink-0" />
                    <span>Edit</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => del(a.id || a._id)}
                    className="py-1.5 px-2.5 rounded-lg text-[11px] font-medium border border-rose-200/80 dark:border-rose-900/40 bg-rose-50/40 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 hover:bg-rose-100/60 flex items-center justify-center gap-1 transition-colors cursor-pointer shrink-0"
                    title="Delete article"
                  >
                    <Trash2 className="w-3.5 h-3.5 shrink-0" />
                  </button>
                </div>
              </div>
            ))
          ) : (
            <AdminEmptyState
              icon={Newspaper}
              title="No Articles Found"
              description="No articles match your current filter. Create a new article or change your search terms."
              action={
                <AdminButton variant="accent" size="xs" onClick={openNew}>
                  Create First Article
                </AdminButton>
              }
            />
          )}
        </div>

        {/* ── Desktop Data Table (hidden on mobile, shown on sm+) ── */}
        <div className="hidden sm:block overflow-x-auto">
          {loading ? (
            <AdminTableSkeleton rows={5} columns={4} />
          ) : filteredArticles.length > 0 ? (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr
                  className={`border-b text-[11px] font-semibold uppercase tracking-wider ${
                    isDark
                      ? "border-zinc-800 bg-zinc-900/90 text-zinc-400"
                      : "border-zinc-100 bg-zinc-50/70 text-zinc-400"
                  }`}
                >
                  <th className="py-2.5 px-5">Article</th>
                  <th className="py-2.5 px-4 hidden md:table-cell">Date</th>
                  <th className="py-2.5 px-4 text-center">Status</th>
                  <th className="py-2.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className={`divide-y text-xs ${isDark ? "divide-zinc-800/80" : "divide-zinc-100"}`}>
                {filteredArticles.map((a) => (
                  <tr
                    key={a.id || a._id}
                    className={`transition-colors group ${
                      isDark ? "hover:bg-zinc-900/60" : "hover:bg-zinc-50/70"
                    }`}
                  >
                    {/* Article Thumbnail + Title */}
                    <td className="py-3 px-5">
                      <div className="flex items-center gap-3">
                        {a.image ? (
                          <img
                            src={a.image}
                            alt=""
                            className={`w-12 h-9 rounded-lg object-cover border shrink-0 shadow-[0_1px_2px_rgba(0,0,0,0.04)] ${
                              isDark ? "border-zinc-800 bg-zinc-900" : "border-zinc-200/80 bg-zinc-100"
                            }`}
                            onError={(e) => {
                              e.currentTarget.style.display = "none";
                            }}
                          />
                        ) : (
                          <div
                            className={`w-12 h-9 rounded-lg flex items-center justify-center border shrink-0 shadow-[0_1px_2px_rgba(0,0,0,0.04)] ${
                              isDark
                                ? "bg-zinc-800/90 border-zinc-700/80 text-zinc-400"
                                : "bg-zinc-100 border-zinc-200/80 text-zinc-500"
                            }`}
                          >
                            <Newspaper className="w-4 h-4" />
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <div
                            className={`font-semibold transition-colors truncate max-w-md ${
                              isDark ? "text-zinc-100" : "text-zinc-900"
                            }`}
                          >
                            {a.title}
                          </div>
                          {a.content && (
                            <div
                              className={`text-[11px] truncate max-w-sm mt-0.5 ${
                                isDark ? "text-zinc-400" : "text-zinc-500"
                              }`}
                            >
                              {a.content.slice(0, 100)}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Date */}
                    <td
                      className={`py-3 px-4 hidden md:table-cell tabular-nums font-mono ${
                        isDark ? "text-zinc-400" : "text-zinc-500"
                      }`}
                    >
                      {new Date(a.created_at || a.createdAt || Date.now()).toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>

                    {/* Status Badge */}
                    <td className="py-3 px-4 text-center">
                      <AdminBadge status={a.published ? "published" : "draft"} />
                    </td>

                    {/* Action Buttons */}
                    <td className="py-3 px-5 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => toggle(a)}
                          className={`p-1.5 rounded transition-colors cursor-pointer ${
                            isDark
                              ? "text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800"
                              : "text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100"
                          }`}
                          title={a.published ? "Unpublish to draft" : "Publish article"}
                        >
                          {a.published ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>

                        <button
                          onClick={() => openEdit(a)}
                          className={`p-1.5 rounded transition-colors cursor-pointer ${
                            isDark
                              ? "text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800"
                              : "text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100"
                          }`}
                          title="Edit article"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => handleCopyLink(a)}
                          className={`p-1.5 rounded transition-colors cursor-pointer ${
                            isDark
                              ? "text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800"
                              : "text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100"
                          }`}
                          title="Copy article link"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => del(a.id || a._id)}
                          className={`p-1.5 rounded transition-colors cursor-pointer ${
                            isDark
                              ? "text-zinc-400 hover:text-rose-400 hover:bg-rose-950/40"
                              : "text-zinc-400 hover:text-rose-600 hover:bg-rose-50"
                          }`}
                          title="Delete article"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <AdminEmptyState
              icon={Newspaper}
              title="No Articles Found"
              description="No articles match your current filter. Create a new article or change your search terms."
              action={
                <AdminButton variant="accent" size="xs" onClick={openNew}>
                  Create First Article
                </AdminButton>
              }
            />
          )}
        </div>
      </AdminCard>
    </div>

      <AdminConfirmModal
        open={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        onConfirm={handleConfirmDelete}
        title={t("admin.confirmDeleteArticle", "Delete this article?")}
        description={t(
          "admin.confirmDeleteArticleDesc",
          "This action cannot be undone. The article will be permanently removed."
        )}
        confirmLabel={t("admin.delete", "Delete")}
        cancelLabel={t("admin.cancel", "Cancel")}
        variant="danger"
      />
    </>
  );
}