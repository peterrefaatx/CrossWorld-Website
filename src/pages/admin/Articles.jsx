import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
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
      track: "bg-[#E1E8F5]",
      active: "bg-white text-[#1A73E8] font-medium shadow-none",
      inactive: "text-[#5F6368] hover:text-[#202124]",
      badge: "bg-[#F0F4F9] text-[#3C4043]",
    },
    dark: {
      track: "bg-[#202124]",
      active: "bg-[#004A77] text-[#C2E7FF] font-medium shadow-none",
      inactive: "text-[#9AA0A6] hover:text-[#E8EAED]",
      badge: "bg-[#303134] text-[#BDC1C6]",
    },
  };
  const th = themeTabs[adminTheme] || themeTabs.zinc;

  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadStatus, setLoadStatus] = useState("loading"); // 'loading' | 'ready' | 'empty' | 'auth_error' | 'permission_error' | 'error'
  const [loadErrorMsg, setLoadErrorMsg] = useState("");
  const [usingPublicFallback, setUsingPublicFallback] = useState(false);
  const [view, setView] = useState("list");
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    title: "",
    content: "",
    image: "",
    published: true,
  });
  const [saving, setSaving] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const urlQuery = searchParams.get("q") || "";
  const [searchQuery, setSearchQuery] = useState(urlQuery);
  const [filterTab, setFilterTab] = useState("all"); // all | published | draft

  // Sync searchQuery when URL search parameter changes
  useEffect(() => {
    const q = searchParams.get("q") || "";
    if (q !== searchQuery) {
      setSearchQuery(q);
    }
  }, [searchParams]);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const sortArticles = (list) => {
    return [...list].sort((a, b) => {
      const dateA = new Date(a.created_at || a.createdAt || 0).getTime();
      const dateB = new Date(b.created_at || b.createdAt || 0).getTime();
      if (dateB !== dateA) return dateB - dateA;
      const idA = Number(a.custom_id || a.id) || 0;
      const idB = Number(b.custom_id || b.id) || 0;
      return idB - idA;
    });
  };

  const load = async () => {
    setLoading(true);
    setLoadStatus("loading");
    setLoadErrorMsg("");
    setUsingPublicFallback(false);
    try {
      const data = await api.articles.getAllAdmin();
      if (Array.isArray(data)) {
        setArticles(sortArticles(data));
        setLoadStatus(data.length > 0 ? "ready" : "empty");
      } else {
        setArticles([]);
        setLoadStatus("error");
        setLoadErrorMsg("Unexpected response format from admin articles endpoint.");
      }
    } catch (error) {
      const st = error?.status;
      if (st === 401) {
        setLoadStatus("auth_error");
        setLoadErrorMsg("Session expired — please sign in again.");
      } else if (st === 403) {
        setLoadStatus("permission_error");
        setLoadErrorMsg(error?.message || "Permission denied: Administrator or Editor access required.");
      } else {
        setLoadStatus("error");
        setLoadErrorMsg(error?.message || "Failed to load admin articles from server.");
      }
      setArticles([]);
      toast.error(error?.message || "Failed to load admin articles");
    }
    setLoading(false);
  };

  const loadOptionalPublicFallback = async () => {
    setLoading(true);
    try {
      const fallback = await api.articles.getPublished();
      setArticles(Array.isArray(fallback) ? sortArticles(fallback) : []);
      setUsingPublicFallback(true);
      setLoadStatus("ready");
    } catch {
      toast.error("Failed to load public published cache");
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
    const slugOrId = a.slug || a.slug_ar || a.custom_id || a.id || a._id;
    const url = `${window.location.origin}/ar/article/${slugOrId}/`;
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
        <div className={`flex items-center justify-between gap-3 pb-2 border-b flex-wrap ${
          isDark ? "border-[#282A2C]" : "border-[#F0F4F9]"
        }`}>
          <button
            onClick={() => setView("list")}
            className={`inline-flex items-center gap-1.5 text-xs font-medium transition-colors cursor-pointer ${
              isDark ? "text-[#9AA0A6] hover:text-[#E8EAED]" : "text-[#5F6368] hover:text-[#202124]"
            }`}
          >
            <ChevronLeft className="w-4 h-4 opacity-70" />
            <span>Back to Articles</span>
          </button>

          <div className="flex items-center gap-2">
            <AdminButton
              variant="outline"
              size="sm"
              disabled={saving}
              onClick={() => save(false)}
            >
              {t("admin.saveDraft", "Save as Draft")}
            </AdminButton>

            <AdminButton
              variant="accent"
              size="sm"
              disabled={saving}
              loading={saving}
              onClick={() => save(true)}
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
      {/* ── Page Header Actions ── */}
      <AdminPageHeader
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

      {/* ── API Error / Public Fallback Banner (Never hides failures as empty CMS) ── */}
      {(loadStatus === "error" || loadStatus === "auth_error" || loadStatus === "permission_error") && (
        <div className="rounded-lg bg-[#FCE8E6] dark:bg-[#3C1E1E] text-[#C5221F] dark:text-[#F28B82] px-4 py-3 text-xs flex flex-wrap items-center justify-between gap-3">
          <span>{loadErrorMsg}</span>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={load}
              className="font-semibold underline cursor-pointer"
            >
              Retry Admin Fetch
            </button>
            <button
              type="button"
              onClick={loadOptionalPublicFallback}
              className="font-medium underline opacity-90 cursor-pointer"
            >
              View Public Published Only
            </button>
          </div>
        </div>
      )}
      {usingPublicFallback && (
        <div className="rounded-lg bg-[#FEF7E0] dark:bg-[#3B3014] text-[#B06000] dark:text-[#FDD663] px-4 py-2.5 text-xs flex items-center justify-between gap-3">
          <span>Showing public published articles only (admin endpoint unavailable — unpublished drafts are hidden).</span>
          <button type="button" onClick={load} className="font-semibold underline shrink-0 cursor-pointer">
            Retry Admin
          </button>
        </div>
      )}

      {/* ── Filter & Search Toolbar ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {/* Filter Tabs - Theme Aware Segmented Control */}
        <div className={`flex items-center p-1 rounded-xl ${th.track} max-w-full overflow-x-auto no-scrollbar flex-nowrap shrink-0`}>
          {[
            { id: "all", label: "All Articles", count: articles.length },
            {
              id: "published",
              label: "Published",
              count: articles.filter((a) => a.published).length,
            },
            {
              id: "draft",
              label: "Drafts",
              count: articles.filter((a) => !a.published).length,
            },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilterTab(tab.id)}
              className={`px-3 py-1.5 text-xs rounded-lg transition-all cursor-pointer shrink-0 flex items-center gap-1.5 ${
                filterTab === tab.id ? th.active : th.inactive
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded font-mono font-medium ${th.badge}`}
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
            onChange={(e) => {
              const val = e.target.value;
              setSearchQuery(val);
              if (val.trim()) {
                setSearchParams({ q: val }, { replace: true });
              } else {
                setSearchParams({}, { replace: true });
              }
            }}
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
            <span className="text-[11px] px-2 py-0.2 rounded font-mono font-medium bg-[#F0F4F9] dark:bg-[#282A2C] text-zinc-700 dark:text-zinc-300">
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
        <div className="sm:hidden divide-y divide-[#F0F4F9] dark:divide-[#282A2C]">
          {loading ? (
            <div className="p-4 space-y-3">
              <div className="h-24 bg-[#F8FAFD] dark:bg-[#252729] rounded-lg animate-pulse" />
              <div className="h-24 bg-[#F8FAFD] dark:bg-[#252729] rounded-lg animate-pulse" />
              <div className="h-24 bg-[#F8FAFD] dark:bg-[#252729] rounded-lg animate-pulse" />
            </div>
          ) : filteredArticles.length > 0 ? (
            filteredArticles.map((a) => (
              <div
                key={a.id || a._id}
                className="p-3.5 space-y-2.5 transition-colors hover:bg-[#F8FAFD] dark:hover:bg-[#252729]"
              >
                {/* Top Row: Thumbnail + Title + Status + Date */}
                <div className="flex items-start gap-3">
                  {a.image ? (
                    <img
                      src={a.image}
                      alt=""
                      className={`w-14 h-14 rounded-lg object-cover shrink-0 ${
                        isDark ? "bg-zinc-900" : "bg-zinc-100"
                      }`}
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  ) : (
                    <div
                      className={`w-14 h-14 rounded-lg flex items-center justify-center shrink-0 ${
                        isDark
                          ? "bg-zinc-800/90 text-zinc-400"
                          : "bg-zinc-100 text-zinc-500"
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
                <tr className="border-b border-[#F0F4F9] dark:border-[#282A2C] text-[12px] font-medium text-[#5F6368] dark:text-[#9AA0A6] bg-[#F8FAFD] dark:bg-[#252729]">
                  <th className="py-2.5 px-5 font-medium">Article</th>
                  <th className="py-2.5 px-4 font-medium hidden md:table-cell">Date</th>
                  <th className="py-2.5 px-4 font-medium text-center">Status</th>
                  <th className="py-2.5 px-5 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F4F9] dark:divide-[#282A2C] text-xs">
                {filteredArticles.map((a) => (
                  <tr
                    key={a.id || a._id}
                    className="transition-colors group hover:bg-[#F8FAFD] dark:hover:bg-[#252729]"
                  >
                    {/* Article Thumbnail + Title */}
                    <td className="py-3 px-5">
                      <div className="flex items-center gap-3">
                        {a.image ? (
                          <img
                            src={a.image}
                            alt=""
                            className="w-12 h-9 rounded-lg object-cover border border-[#DADCE0] dark:border-[#3C4043] shrink-0 shadow-[0_1px_2px_rgba(0,0,0,0.04)] bg-zinc-100 dark:bg-zinc-900"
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