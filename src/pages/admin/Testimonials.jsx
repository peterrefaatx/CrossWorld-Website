import React, { useState, useEffect } from "react";
import { api } from "@/api/apiClient";
import {
  Pencil,
  Trash2,
  Star,
  Check,
  X,
  Plus,
  Eye,
  ImageIcon,
  Upload,
  User,
  MapPin,
  Briefcase,
} from "lucide-react";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import {
  AdminPageHeader,
  AdminCard,
  AdminCardHeader,
  AdminCardContent,
  AdminBadge,
  AdminButton,
  AdminInput,
  AdminTextarea,
  AdminModal,
  AdminEmptyState,
} from "@/components/admin";

const emptyForm = {
  name: "",
  country: "",
  role: "",
  text: "",
  rating: 5,
  photo: "",
  published: true,
};

function StarRating({ value, onChange }) {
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
            stroke={(hovered || value) >= n ? "#F59E0B" : "#CBD5E1"}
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
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [activeTab, setActiveTab] = useState("approved");
  const [selectedPhoto, setSelectedPhoto] = useState(null);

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

  const del = async (id) => {
    if (
      !confirm(
        t("admin.confirmDeleteTestimonial", "Are you sure you want to delete this testimonial?")
      )
    )
      return;
    try {
      await api.testimonials.delete(id);
      toast.success(t("admin.deletedSuccess", "Deleted successfully"));
      load();
    } catch (error) {
      toast.error("Failed to delete testimonial");
    }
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

      {/* ── Filter Tabs ── */}
      <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-md self-start">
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
            className={`px-3 py-1 text-xs font-medium rounded transition-colors cursor-pointer flex items-center gap-1.5 ${
              activeTab === tab.id
                ? "bg-white text-slate-900 shadow-2xs font-semibold"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <span>{tab.label}</span>
            <span
              className={`text-[10px] px-1.5 py-0.2 rounded-full font-semibold ${
                tab.urgent
                  ? "bg-amber-100 text-amber-800"
                  : "bg-slate-200/60 text-slate-600"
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
                className="flex flex-col justify-between hover:border-slate-300 transition-colors"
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
                          className="w-10 h-10 rounded-full object-cover border border-slate-200 shrink-0 cursor-pointer hover:opacity-90 transition-opacity"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-700 font-semibold text-xs shrink-0 uppercase">
                          {String(item.name || "C").slice(0, 1)}
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="font-semibold text-xs text-slate-900 truncate">
                          {item.name}
                        </div>
                        <div className="text-[11px] text-slate-400 truncate">
                          {item.role || item.country || "Verified Client"}
                        </div>
                      </div>
                    </div>

                    <AdminBadge status={item.status || (item.published ? "approved" : "pending")} />
                  </div>

                  {/* Rating */}
                  <StarRating value={item.rating || 5} />

                  {/* Review Text */}
                  <p className="text-xs text-slate-600 leading-relaxed line-clamp-4">
                    “{item.text}”
                  </p>
                </div>

                {/* Card Action Footer */}
                <div className="px-5 py-2.5 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-[11px] text-slate-400">
                    {item.country || "Spain"}
                  </span>

                  <div className="flex items-center gap-1">
                    {/* Approve button if pending or rejected */}
                    {item.status !== "approved" && (
                      <button
                        onClick={() => approve(item.id)}
                        className="p-1.5 rounded text-emerald-600 hover:bg-emerald-50 transition-colors"
                        title="Approve review"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                    )}

                    {/* Reject button if pending or approved */}
                    {item.status !== "rejected" && (
                      <button
                        onClick={() => reject(item.id)}
                        className="p-1.5 rounded text-amber-600 hover:bg-amber-50 transition-colors"
                        title="Reject review"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}

                    <button
                      onClick={() => edit(item)}
                      className="p-1.5 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                      title="Edit review"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => del(item.id)}
                      className="p-1.5 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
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
              <label className="block text-xs font-medium text-slate-700">
                Rating
              </label>
              <div className="h-9 flex items-center">
                <StarRating
                  value={form.rating}
                  onChange={(r) => setForm({ ...form, rating: r })}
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
            <label className="block text-xs font-medium text-slate-700">
              Client Photo
            </label>
            <div className="flex items-center gap-3">
              {form.photo ? (
                <img
                  src={getPhotoUrl(form.photo)}
                  alt="Preview"
                  className="w-12 h-12 rounded-full object-cover border border-slate-200 shrink-0"
                />
              ) : (
                <div className="w-12 h-12 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400 shrink-0">
                  <User className="w-5 h-5" />
                </div>
              )}

              <div className="flex-1 space-y-1.5">
                <label className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 cursor-pointer shadow-2xs">
                  <Upload className="w-3.5 h-3.5 text-slate-400" />
                  <span>{uploading ? "Uploading..." : "Upload Photo"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                </label>
                <div className="text-[11px] text-slate-400">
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
              className="max-h-[60vh] w-auto rounded-lg object-contain border border-slate-200"
            />
          </div>
        </AdminModal>
      )}
    </div>
  );
}
