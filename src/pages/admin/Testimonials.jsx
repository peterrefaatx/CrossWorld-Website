import { useState, useEffect } from "react";
import { api } from "@/api/apiClient";
import { Pencil, Trash2, Star, Check, X, Upload, Eye, Image as ImageIcon } from "lucide-react";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";

const empty = { name: "", country: "", role: "", text: "", rating: 5, photo: "", published: true };

function PanelCard({ children, className = "" }) {
  return (
    <div className={`rounded-[7px] overflow-hidden bg-white border border-slate-100/90 shadow-sm ${className}`}>
      {children}
    </div>
  );
}

function PanelHeader({ children }) {
  return (
    <div className="px-4 sm:px-5 py-3.5 sm:py-4 border-b border-slate-100">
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

function FormSelect({ className = "", ...props }) {
  return (
    <div className="relative">
      <select
        className={`w-full px-3.5 py-2.5 text-xs text-[#032C48] bg-slate-50 border border-slate-200 rounded-[7px] outline-none transition-all duration-150 font-medium cursor-pointer appearance-none focus:bg-white focus:border-[#F15F22] focus:ring-1 focus:ring-[#F15F22]/20 pe-8 ${className}`}
        {...props}
      />
      <div className="absolute end-3 top-1/2 -translate-y-1/2 pointer-events-none text-[#032C48]/40">
        <svg fill="currentColor" height="14" viewBox="0 0 24 24" width="14" xmlns="http://www.w3.org/2000/svg">
          <path d="M7 10l5 5 5-5z" />
        </svg>
      </div>
    </div>
  );
}

function StarRating({ value, onChange }) {
  const [hovered, setHovered] = useState(0);
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(n)}
          onMouseEnter={() => setHovered(n)}
          onMouseLeave={() => setHovered(0)}
          className="transition-transform duration-100 hover:scale-110 p-0.5"
        >
          <Star
            className="w-4 h-4 sm:w-5 sm:h-5 transition-colors duration-150"
            fill={(hovered || value) >= n ? "#F15F22" : "transparent"}
            stroke={(hovered || value) >= n ? "#F15F22" : "#cbd5e1"}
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
  const [uploading, setUploading] = useState(false);
  const [activeTab, setActiveTab] = useState("approved");
  const [selectedPhoto, setSelectedPhoto] = useState(null);

  const getPhotoUrl = (url) => {
    if (!url) return "";
    if (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("data:")) return url;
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
      toast.error((t("admin.imageUploadFailed", "Upload failed")) + ": " + (error.message || ""));
    }
    setUploading(false);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.text) return toast.error(t("admin.fillRequired", "Please fill required fields"));
    setSaving(true);
    try {
      if (editId) {
        await api.testimonials.update(editId, form);
        toast.success(t("admin.updateSuccess", "Updated successfully"));
      } else {
        await api.testimonials.create(form);
        toast.success(t("admin.addSuccess", "Added successfully"));
      }
      setForm(empty);
      setEditId(null);
      load();
    } catch (error) {
      toast.error("Failed to save testimonial");
    }
    setSaving(false);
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
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const del = async (id) => {
    if (!confirm(t("admin.confirmDeleteTestimonial", "Are you sure you want to delete this testimonial?"))) return;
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

  const approvedList = list.filter((item) => item.status === "approved" || (item.published && !item.status));
  const pendingList = list.filter((item) => item.status === "pending");
  const rejectedList = list.filter((item) => item.status === "rejected");

  const getCurrentList = () => {
    switch (activeTab) {
      case "approved":
        return approvedList;
      case "pending":
        return pendingList;
      case "rejected":
        return rejectedList;
      default:
        return approvedList;
    }
  };

  const currentList = getCurrentList();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#032C48] tracking-tight">{t("admin.testimonials", "Testimonials")}</h1>
        <p className="text-xs text-[#032C48]/40 mt-1 font-medium">Manage client reviews and feedback</p>
      </div>

      {/* Form Card */}
      <PanelCard>
        <PanelHeader>
          <div className="flex items-center gap-3">
            <Star className="w-4 h-4 text-[#F15F22]" />
            <div>
              <div className="text-sm font-bold text-[#032C48]">
                {editId ? t("admin.editTestimonialTitle", "Edit Testimonial") : t("admin.addTestimonialTitle", "New Testimonial")}
              </div>
              <div className="text-[11px] text-[#032C48]/40 font-medium mt-0.5">
                {editId ? "Update existing review" : "Add a new client testimonial"}
              </div>
            </div>
          </div>
        </PanelHeader>

        <form onSubmit={submit} className="p-4 sm:p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-[11px] font-bold text-[#032C48]/70 uppercase tracking-wider block mb-1.5">
                {t("admin.name", "Client Name")} *
              </label>
              <FormInput placeholder="John Doe" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div>
              <label className="text-[11px] font-bold text-[#032C48]/70 uppercase tracking-wider block mb-1.5">
                {t("admin.country", "Country / Location")}
              </label>
              <FormInput placeholder="Spain" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-[11px] font-bold text-[#032C48]/70 uppercase tracking-wider block mb-1.5">
                Client Role / Service
              </label>
              <FormInput placeholder="e.g. Student Visa, Residency, Tourist" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} />
            </div>
            <div>
              <label className="text-[11px] font-bold text-[#032C48]/70 uppercase tracking-wider block mb-1.5">
                Client Photo
              </label>
              <div className="flex items-center gap-2">
                <FormInput
                  placeholder="https://... or upload image"
                  value={form.photo}
                  onChange={(e) => setForm({ ...form, photo: e.target.value })}
                  dir="ltr"
                />
                <label
                  htmlFor="testimonial-photo-upload"
                  className="px-3 py-2.5 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-[7px] text-[#032C48] text-xs font-bold cursor-pointer whitespace-nowrap flex items-center gap-1.5 transition-colors"
                >
                  {uploading ? (
                    <div className="w-3.5 h-3.5 border-2 border-[#032C48]/20 border-t-[#F15F22] rounded-full animate-spin" />
                  ) : (
                    <Upload className="w-3.5 h-3.5 text-[#F15F22]" />
                  )}
                  <span>{uploading ? "Uploading..." : "Upload"}</span>
                </label>
                <input
                  id="testimonial-photo-upload"
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
              </div>
            </div>
          </div>

          {form.photo && (
            <div className="flex items-center gap-3 p-2.5 bg-slate-50 border border-slate-200/80 rounded-[7px]">
              <img
                src={getPhotoUrl(form.photo)}
                alt="Client Preview"
                className="w-12 h-12 rounded-[7px] object-cover border border-slate-200 bg-white flex-shrink-0"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-[#032C48] truncate">Client Picture Preview</p>
                <p className="text-[10px] text-[#032C48]/50 truncate font-mono">{form.photo}</p>
              </div>
              <button
                type="button"
                onClick={() => setForm({ ...form, photo: "" })}
                className="px-2.5 py-1 rounded-[7px] text-red-500 hover:bg-red-50 text-xs font-semibold transition-colors"
              >
                Remove
              </button>
            </div>
          )}

          <div>
            <label className="text-[11px] font-bold text-[#032C48]/70 uppercase tracking-wider block mb-1.5">
              {t("admin.text", "Review Text")} *
            </label>
            <textarea
              className="w-full px-3.5 py-2.5 text-xs text-[#032C48] bg-slate-50 border border-slate-200 rounded-[7px] outline-none transition-all duration-150 resize-none placeholder:text-[#032C48]/30 font-medium focus:bg-white focus:border-[#F15F22] focus:ring-1 focus:ring-[#F15F22]/20"
              rows={3}
              value={form.text}
              onChange={(e) => setForm({ ...form, text: e.target.value })}
              placeholder="Write the client's review here..."
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            <div>
              <label className="text-[11px] font-bold text-[#032C48]/70 uppercase tracking-wider block mb-1.5">
                {t("admin.rating", "Rating (1 to 5 Stars)")}
              </label>
              <StarRating value={form.rating} onChange={(v) => setForm({ ...form, rating: v })} />
            </div>
            <div>
              <label className="text-[11px] font-bold text-[#032C48]/70 uppercase tracking-wider block mb-1.5">
                {t("admin.statusLabel", "Visibility")}
              </label>
              <FormSelect value={form.published ? "true" : "false"} onChange={(e) => setForm({ ...form, published: e.target.value === "true" })}>
                <option value="true">{t("admin.visible", "Visible on website")}</option>
                <option value="false">{t("admin.hidden", "Hidden (draft)")}</option>
              </FormSelect>
            </div>
          </div>

          <div className="flex items-center gap-2 pt-1">
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 bg-[#F15F22] hover:bg-[#d94f18] text-white text-xs font-bold rounded-[7px] shadow-sm transition-all duration-150 disabled:opacity-50 active:scale-[0.99]"
            >
              {saving ? t("admin.loading", "Saving...") : editId ? t("admin.save", "Save Changes") : t("admin.addTestimonial", "Add Testimonial")}
            </button>
            {editId && (
              <button
                type="button"
                onClick={() => {
                  setEditId(null);
                  setForm(empty);
                }}
                className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-[#032C48]/70 text-xs font-semibold rounded-[7px] transition-all"
              >
                {t("admin.cancel", "Cancel")}
              </button>
            )}
          </div>
        </form>
      </PanelCard>

      {/* List Card with responsive tabs */}
      <PanelCard>
        <PanelHeader>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 w-full">
            <span className="text-sm font-bold text-[#032C48]">{t("admin.currentTestimonials", "Reviews & Moderation")}</span>
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
              <button
                onClick={() => setActiveTab("approved")}
                className={`px-3 py-1.5 rounded-[7px] text-xs font-bold transition-all whitespace-nowrap ${
                  activeTab === "approved"
                    ? "bg-[#032C48] text-white shadow-sm"
                    : "bg-slate-100 text-[#032C48]/60 hover:bg-slate-200/80"
                }`}
              >
                Approved ({approvedList.length})
              </button>
              <button
                onClick={() => setActiveTab("pending")}
                className={`px-3 py-1.5 rounded-[7px] text-xs font-bold transition-all relative whitespace-nowrap ${
                  activeTab === "pending"
                    ? "bg-[#F15F22] text-white shadow-sm"
                    : "bg-slate-100 text-[#032C48]/60 hover:bg-slate-200/80"
                }`}
              >
                Pending ({pendingList.length})
                {pendingList.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 rounded-full animate-pulse border-2 border-white" />
                )}
              </button>
              <button
                onClick={() => setActiveTab("rejected")}
                className={`px-3 py-1.5 rounded-[7px] text-xs font-bold transition-all whitespace-nowrap ${
                  activeTab === "rejected"
                    ? "bg-[#032C48] text-white shadow-sm"
                    : "bg-slate-100 text-[#032C48]/60 hover:bg-slate-200/80"
                }`}
              >
                Rejected ({rejectedList.length})
              </button>
            </div>
          </div>
        </PanelHeader>

        {loading ? (
          <div className="p-4 sm:p-5 space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-start gap-3 sm:gap-4">
                <div className="w-12 h-12 rounded-[7px] animate-pulse bg-slate-100 flex-shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 w-32 rounded animate-pulse bg-slate-100" />
                  <div className="h-2.5 w-20 rounded animate-pulse bg-slate-100" />
                  <div className="h-2.5 w-56 rounded animate-pulse bg-slate-100" />
                </div>
              </div>
            ))}
          </div>
        ) : currentList.length ? (
          <div>
            {currentList.map((item, i) => {
              const photoSrc = getPhotoUrl(item.photo || item.image || item.avatar);

              return (
                <div
                  key={item.id}
                  className="flex items-start gap-3 sm:gap-4 px-4 sm:px-5 py-3.5 sm:py-4 transition-colors hover:bg-slate-50/60"
                  style={{ borderBottom: i < currentList.length - 1 ? "1px solid #f1f5f9" : "none" }}
                >
                  {/* Client Submitted Picture (or fallback if empty) */}
                  {photoSrc ? (
                    <div
                      onClick={() => setSelectedPhoto({ src: photoSrc, name: item.name })}
                      className="relative group cursor-pointer flex-shrink-0"
                      title="Click to view full picture"
                    >
                      <img
                        src={photoSrc}
                        alt={item.name}
                        className="w-12 h-12 sm:w-14 sm:h-14 rounded-[7px] object-cover border border-slate-200/90 shadow-2xs group-hover:ring-2 group-hover:ring-[#F15F22] group-hover:opacity-95 transition-all bg-slate-100"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                          if (e.currentTarget.nextElementSibling) {
                            e.currentTarget.nextElementSibling.style.display = "flex";
                          }
                        }}
                      />
                      <div className="hidden w-12 h-12 sm:w-14 sm:h-14 rounded-[7px] items-center justify-center text-white bg-[#032C48] text-xs font-extrabold flex-shrink-0 select-none">
                        {item.name?.slice(0, 1).toUpperCase()}
                      </div>
                      <div className="absolute inset-0 bg-[#032C48]/40 rounded-[7px] opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                        <Eye className="w-3.5 h-3.5 text-white" />
                      </div>
                    </div>
                  ) : (
                    <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-[7px] flex flex-col items-center justify-center text-white bg-[#032C48] text-xs font-extrabold flex-shrink-0 select-none">
                      <span>{item.name?.slice(0, 1).toUpperCase()}</span>
                      <span className="text-[9px] font-normal text-white/40 tracking-tight">No pic</span>
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className="text-xs sm:text-sm font-bold text-[#032C48]">{item.name}</span>
                      {item.role && (
                        <span className="text-[11px] text-[#032C48]/60 font-semibold">• {item.role}</span>
                      )}
                      {item.country && (
                        <span className="text-[11px] text-[#032C48]/40 font-medium">— {item.country}</span>
                      )}
                      {!item.published && (
                        <span className="text-[9px] px-2 py-0.5 rounded-full font-bold bg-slate-100 text-slate-500">
                          HIDDEN
                        </span>
                      )}
                      {item.status === "pending" && (
                        <span className="text-[9px] px-2 py-0.5 rounded-full font-bold bg-amber-50 text-amber-600 border border-amber-200">
                          PENDING
                        </span>
                      )}
                      {item.status === "rejected" && (
                        <span className="text-[9px] px-2 py-0.5 rounded-full font-bold bg-rose-50 text-rose-600 border border-rose-200">
                          REJECTED
                        </span>
                      )}
                    </div>
                    <div className="flex gap-0.5 mb-1.5">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star
                          key={n}
                          className="w-3 h-3"
                          fill={item.rating >= n ? "#F15F22" : "transparent"}
                          stroke={item.rating >= n ? "#F15F22" : "#cbd5e1"}
                        />
                      ))}
                    </div>
                    <p className="text-xs text-[#032C48]/70 leading-relaxed line-clamp-3">{item.text}</p>
                  </div>

                  <div className="flex items-center gap-1 flex-shrink-0">
                    {item.status === "pending" && (
                      <>
                        <button
                          onClick={() => approve(item.id)}
                          className="p-1.5 rounded-[7px] text-emerald-600 hover:bg-emerald-50 transition-colors"
                          title="Approve"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => reject(item.id)}
                          className="p-1.5 rounded-[7px] text-red-500 hover:bg-red-50 transition-colors"
                          title="Reject"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </>
                    )}
                    <button
                      onClick={() => edit(item)}
                      className="p-1.5 rounded-[7px] text-[#032C48]/40 hover:text-[#032C48] hover:bg-slate-100 transition-colors"
                      title={t("admin.edit", "Edit")}
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => del(item.id)}
                      className="p-1.5 rounded-[7px] text-[#032C48]/40 hover:text-red-500 hover:bg-red-50 transition-colors"
                      title={t("admin.delete", "Delete")}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-14 text-center">
            <Star className="w-8 h-8 text-[#032C48]/20 mb-3" />
            <p className="text-xs text-[#032C48]/40 font-semibold">
              {activeTab === "pending"
                ? "No pending testimonials"
                : activeTab === "rejected"
                ? "No rejected testimonials"
                : t("admin.noTestimonials", "No testimonials yet")}
            </p>
          </div>
        )}
      </PanelCard>

      {/* Submitted Picture Lightbox Modal */}
      {selectedPhoto && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
          onClick={() => setSelectedPhoto(null)}
        >
          <div
            className="bg-white rounded-[7px] overflow-hidden max-w-md w-full shadow-2xl p-4 space-y-3 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div>
                <h3 className="text-sm font-bold text-[#032C48]">{selectedPhoto.name}</h3>
                <p className="text-[11px] text-[#032C48]/50">Submitted client picture</p>
              </div>
              <button
                onClick={() => setSelectedPhoto(null)}
                className="p-1.5 rounded-[7px] text-[#032C48]/60 hover:text-[#032C48] hover:bg-slate-100 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="w-full max-h-[65vh] flex items-center justify-center bg-slate-50 rounded-[7px] overflow-hidden p-1 border border-slate-100">
              <img
                src={selectedPhoto.src}
                alt={selectedPhoto.name}
                className="max-h-[60vh] w-auto max-w-full object-contain rounded-[7px]"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
