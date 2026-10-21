import React, { useState, useEffect } from "react";
import { api } from "@/api/apiClient";
import {
  Pencil,
  Trash2,
  Star,
  Check,
  X,
  Plus,
  Upload,
  User,
  Copy,
} from "lucide-react";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import {
  AdminPageHeader,
  AdminCard,
  AdminBadge,
  AdminButton,
  AdminInput,
  AdminTextarea,
  AdminModal,
  AdminEmptyState,
  AdminConfirmModal,
} from "@/components/admin";
import { useAdminTheme } from "@/lib/AdminThemeContext";

const emptyForm = {
  name: "",
  country: "",
  role: "",
  text: "",
  rating: 5,
  photo: "",
  published: true,
};

function StarRating({ value, onChange, isDark = false }) {
  const [hovered, setHovered] = useState(0);
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange && onChange(n)}
          onMouseEnter={() => onChange && setHovered(n)}
          onMouseLeave={() => onChange && setHovered(0)}
          className={`p-0.5 rounded transition-transform ${onChange ? "cursor-pointer hover:scale-110" : "cursor-default"}`}
        >
          <Star
            className="w-4 h-4 transition-colors"
            fill={(hovered || value) >= n ? "#F59E0B" : "transparent"}
            stroke={(hovered || value) >= n ? "#F59E0B" : isDark ? "#52525B" : "#CBD5E1"}
          />
        </button>
      ))}
    </div>
  );
}

export default function Testimonials() {
  const { t } = useTranslation();
  const { adminTheme, isDark } = useAdminTheme();

  const themeTabs = {
    zinc: {
      track: "bg-zinc-100/80 border-zinc-200/70",
      active: "bg-white text-zinc-900 shadow-[0_1px_2px_rgba(0,0,0,0.06),0_0_0_1px_rgba(0,0,0,0.04)] font-semibold",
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

  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [activeTab, setActiveTab] = useState("approved");
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const getPhotoUrl = (url) => {
    if (!url) return "";
    if (
      url.startsWith("http://") ||
      url.startsWith("https://") ||
      url.startsWith("data:")
    )
      return url;
    const baseUrl = (import.meta.env.VITE_API_URL || "").replace(/\/api\/?$/, "");
    return `${baseUrl}${url.startsWith("/") ? "" : "/"}${url}`;
  };

  const load = async () => {
    setLoading(true);
    try {
      const data = await api.testimonials.getAllAdmin();
      setList(Array.isArray(data) ? data : []);
    } catch (error) {
      toast.error("Failed to load testimonials");
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const openNewModal = () => {
    setEditId(null);
    setForm(emptyForm);
    setIsModalOpen(true);
  };

  // Keyboard Shortcuts for Testimonials (N to open new modal, R to reload)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (isModalOpen) return; // Escape is handled inside AdminModal

      const isInput =
        e.target &&
        (e.target.matches?.("input, textarea, select") ||
          e.target.isContentEditable ||
          e.target.getAttribute?.("role") === "textbox");

      if (isInput) return;
      if (e.ctrlKey || e.altKey || e.metaKey) return;

      // 'n' or 'N': Open new testimonial modal
      if (e.key === "n" || e.key === "N") {
        e.preventDefault();
        openNewModal();
        return;
      }

      // 'r' or 'R': Reload testimonials
      if (e.key === "r" || e.key === "R") {
        e.preventDefault();
        toast.info("Reloading testimonials...");
        load();
        return;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isModalOpen]);

  const edit = (testimonial) => {
    setEditId(testimonial.id);
    setForm({
      name: testimonial.name || "",
      country: testimonial.country || "",
      role: testimonial.role || "",
      text: testimonial.text || "",
      rating: testimonial.rating || 5,
      photo: testimonial.photo || testimonial.image || testimonial.avatar || "",
      published: testimonial.published !== false,
    });
    setIsModalOpen(true);
  };

  const handlePhotoUpload = async (e) => {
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
      setForm((prev) => ({ ...prev, photo: url }));
      toast.success(t("admin.imageUploadSuccess", "Image uploaded successfully"));
    } catch (error) {
      toast.error(
        t("admin.imageUploadFailed", "Upload failed") + ": " + (error.message || "")
      );
    }
    setUploading(false);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.text.trim()) {
      return toast.error(
        t("admin.fillRequired", "Please fill required fields (Name and Review)")
      );
    }
    setSaving(true);
    try {
      if (editId) {
        await api.testimonials.update(editId, form);
        toast.success(t("admin.updateSuccess", "Updated successfully"));
      } else {
        await api.testimonials.create(form);
        toast.success(t("admin.addSuccess", "Added successfully"));
      }
      setIsModalOpen(false);
      setForm(emptyForm);
      setEditId(null);
      load();
    } catch (error) {
      toast.error("Failed to save testimonial");
    }
    setSaving(false);
  };

  const del = (id) => setConfirmDelete(id);

  const handleConfirmDelete = async () => {
    const id = confirmDelete;
    setConfirmDelete(null);
    try {
      await api.testimonials.delete(id);
      toast.success(t("admin.deletedSuccess", "Deleted successfully"));
      load();
    } catch (error) {
      toast.error("Failed to delete testimonial");
    }
  };

  const handleCopyReview = (text) => {
    navigator.clipboard
      .writeText(text)
      .then(() => toast.success("Review text copied to clipboard"))
      .catch(() => toast.error("Failed to copy review text"));
  };

  const approve = async (id) => {
    try {
      await api.testimonials.approve(id);
      toast.success("Testimonial approved");
      load();
    } catch (error) {
      toast.error(error.message || "Failed to approve testimonial");
    }
  };

  const reject = async (id) => {
    try {
      await api.testimonials.reject(id);
      toast.success("Testimonial rejected");
      load();
    } catch (error) {
      toast.error(error.message || "Failed to reject testimonial");
    }
  };

  const approvedList = list.filter(
    (item) => item.status === "approved" || (item.published && !item.status)
  );
  const pendingList = list.filter((item) => item.status === "pending");
  const rejectedList = list.filter((item) => item.status === "rejected");

  const currentList =
    activeTab === "pending"
      ? pendingList
      : activeTab === "rejected"
      ? rejectedList
      : approvedList;

  return (
    <div className="space-y-6">
      {/* ── Page Header ── */}
      <AdminPageHeader
        title={t("admin.testimonials", "Testimonials")}
        description="Moderate, approve, and manage client reviews displayed on the website"
        actions={
          <AdminButton
            variant="accent"
            icon={Plus}
            onClick={openNewModal}
          >
            {t("admin.addTestimonialTitle", "New Testimonial")}
          </AdminButton>
        }
      />

      {/* ── Filter Tabs - Theme Aware Segmented Control ── */}
      <div className={`flex items-center p-1 rounded-xl border ${th.track} max-w-full overflow-x-auto no-scrollbar flex-nowrap shrink-0`}>
        {[
          { id: "approved", label: "Approved Reviews", count: approvedList.length },
          {
            id: "pending",
            label: "Pending Moderation",
            count: pendingList.length,
            urgent: pendingList.length > 0,
          },
          { id: "rejected", label: "Rejected", count: rejectedList.length },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-3 py-1.5 text-xs rounded-lg transition-all cursor-pointer shrink-0 flex items-center gap-1.5 ${
              activeTab === tab.id ? th.active : th.inactive
            }`}
          >
            <span>{tab.label}</span>
            <span
              className={`text-[10px] px-1.5 py-0.2 rounded font-mono font-medium border ${
                tab.urgent
                  ? isDark
                    ? "bg-amber-950/60 text-amber-300 border-amber-800/80"
                    : "bg-amber-50 text-amber-700 border-amber-200"
                  : th.badge
              }`}
            >
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* ── Testimonials List / Grid ── */}
      {currentList.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {currentList.map((item) => {
            const photoUrl = getPhotoUrl(
              item.photo || item.image || item.avatar
            );

            return (
              <AdminCard
                key={item.id}
                className={`flex flex-col justify-between transition-colors ${
                  isDark ? "hover:border-zinc-700" : "hover:border-zinc-300"
                }`}
              >
                <div className="p-5 space-y-3">
                  {/* Author Header */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      {photoUrl ? (
                        <img
                          src={photoUrl}
                          alt={item.name}
                          onClick={() => setSelectedPhoto(photoUrl)}
                          className={`w-10 h-10 rounded-full object-cover border shrink-0 cursor-pointer hover:opacity-90 transition-opacity shadow-[0_1px_2px_rgba(0,0,0,0.04)] ${
                            isDark ? "border-zinc-800" : "border-zinc-200/80"
                          }`}
                        />
                      ) : (
                        <div className={`w-10 h-10 rounded-full border flex items-center justify-center font-semibold text-xs shrink-0 uppercase font-mono shadow-[0_1px_2px_rgba(0,0,0,0.04)] ${
                          isDark
                            ? "bg-zinc-800 border-zinc-700 text-zinc-200"
                            : "bg-zinc-100 border-zinc-200/80 text-zinc-700"
                        }`}>
                          {String(item.name || "C").slice(0, 1)}
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className={`font-semibold text-xs truncate ${
                          isDark ? "text-zinc-100" : "text-zinc-900"
                        }`}>
                          {item.name}
                        </div>
                        <div className={`text-[11px] truncate ${
                          isDark ? "text-zinc-400" : "text-zinc-500"
                        }`}>
                          {item.role || item.country || "Verified Client"}
                        </div>
                      </div>
                    </div>

                    <AdminBadge status={item.status || (item.published ? "approved" : "pending")} />
                  </div>

                  {/* Rating */}
                  <StarRating value={item.rating || 5} isDark={isDark} />

                  {/* Review Text */}
                  <p className={`text-xs leading-relaxed line-clamp-4 ${
                    isDark ? "text-zinc-300" : "text-zinc-600"
                  }`}>
                    “{item.text}”
                  </p>
                </div>

                {/* Card Action Footer */}
                <div className={`px-5 py-3 border-t flex items-center justify-between text-xs transition-colors ${
                  isDark
                    ? "bg-zinc-900/90 border-zinc-800"
                    : "bg-zinc-50/70 border-zinc-100"
                }`}>
                  <span className={`text-[11px] ${isDark ? "text-zinc-500" : "text-zinc-400"}`}>
                    {item.country || "Spain"}
                  </span>

                  <div className="flex items-center gap-1">
                    {/* Approve button if pending or rejected */}
                    {item.status !== "approved" && (
                      <button
                        onClick={() => approve(item.id)}
                        className="p-1.5 rounded text-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition-colors"
                        title="Approve review"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                    )}

                    {/* Reject button if pending or approved */}
                    {item.status !== "rejected" && (
                      <button
                        onClick={() => reject(item.id)}
                        className="p-1.5 rounded text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-950/40 transition-colors"
                        title="Reject review"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}

                    <button
                      onClick={() => handleCopyReview(item.text)}
                      className={`p-1.5 rounded transition-colors ${
                        isDark
                          ? "text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800"
                          : "text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100"
                      }`}
                      title="Copy review text"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => edit(item)}
                      className={`p-1.5 rounded transition-colors ${
                        isDark
                          ? "text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800"
                          : "text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100"
                      }`}
                      title="Edit review"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => del(item.id)}
                      className={`p-1.5 rounded transition-colors ${
                        isDark
                          ? "text-zinc-400 hover:text-rose-400 hover:bg-rose-950/40"
                          : "text-zinc-400 hover:text-rose-600 hover:bg-rose-50"
                      }`}
                      title="Delete review"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </AdminCard>
            );
          })}
        </div>
      ) : (
        <AdminCard>
          <AdminEmptyState
            icon={Star}
            title={
              activeTab === "pending"
                ? "No Reviews Pending Moderation"
                : activeTab === "rejected"
                ? "No Rejected Reviews"
                : "No Approved Testimonials Found"
            }
            description="Client reviews submitted from the website or entered manually will appear in their respective moderation queue."
            action={
              <AdminButton
                variant="accent"
                size="xs"
                onClick={openNewModal}
              >
                Add Client Testimonial
              </AdminButton>
            }
          />
        </AdminCard>
      )}

      {/* ── Add / Edit Testimonial Modal ── */}
      <AdminModal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editId ? "Edit Testimonial" : "New Client Testimonial"}
        description="Enter the verified client feedback and review details"
        footer={
          <>
            <AdminButton
              variant="outline"
              disabled={saving}
              onClick={() => setIsModalOpen(false)}
            >
              Cancel
            </AdminButton>
            <AdminButton
              variant="accent"
              disabled={saving}
              loading={saving}
              onClick={submit}
            >
              {editId ? "Update Review" : "Save Testimonial"}
            </AdminButton>
          </>
        }
      >
        <form onSubmit={submit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <AdminInput
              label="Client Name"
              required
              placeholder="e.g. Maria Gonzalez"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />

            <AdminInput
              label="Country / Location"
              placeholder="e.g. Madrid, Spain"
              value={form.country}
              onChange={(e) => setForm({ ...form, country: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <AdminInput
              label="Role or Residency Program"
              placeholder="e.g. Digital Nomad Resident"
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
            />

            <div className="space-y-1.5">
              <label className={`block text-xs font-medium ${isDark ? "text-zinc-300" : "text-zinc-700"}`}>
                Rating
              </label>
              <div className="h-9 flex items-center">
                <StarRating
                  value={form.rating}
                  onChange={(r) => setForm({ ...form, rating: r })}
                  isDark={isDark}
                />
              </div>
            </div>
          </div>

          <AdminTextarea
            label="Client Review Text"
            required
            rows={4}
            placeholder="Write the client's testimonial text here..."
            value={form.text}
            onChange={(e) => setForm({ ...form, text: e.target.value })}
          />

          {/* Photo Upload */}
          <div className="space-y-2">
            <label className={`block text-xs font-medium ${isDark ? "text-zinc-300" : "text-zinc-700"}`}>
              Client Photo
            </label>
            <div className="flex items-center gap-3">
              {form.photo ? (
                <img
                  src={getPhotoUrl(form.photo)}
                  alt="Preview"
                  className={`w-12 h-12 rounded-full object-cover border shrink-0 ${
                    isDark ? "border-zinc-800" : "border-zinc-200"
                  }`}
                />
              ) : (
                <div className={`w-12 h-12 rounded-full border flex items-center justify-center shrink-0 ${
                  isDark
                    ? "bg-zinc-800 border-zinc-700 text-zinc-500"
                    : "bg-zinc-100 border-zinc-200 text-zinc-400"
                }`}>
                  <User className="w-5 h-5" />
                </div>
              )}

              <div className="flex-1 space-y-1.5">
                <label className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-md border cursor-pointer shadow-2xs transition-colors ${
                  isDark
                    ? "border-zinc-700 bg-zinc-800 hover:bg-zinc-700 text-zinc-200"
                    : "border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-700"
                }`}>
                  <Upload className="w-3.5 h-3.5 opacity-70" />
                  <span>{uploading ? "Uploading..." : "Upload Photo"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                </label>
                <div className={`text-[11px] ${isDark ? "text-zinc-500" : "text-zinc-400"}`}>
                  Square avatar recommended (JPG, PNG up to 5MB)
                </div>
              </div>
            </div>
          </div>
        </form>
      </AdminModal>

      {/* ── Photo Lightbox Modal ── */}
      {selectedPhoto && (
        <AdminModal
          open={!!selectedPhoto}
          onClose={() => setSelectedPhoto(null)}
          title="Client Photo View"
          maxWidth="max-w-md"
        >
          <div className="flex items-center justify-center p-2">
            <img
              src={selectedPhoto}
              alt="Client"
              className={`max-h-[60vh] w-auto rounded-lg object-contain border ${
                isDark ? "border-zinc-800" : "border-zinc-200"
              }`}
            />
          </div>
        </AdminModal>
      )}
      <AdminConfirmModal
        open={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        onConfirm={handleConfirmDelete}
        title={t("admin.confirmDeleteTestimonial", "Delete this testimonial?")}
        description={t(
          "admin.confirmDeleteTestimonialDesc",
          "This action cannot be undone. The testimonial will be permanently removed."
        )}
        confirmLabel={t("admin.delete", "Delete")}
        cancelLabel={t("admin.cancel", "Cancel")}
        variant="danger"
      />
    </div>
  );
}
