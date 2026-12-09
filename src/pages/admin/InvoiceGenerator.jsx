import React, { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { useSearchParams } from "react-router-dom";
import {
  Printer,
  Download,
  Plus,
  Trash2,
  RotateCcw,
  CreditCard,
  Building2,
  User,
  Calendar,
  DollarSign,
  Sliders,
  ChevronDown,
  ChevronLeft,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Minimize2,
  FileText,
  Lock,
  FolderOpen,
  Search,
  X,
  Save,
  CheckCircle2,
  BookmarkPlus,
  Package,
  Edit2,
  Copy,
} from "lucide-react";
import { toast } from "sonner";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import LuxuryInvoiceSheet from "@/components/invoice/LuxuryInvoiceSheet";
import { api } from "@/api/apiClient";
import { AdminButton, AdminDropdown, AdminConfirmModal } from "@/components/admin";
import { useAdminTheme } from "@/lib/AdminThemeContext";

// Default preset packages for travel & immigration agencies
const DEFAULT_PACKAGES = [
  {
    id: "pkg-spain-nomad",
    name: "Digital Nomad Visa (Spain) — Full Legal & Travel Package",
    items: [
      {
        id: "p1-1",
        title: "Digital Nomad Residency Dossier Preparation & UGE Filing",
        description: "Comprehensive legal representation, sworn translations, and remote work document compliance.",
        quantity: 1,
        rate: 1800,
        amount: 1800,
      },
      {
        id: "p1-2",
        title: "Relocation Concierge, NIE Expediting & Madrid Welcome",
        description: "NIE appointment handling, digital certificate, and local relocation onboarding.",
        quantity: 1,
        rate: 450,
        amount: 450,
      },
    ],
  },
  {
    id: "pkg-non-lucrativa",
    name: "Non-Lucrativa Visa (Passive Income / Retirement) Package",
    items: [
      {
        id: "p2-1",
        title: "Non-Lucrative Visa Consulate Dossier & Financial Audit",
        description: "Complete preparation of economic means proof, medical insurance compliance, and consular appeal guarantee.",
        quantity: 1,
        rate: 1650,
        amount: 1650,
      },
      {
        id: "p2-2",
        title: "Certified Sworn Translation & Hague Apostille Handling",
        description: "Official Spanish sworn translations (Traducción Jurada) for all civil & criminal background documents.",
        quantity: 1,
        rate: 350,
        amount: 350,
      },
    ],
  },
  {
    id: "pkg-arraigo",
    name: "Arraigo Sociolaboral / Regularization Package",
    items: [
      {
        id: "p3-1",
        title: "Arraigo Sociolaboral Legal Dossier & Labor Insertion Filing",
        description: "Historical residence verification, labor contract compliance review, and submission to Immigration Office.",
        quantity: 1,
        rate: 1400,
        amount: 1400,
      },
    ],
  },
  {
    id: "pkg-vip-concierge",
    name: "VIP Travel Concierge & Schengen Flight/Hotel Verification",
    items: [
      {
        id: "p4-1",
        title: "VIP Travel Itinerary & Confirmed Flight Bookings",
        description: "Official airline reservation codes (PNR), multi-city flight confirmations for consular inspection.",
        quantity: 1,
        rate: 280,
        amount: 280,
      },
      {
        id: "p4-2",
        title: "Luxury Hotel & Accommodation Voucher Confirmation",
        description: "Boutique Madrid & Barcelona verified hotel booking vouchers and embassy-ready confirmations.",
        quantity: 1,
        rate: 220,
        amount: 220,
      },
    ],
  },
  {
    id: "pkg-exec-consultation",
    name: "Executive Legal Consultation & Dossier Audit",
    items: [
      {
        id: "p5-1",
        title: "Executive Strategic Immigration & Travel Consultation",
        description: "60-minute in-depth strategy session with Senior Spanish Immigration Counsel, document feasibility audit.",
        quantity: 1,
        rate: 180,
        amount: 180,
      },
    ],
  },
];

const CURRENCIES = [
  { code: "EUR", symbol: "€", label: "EUR (€) — Euro" },
  { code: "USD", symbol: "$", label: "USD ($) — US Dollar" },
  { code: "GBP", symbol: "£", label: "GBP (£) — British Pound" },
  { code: "AED", symbol: "AED", label: "AED (AED) — UAE Dirham" },
  { code: "SAR", symbol: "SAR", label: "SAR (SAR) — Saudi Riyal" },
];

const PAYMENT_METHODS = [
  "Bank Wire Transfer",
  "Cash at Madrid Office",
  "Credit / Debit Card (Stripe)",
  "Bizum (Spain)",
  "Cryptocurrency (USDT)",
];

const DEFAULT_START_SERIAL = 190;

const getYearFromDate = (dateStr) => {
  if (!dateStr) return new Date().getFullYear();
  const match = String(dateStr).match(/^(\d{4})/);
  if (match) {
    const y = parseInt(match[1], 10);
    if (!isNaN(y)) return y;
  }
  const d = new Date(dateStr);
  return !isNaN(d.getFullYear()) ? d.getFullYear() : new Date().getFullYear();
};

const formatInvoiceNumber = (year, serial) => `CW${year}INV${serial}`;

const extractSerialNumber = (invNum) => {
  const match = String(invNum || "").match(/\d+$/);
  if (match) {
    const num = parseInt(match[0], 10);
    if (!isNaN(num) && num >= 100) {
      return num;
    }
  }
  return DEFAULT_START_SERIAL;
};

const getStoredSerial = () => {
  try {
    const val = localStorage.getItem("cw_invoice_serial_seq");
    if (val) {
      const parsed = parseInt(val, 10);
      if (!isNaN(parsed) && parsed >= DEFAULT_START_SERIAL) {
        return parsed;
      }
    }
  } catch {
    // ignore
  }
  return DEFAULT_START_SERIAL;
};

const currentInitialYear = new Date().getFullYear();

const SAMPLE_INVOICE = {
  invoiceNumber: `CW${currentInitialYear}INV190`,
  issueDate: new Date().toISOString().split("T")[0],
  currency: "EUR",
  currencySymbol: "€",
  clientName: "Mohamed Al-Mansoor",
  passportNumber: "A12984572",
  clientEmail: "m.almansoor@example.com",
  clientPhone: "+34 624 783 598",
  clientAddress: "Dubai Marina, Dubai, UAE",
  destination: "Madrid, Spain",
  referenceCode: "CW-SP-NOMAD-2026",
  items: [
    {
      id: "item-1",
      title: "Spain Digital Nomad Residency Program — Full Legal Representation",
      description: "Dossier preparation, sworn translations, employment review, and expedited electronic submission via UGE.",
      quantity: 1,
      rate: 1950,
      amount: 1950,
    },
    {
      id: "item-2",
      title: "VIP Madrid Concierge, NIE Expediting & Settlement Service",
      description: "Expedited NIE assignment, biometric TIE card appointment booking, and local relocation guidance.",
      quantity: 1,
      rate: 550,
      amount: 550,
    },
  ],
  subtotal: 2500,
  taxRate: 0,
  taxAmount: 0,
  totalAmount: 2500,
  paymentMethod: "Bank Wire Transfer",
  paymentStatus: "PAID",
  commercialRegistry: "235",
  notes: "Thank you for choosing CrossWorld. One-time payment received in full.",
  showStamp: true,
};

export default function InvoiceGenerator() {
  const { adminTheme, isDark } = useAdminTheme();

  const themeStyles = {
    card: isDark
      ? "bg-[#0F2136] rounded-xl border-0 shadow-none p-5 sm:p-6 space-y-6 font-gsc"
      : "bg-white rounded-xl border-0 shadow-none p-5 sm:p-6 space-y-6 font-gsc",
    cardCompact: isDark
      ? "bg-[#0F2136] rounded-xl border-0 shadow-none p-5 sm:p-6 space-y-4 font-gsc"
      : "bg-white rounded-xl border-0 shadow-none p-5 sm:p-6 space-y-4 font-gsc",
    cardHeader: "flex items-center justify-between pb-2 border-0",
    cardTitle: isDark
      ? "text-sm font-semibold tracking-tight text-[#E8F0F8] font-gsc"
      : "text-sm font-semibold tracking-tight text-[#202124] font-gsc",
    label: isDark ? "block text-xs font-medium text-[#E8F0F8] mb-1.5 font-gsc" : "block text-xs font-medium text-[#081726] mb-1.5 font-gsc",
    subtext: isDark ? "text-[10px] text-[#94ADC7] font-gsc" : "text-[10px] text-[#5F6368] font-gsc",
    input: isDark
      ? "w-full px-3.5 py-2 bg-[#081726] rounded-lg border-0 text-xs font-normal text-[#E8F0F8] placeholder:text-[#94ADC7] focus:bg-[#081726] focus:ring-2 focus:ring-[#8AB4F8]/40 outline-none transition font-gsc"
      : "w-full px-3.5 py-2 bg-[#F0F4F9] rounded-lg border-0 text-xs font-normal text-[#202124] placeholder:text-[#5F6368] focus:bg-white focus:ring-2 focus:ring-[#1A73E8]/40 outline-none transition font-gsc",
    inputMono: isDark
      ? "w-full px-3.5 py-2 bg-[#081726] rounded-lg border-0 text-xs font-mono font-normal text-[#E8F0F8] placeholder:text-[#94ADC7] focus:bg-[#081726] focus:ring-2 focus:ring-[#8AB4F8]/40 outline-none transition"
      : "w-full px-3.5 py-2 bg-[#F0F4F9] rounded-lg border-0 text-xs font-mono font-normal text-[#202124] placeholder:text-[#5F6368] focus:bg-white focus:ring-2 focus:ring-[#1A73E8]/40 outline-none transition",
    inputBoldMono: isDark
      ? "w-full px-3.5 py-2 bg-[#081726] rounded-lg border-0 text-xs font-mono font-medium text-[#E8F0F8] placeholder:text-[#94ADC7] focus:bg-[#081726] focus:ring-2 focus:ring-[#8AB4F8]/40 outline-none transition"
      : "w-full px-3.5 py-2 bg-[#F0F4F9] rounded-lg border-0 text-xs font-mono font-medium text-[#202124] placeholder:text-[#5F6368] focus:bg-white focus:ring-2 focus:ring-[#1A73E8]/40 outline-none transition",
    textarea: isDark
      ? "w-full px-3.5 py-2 bg-[#081726] rounded-lg border-0 text-xs font-normal text-[#E8F0F8] placeholder:text-[#94ADC7] focus:bg-[#081726] focus:ring-2 focus:ring-[#8AB4F8]/40 outline-none transition resize-none font-gsc"
      : "w-full px-3.5 py-2 bg-[#F0F4F9] rounded-lg border-0 text-xs font-normal text-[#202124] placeholder:text-[#5F6368] focus:bg-white focus:ring-2 focus:ring-[#1A73E8]/40 outline-none transition resize-none font-gsc",
    itemCard: isDark
      ? "p-3.5 bg-[#081726] rounded-lg border-0 space-y-2.5 shadow-none font-gsc"
      : "p-3.5 bg-[#F8FAFD] rounded-lg border-0 space-y-2.5 shadow-none font-gsc",
    btnSecondary: isDark
      ? "text-xs font-medium text-[#8AB4F8] bg-[#162C46] hover:bg-[#213D5D] px-3 py-1 rounded-full transition flex items-center gap-1.5 font-gsc border-0"
      : "text-xs font-medium text-[#1A73E8] bg-[#F0F4F9] hover:bg-[#E8F0FE] px-3 py-1 rounded-full transition flex items-center gap-1.5 font-gsc",
    lockedBox: isDark
      ? "w-full px-3.5 py-2 bg-[#081726] rounded-lg border-0 text-xs font-medium text-[#E8F0F8] flex items-center justify-between select-none font-gsc"
      : "w-full px-3.5 py-2 bg-[#F0F4F9] rounded-lg border-0 text-xs font-medium text-[#202124] flex items-center justify-between select-none font-gsc",
    badgeMuted: isDark
      ? "text-[10px] text-[#B9CBE0] bg-[#162C46] px-2 py-0.5 rounded-full font-mono font-medium border-0"
      : "text-[10px] text-[#3C4043] bg-[#F0F4F9] px-2 py-0.5 rounded-full font-mono font-medium",
  };

  const [invoice, setInvoice] = useState(() => {
    const currentYear = getYearFromDate(new Date().toISOString().split("T")[0]);
    const currentSerial = getStoredSerial();
    const defaultNum = formatInvoiceNumber(currentYear, currentSerial);
    try {
      const saved = localStorage.getItem("cw_invoice_draft");
      if (saved) {
        const parsed = JSON.parse(saved);
        // Normalize any old draft data that may have had installments / balance due
        delete parsed.previouslyCollected;
        delete parsed.amountCollected;
        delete parsed.amountLeft;
        parsed.paymentStatus = "PAID";
        const yr = getYearFromDate(parsed.issueDate);
        if (!parsed.invoiceNumber || !parsed.invoiceNumber.startsWith(`CW${yr}INV`)) {
          const serial = extractSerialNumber(parsed.invoiceNumber);
          parsed.invoiceNumber = formatInvoiceNumber(yr, serial);
        }
        return parsed;
      }
    } catch {
      // fallback to sample
    }
    return {
      ...SAMPLE_INVOICE,
      invoiceNumber: defaultNum,
    };
  });

  const [searchParams] = useSearchParams();
  const [savedInvoices, setSavedInvoices] = useState([]);
  const [isHistoryOpen, setIsHistoryOpen] = useState(() => Boolean(searchParams.get("q")));
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [historySearch, setHistorySearch] = useState(() => searchParams.get("q") || "");

  useEffect(() => {
    const qParam = searchParams.get("q");
    if (qParam) {
      setHistorySearch(qParam);
      setIsHistoryOpen(true);
    }
  }, [searchParams]);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isEditingSaved, setIsEditingSaved] = useState(false);

  // Saved Packages State with LocalStorage Persistence
  const [packages, setPackages] = useState(() => {
    try {
      const saved = localStorage.getItem("cw_saved_invoice_packages");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.error("Failed to load saved packages:", e);
    }
    return DEFAULT_PACKAGES;
  });

  const [isPackagesModalOpen, setIsPackagesModalOpen] = useState(false);
  const [editingPackage, setEditingPackage] = useState(null); // null = viewing list, object = editing/creating
  const [packageSearch, setPackageSearch] = useState("");
  const [isQuickSaveOpen, setIsQuickSaveOpen] = useState(false);
  const [quickSaveName, setQuickSaveName] = useState("");
  const [confirmModalState, setConfirmModalState] = useState(null);

  // Sync saved packages to localStorage
  useEffect(() => {
    try {
      localStorage.setItem("cw_saved_invoice_packages", JSON.stringify(packages));
    } catch (e) {
      console.error("Failed to persist packages:", e);
    }
  }, [packages]);

  const A4_WIDTH_PX = 794; // 210mm at 96 DPI
  const A4_HEIGHT_PX = 1123; // 297mm at 96 DPI

  const [activeTab, setActiveTab] = useState("form"); // "form" or "preview" (for mobile)
  const [isExporting, setIsExporting] = useState(false);
  const [zoom, setZoom] = useState(() => {
    if (typeof window !== "undefined" && window.innerWidth < 1440) {
      return 0.65;
    }
    return 0.72;
  });
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [actionMenuOpen, setActionMenuOpen] = useState(false);
  const actionMenuRef = useRef(null);
  const printSheetRef = useRef(null);

  // Close action dropdown menu on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (actionMenuRef.current && !actionMenuRef.current.contains(event.target)) {
        setActionMenuOpen(false);
      }
    }
    if (actionMenuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [actionMenuOpen]);

  // Load all saved invoices from JSON database
  const loadSavedInvoices = async () => {
    try {
      setIsLoadingHistory(true);
      const list = await api.invoices.getAll();
      if (Array.isArray(list)) {
        setSavedInvoices(list);
      }
    } catch (err) {
      console.warn("Failed to fetch saved invoices from backend:", err);
    } finally {
      setIsLoadingHistory(false);
    }
  };

  // Sync synchronized serial across all admins and load saved invoices on mount
  useEffect(() => {
    loadSavedInvoices();

    const yr = getYearFromDate(invoice.issueDate);
    api.invoices
      .getNextSerial(yr)
      .then((res) => {
        if (res && res.serial) {
          setInvoice((prev) => {
            if (prev.id) return prev; // Do not overwrite an existing loaded invoice
            const activeYr = getYearFromDate(prev.issueDate);
            return {
              ...prev,
              invoiceNumber: formatInvoiceNumber(activeYr, res.serial),
            };
          });
        }
      })
      .catch((err) => {
        console.warn("Could not sync serial with backend on mount:", err);
      });
  }, []);

  // Auto-save draft in localStorage
  useEffect(() => {
    try {
      localStorage.setItem("cw_invoice_draft", JSON.stringify(invoice));
    } catch (e) {
      console.error("Failed to save draft:", e);
    }
  }, [invoice]);

  // Lock body scroll when any modal is active
  useEffect(() => {
    if (isFullscreen || isHistoryOpen || isPackagesModalOpen || isQuickSaveOpen) {
      const original = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = original;
      };
    }
  }, [isFullscreen, isHistoryOpen, isPackagesModalOpen, isQuickSaveOpen]);

  // Recalculate financial breakdown for one-time payment
  const recalculateFromItems = (newItems, taxPercent = invoice.taxRate) => {
    const sub = newItems.reduce((acc, it) => acc + (Number(it.amount) || 0), 0);
    const tax = (sub * Number(taxPercent || 0)) / 100;
    const total = sub + tax;

    setInvoice((prev) => ({
      ...prev,
      items: newItems,
      subtotal: sub,
      taxAmount: tax,
      totalAmount: total,
      paymentStatus: "PAID",
    }));
  };

  // Direct handler for total amount - supports clearing 0 on focus
  const handleTotalChange = (val) => {
    if (val === "" || val === null || val === undefined) {
      setInvoice((prev) => ({
        ...prev,
        totalAmount: "",
        subtotal: 0,
        paymentStatus: "PAID",
      }));
      return;
    }
    const total = Number(val);
    setInvoice((prev) => ({
      ...prev,
      totalAmount: isNaN(total) ? "" : total,
      subtotal: isNaN(total) ? 0 : total,
      paymentStatus: "PAID",
    }));
  };

  // Line item manipulation
  const handleItemChange = (index, field, value) => {
    const updated = [...invoice.items];
    const item = { ...updated[index], [field]: value };
    if (field === "quantity" || field === "rate") {
      item.amount = (Number(item.quantity) || 1) * (Number(item.rate) || 0);
    }
    updated[index] = item;
    recalculateFromItems(updated);
  };

  const handleCopyInvoiceNumber = () => {
    if (!invoice?.invoiceNumber) return;
    navigator.clipboard
      .writeText(invoice.invoiceNumber)
      .then(() => toast.success(`Copied ${invoice.invoiceNumber} to clipboard`))
      .catch(() => toast.error("Failed to copy invoice number"));
  };

  const handleAddItem = () => {
    const newItem = {
      id: "item-" + Date.now(),
      title: "New Travel / Legal Service",
      description: "Service details, document processing and legal review.",
      quantity: 1,
      rate: 300,
      amount: 300,
    };
    const updated = [...invoice.items, newItem];
    recalculateFromItems(updated);
    toast.success("Added new line item");
  };

  const handleRemoveItem = (index) => {
    const updated = invoice.items.filter((_, i) => i !== index);
    recalculateFromItems(updated);
    toast.info("Removed line item");
  };

  // ── Package Management Handlers ──
  const handleApplyPreset = (preset) => {
    if (!preset || !Array.isArray(preset.items) || preset.items.length === 0) {
      toast.error("Selected package has no items.");
      return;
    }
    const clonedItems = preset.items.map((it, idx) => ({
      id: "item-" + Date.now() + "-" + idx,
      title: it.title || "Service",
      description: it.description || "",
      quantity: Number(it.quantity) || 1,
      rate: Number(it.rate) || 0,
      amount: (Number(it.quantity) || 1) * (Number(it.rate) || 0),
    }));
    recalculateFromItems(clonedItems);
    toast.success(`Applied package: ${preset.name}`);
  };

  const handleStartCreatePackage = () => {
    setEditingPackage({
      id: "pkg-" + Date.now(),
      name: "",
      items: [
        {
          id: "item-" + Date.now() + "-0",
          title: "",
          description: "",
          quantity: 1,
          rate: 0,
          amount: 0,
        },
      ],
    });
  };

  const handleStartEditPackage = (pkg) => {
    setEditingPackage(JSON.parse(JSON.stringify(pkg)));
  };

  const handlePackageItemChange = (index, field, value) => {
    if (!editingPackage) return;
    const updatedItems = [...editingPackage.items];
    const item = { ...updatedItems[index], [field]: value };
    if (field === "quantity" || field === "rate") {
      item.amount = (Number(item.quantity) || 1) * (Number(item.rate) || 0);
    }
    updatedItems[index] = item;
    setEditingPackage((prev) => ({ ...prev, items: updatedItems }));
  };

  const handlePackageAddItem = () => {
    if (!editingPackage) return;
    const newItem = {
      id: "item-" + Date.now() + "-" + editingPackage.items.length,
      title: "",
      description: "",
      quantity: 1,
      rate: 0,
      amount: 0,
    };
    setEditingPackage((prev) => ({
      ...prev,
      items: [...prev.items, newItem],
    }));
  };

  const handlePackageRemoveItem = (index) => {
    if (!editingPackage || editingPackage.items.length <= 1) return;
    const updatedItems = editingPackage.items.filter((_, i) => i !== index);
    setEditingPackage((prev) => ({ ...prev, items: updatedItems }));
  };

  const handleSavePackage = () => {
    if (!editingPackage) return;
    const trimmedName = (editingPackage.name || "").trim();
    if (!trimmedName) {
      toast.error("Please enter a name for the package.");
      return;
    }
    if (!editingPackage.items || editingPackage.items.length === 0) {
      toast.error("Please add at least one service item to the package.");
      return;
    }
    const cleanedItems = editingPackage.items.map((it, idx) => ({
      id: it.id || "item-" + Date.now() + "-" + idx,
      title: (it.title || "").trim() || `Service Item #${idx + 1}`,
      description: (it.description || "").trim(),
      quantity: Number(it.quantity) || 1,
      rate: Number(it.rate) || 0,
      amount: (Number(it.quantity) || 1) * (Number(it.rate) || 0),
    }));

    const finalPackage = {
      ...editingPackage,
      name: trimmedName,
      items: cleanedItems,
    };

    setPackages((prev) => {
      const existsIndex = prev.findIndex((p) => p.id === finalPackage.id);
      if (existsIndex >= 0) {
        const next = [...prev];
        next[existsIndex] = finalPackage;
        return next;
      }
      return [finalPackage, ...prev];
    });

    toast.success(`Package "${finalPackage.name}" saved!`);
    setEditingPackage(null);
  };

  const handleDeletePackage = (pkgId, pkgName, e) => {
    if (e) e.stopPropagation();
    setConfirmModalState({
      title: "Delete Service Package?",
      description: `Are you sure you want to delete the package "${pkgName}"? This action cannot be undone.`,
      confirmLabel: "Delete Package",
      variant: "danger",
      onConfirm: () => {
        setPackages((prev) => prev.filter((p) => p.id !== pkgId));
        toast.success(`Deleted package: ${pkgName}`);
        if (editingPackage && editingPackage.id === pkgId) {
          setEditingPackage(null);
        }
        setConfirmModalState(null);
      },
    });
  };

  const handleDuplicatePackage = (pkg, e) => {
    if (e) e.stopPropagation();
    const copy = {
      ...JSON.parse(JSON.stringify(pkg)),
      id: "pkg-" + Date.now(),
      name: `${pkg.name} (Copy)`,
    };
    setPackages((prev) => [copy, ...prev]);
    toast.success(`Duplicated "${pkg.name}"`);
  };

  const handleResetDefaultPackages = () => {
    setConfirmModalState({
      title: "Restore Default Packages?",
      description: "Are you sure you want to restore the default packages? Custom packages will be replaced.",
      confirmLabel: "Restore Defaults",
      variant: "warning",
      onConfirm: () => {
        setPackages(DEFAULT_PACKAGES);
        toast.success("Restored default service packages");
        setConfirmModalState(null);
      },
    });
  };

  const handleQuickSaveCurrentAsPackage = () => {
    const trimmed = quickSaveName.trim();
    if (!trimmed) {
      toast.error("Please enter a package name.");
      return;
    }
    if (!invoice.items || invoice.items.length === 0) {
      toast.error("No service items to save.");
      return;
    }
    const newPkg = {
      id: "pkg-" + Date.now(),
      name: trimmed,
      items: invoice.items.map((it, idx) => ({
        id: "item-" + Date.now() + "-" + idx,
        title: (it.title || "").trim() || `Service #${idx + 1}`,
        description: (it.description || "").trim(),
        quantity: Number(it.quantity) || 1,
        rate: Number(it.rate) || 0,
        amount: (Number(it.quantity) || 1) * (Number(it.rate) || 0),
      })),
    };
    setPackages((prev) => [newPkg, ...prev]);
    toast.success(`Saved new package: "${newPkg.name}"`);
    setIsQuickSaveOpen(false);
    setQuickSaveName("");
  };

  const handleCurrencyChange = (currencyCode) => {
    const found = CURRENCIES.find((c) => c.code === currencyCode);
    if (found) {
      setInvoice((prev) => ({
        ...prev,
        currency: found.code,
        currencySymbol: found.symbol,
      }));
    }
  };

  // Dynamic year-aware issue date change
  const handleIssueDateChange = (newDateStr) => {
    const newYear = getYearFromDate(newDateStr);
    const currentSerial = extractSerialNumber(invoice.invoiceNumber);
    const nextInvoiceNumber = formatInvoiceNumber(newYear, currentSerial);

    setInvoice((prev) => ({
      ...prev,
      issueDate: newDateStr,
      invoiceNumber: nextInvoiceNumber,
    }));
  };

  // Sync latest global serial counter across all admins
  const handleSyncSerial = async () => {
    const yr = getYearFromDate(invoice.issueDate);
    setIsSyncing(true);
    try {
      const res = await api.invoices.getNextSerial(yr);
      if (res && res.serial) {
        const nextNum = formatInvoiceNumber(yr, res.serial);
        setInvoice((prev) => ({ ...prev, invoiceNumber: nextNum }));
        toast.success(`Synchronized serial with backend: ${nextNum}`);
      }
    } catch {
      toast.error("Failed to sync serial with backend server");
    } finally {
      setIsSyncing(false);
    }
  };

  // Explicit Save to JSON Database
  const handleSaveJSON = async () => {
    setIsSaving(true);
    const toastId = toast.loading("Saving invoice to JSON database...");
    try {
      // Ensure one-time payment structure is clean
      const payload = {
        ...invoice,
        previouslyCollected: 0,
        amountCollected: invoice.totalAmount,
        amountLeft: 0,
      };
      const res = await api.invoices.save(payload);
      if (res && res.invoice) {
        setInvoice(res.invoice);
        setIsEditingSaved(true);
        loadSavedInvoices();
        toast.success(`Invoice ${res.invoice.invoiceNumber} saved to JSON!`, { id: toastId });
      }
    } catch {
      toast.error("Failed to save invoice to backend JSON database", { id: toastId });
    } finally {
      setIsSaving(false);
    }
  };

  // Load a saved invoice for editing or re-downloading
  const handleLoadSavedInvoice = (savedInv) => {
    const sanitized = {
      ...savedInv,
      previouslyCollected: 0,
      amountCollected: savedInv.totalAmount,
      amountLeft: 0,
      paymentStatus: "PAID",
    };
    setInvoice(sanitized);
    setIsEditingSaved(true);
    setIsHistoryOpen(false);
    toast.success(`Loaded saved invoice ${savedInv.invoiceNumber}`);
  };

  // Start a fresh new invoice with the latest synchronized serial
  const handleStartNewInvoice = async () => {
    const yr = getYearFromDate(invoice.issueDate);
    let serial = extractSerialNumber(invoice.invoiceNumber) + 1;
    try {
      const res = await api.invoices.getNextSerial(yr);
      if (res && res.serial) {
        serial = res.serial;
      }
    } catch {
      // fallback
    }
    const nextNum = formatInvoiceNumber(yr, serial);

    const blank = {
      ...SAMPLE_INVOICE,
      id: undefined,
      invoiceNumber: nextNum,
      issueDate: new Date().toISOString().split("T")[0],
      clientName: "",
      passportNumber: "",
      clientEmail: "",
      clientPhone: "",
      clientAddress: "",
      items: [
        {
          id: "item-1",
          title: "Travel & Visa Legal Service",
          description: "Consultation, application filing, and document processing.",
          quantity: 1,
          rate: 1000,
          amount: 1000,
        },
      ],
      subtotal: 1000,
      taxRate: 0,
      taxAmount: 0,
      totalAmount: 1000,
      paymentMethod: "Bank Wire Transfer",
      paymentStatus: "PAID",
    };
    setInvoice(blank);
    setIsEditingSaved(false);
    toast.info(`Started new invoice: ${nextNum}`);
  };

  // Delete invoice from JSON database
  const handleDeleteSavedInvoice = (id, invNum, e) => {
    if (e) e.stopPropagation();
    setConfirmModalState({
      title: `Delete Invoice ${invNum}?`,
      description: `Are you sure you want to delete invoice ${invNum} from JSON database? This action cannot be undone.`,
      confirmLabel: "Delete Invoice",
      variant: "danger",
      onConfirm: async () => {
        try {
          await api.invoices.delete(id);
          toast.success(`Invoice ${invNum} deleted from JSON`);
          loadSavedInvoices();
          if (invoice.id === id) {
            setIsEditingSaved(false);
          }
        } catch {
          toast.error("Failed to delete invoice");
        } finally {
          setConfirmModalState(null);
        }
      },
    });
  };

  const handleLoadSample = () => {
    const yr = getYearFromDate(invoice.issueDate);
    const currentSerial = extractSerialNumber(invoice.invoiceNumber);
    setInvoice({
      ...SAMPLE_INVOICE,
      issueDate: invoice.issueDate,
      invoiceNumber: formatInvoiceNumber(yr, currentSerial),
    });
    setIsEditingSaved(false);
    toast.success("Loaded luxury travel agency sample data!");
  };

  const handleReset = () => {
    setConfirmModalState({
      title: "Reset Invoice to Blank?",
      description: "Are you sure you want to reset this invoice to a blank template? All unsaved edits will be cleared.",
      confirmLabel: "Reset to Blank",
      variant: "warning",
      onConfirm: () => {
        const yr = getYearFromDate(invoice.issueDate);
        const currentSerial = extractSerialNumber(invoice.invoiceNumber);
        const blank = {
          ...SAMPLE_INVOICE,
          id: undefined,
          issueDate: invoice.issueDate,
          invoiceNumber: formatInvoiceNumber(yr, currentSerial),
          clientName: "",
          passportNumber: "",
          clientEmail: "",
          clientPhone: "",
          clientAddress: "",
          items: [
            {
              id: "item-1",
              title: "Travel & Visa Legal Service",
              description: "Consultation, application filing, and document processing.",
              quantity: 1,
              rate: 1000,
              amount: 1000,
            },
          ],
          subtotal: 1000,
          taxRate: 0,
          taxAmount: 0,
          totalAmount: 1000,
          paymentMethod: "Bank Wire Transfer",
          paymentStatus: "PAID",
        };
        setInvoice(blank);
        setIsEditingSaved(false);
        toast.info("Invoice reset to blank template.");
        setConfirmModalState(null);
      },
    });
  };

  // 1-Click Print using clean print styling
  const handlePrint = () => {
    toast.info("Opening system print dialog...");
    window.print();
  };

  // High-Resolution Crisp PDF Export & Auto-Save to JSON
  const handleDownloadPDF = async () => {
    if (!printSheetRef.current) return;
    setIsExporting(true);
    const toastId = toast.loading("Saving invoice to JSON & generating crisp PDF...");

    // Auto-save full invoice info to backend JSON database
    let savedResponse = null;
    try {
      const payload = {
        ...invoice,
        previouslyCollected: 0,
        amountCollected: invoice.totalAmount,
        amountLeft: 0,
      };
      savedResponse = await api.invoices.save(payload);
      loadSavedInvoices();
    } catch (saveErr) {
      console.warn("Failed to auto-save invoice JSON to backend:", saveErr);
    }

    let wrapper = null;
    try {
      const original = printSheetRef.current;

      // 1. Create an isolated off-screen wrapper on document.body
      wrapper = document.createElement("div");
      wrapper.id = "pdf-isolated-capture-wrapper";
      wrapper.style.position = "fixed";
      wrapper.style.left = "0";
      wrapper.style.top = "0";
      wrapper.style.width = "794px";
      wrapper.style.minHeight = "1123px";
      wrapper.style.zIndex = "-99999";
      wrapper.style.opacity = "1";
      wrapper.style.pointerEvents = "none";
      wrapper.style.overflow = "visible";
      wrapper.style.backgroundColor = "#FFFFFF";

      const clone = original.cloneNode(true);
      clone.id = "luxury-invoice-document-clone";
      clone.style.transform = "none";
      clone.style.webkitTransform = "none";
      clone.style.margin = "0";
      clone.style.boxShadow = "none";
      clone.style.width = "794px";
      clone.style.minHeight = "1123px";
      clone.style.position = "static";

      wrapper.appendChild(clone);
      document.body.appendChild(wrapper);

      // 2. Allow fonts, SVG graphics, and layouts to settle
      await new Promise((resolve) => setTimeout(resolve, 150));

      // 3. Render at true 300 DPI print quality (scale: 3 on unscaled 794px = 2382px width)
      const canvas = await html2canvas(clone, {
        scale: 3,
        useCORS: true,
        allowTaint: false,
        backgroundColor: "#FFFFFF",
        logging: false,
        width: 794,
        height: clone.offsetHeight || 1123,
        windowWidth: 794,
        windowHeight: 1123,
        scrollX: 0,
        scrollY: 0,
      });

      // 4. Generate lossless PNG data for crisp, artifact-free text
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
        compress: true,
      });

      const a4Width = 210;
      const a4Height = 297;
      let renderWidth = a4Width;
      let renderHeight = (canvas.height * renderWidth) / canvas.width;

      // Ensure aspect ratio is strictly preserved with zero vertical distortion
      if (renderHeight > a4Height) {
        const ratio = a4Height / renderHeight;
        renderWidth = renderWidth * ratio;
        renderHeight = a4Height;
        const offsetX = (a4Width - renderWidth) / 2;
        pdf.addImage(imgData, "PNG", offsetX, 0, renderWidth, renderHeight, undefined, "FAST");
      } else {
        pdf.addImage(imgData, "PNG", 0, 0, renderWidth, renderHeight, undefined, "FAST");
      }

      const yr = getYearFromDate(invoice.issueDate);
      const currentInvoiceNum = invoice.invoiceNumber || formatInvoiceNumber(yr, DEFAULT_START_SERIAL);
      pdf.save(`${currentInvoiceNum}_CrossWorld.pdf`);

      // Determine next synchronized serial from backend response
      const nextSerial = savedResponse?.nextSerial || (extractSerialNumber(currentInvoiceNum) + 1);
      const nextInvoiceNumber = savedResponse?.nextInvoiceNumber || formatInvoiceNumber(yr, nextSerial);

      // Save local sequence fallback as well
      localStorage.setItem("cw_invoice_serial_seq", String(nextSerial));

      // Advance to next serial for new invoice or maintain current if editing
      if (!isEditingSaved) {
        setInvoice((prev) => ({
          ...prev,
          id: undefined,
          invoiceNumber: nextInvoiceNumber,
        }));
      }

      toast.success(
        `Invoice ${currentInvoiceNum} saved to JSON & downloaded! Next serial: ${nextInvoiceNumber}`,
        { id: toastId }
      );
    } catch (err) {
      console.error("PDF generation failed:", err);
      toast.error("Failed to generate PDF. You can also click Print to Save as PDF.", {
        id: toastId,
      });
    } finally {
      if (wrapper && document.body.contains(wrapper)) {
        document.body.removeChild(wrapper);
      }
      setIsExporting(false);
    }
  };

  // Keyboard Shortcuts for Invoice Generator (Esc, Ctrl+S, Ctrl+P, H, N, R)
  useEffect(() => {
    const handleKeyDown = (e) => {
      // 1. Escape closes any open modal, drawer, or fullscreen preview
      if (e.key === "Escape") {
        if (isFullscreen) {
          e.preventDefault();
          setIsFullscreen(false);
          return;
        }
        if (isHistoryOpen) {
          e.preventDefault();
          setIsHistoryOpen(false);
          return;
        }
        if (isPackagesModalOpen) {
          e.preventDefault();
          setIsPackagesModalOpen(false);
          return;
        }
        if (isQuickSaveOpen) {
          e.preventDefault();
          setIsQuickSaveOpen(false);
          return;
        }
        return;
      }

      // 2. Ctrl+S / Cmd+S: Quick Save invoice to JSON database
      if ((e.ctrlKey || e.metaKey) && (e.key === "s" || e.key === "S")) {
        e.preventDefault();
        handleSaveJSON();
        return;
      }

      // 3. Ctrl+P / Cmd+P: Quick Print
      if ((e.ctrlKey || e.metaKey) && (e.key === "p" || e.key === "P")) {
        e.preventDefault();
        handlePrint();
        return;
      }

      // 4. Single-key shortcuts (strictly when not typing inside an input)
      const isInput =
        e.target &&
        (e.target.matches?.("input, textarea, select") ||
          e.target.isContentEditable ||
          e.target.getAttribute?.("role") === "textbox");

      if (isInput) return;
      if (e.ctrlKey || e.altKey || e.metaKey) return;

      // 'h' or 'H': Toggle Saved Invoices History archive modal
      if (e.key === "h" || e.key === "H") {
        e.preventDefault();
        setIsHistoryOpen((prev) => !prev);
        return;
      }

      // 'n' or 'N': Start fresh new invoice
      if (e.key === "n" || e.key === "N") {
        e.preventDefault();
        handleStartNewInvoice();
        return;
      }

      // 'r' or 'R': Synchronize serial with backend
      if (e.key === "r" || e.key === "R") {
        e.preventDefault();
        handleSyncSerial();
        return;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    isFullscreen,
    isHistoryOpen,
    isPackagesModalOpen,
    isQuickSaveOpen,
    invoice,
  ]);

  const filteredInvoices = (savedInvoices || []).filter((inv) => {
    if (!historySearch.trim()) return true;
    const q = historySearch.toLowerCase();
    return (
      (inv.clientName && inv.clientName.toLowerCase().includes(q)) ||
      (inv.invoiceNumber && inv.invoiceNumber.toLowerCase().includes(q)) ||
      (inv.passportNumber && inv.passportNumber.toLowerCase().includes(q)) ||
      (inv.destination && inv.destination.toLowerCase().includes(q))
    );
  });

  const filteredPackages = (packages || []).filter((pkg) => {
    if (!packageSearch.trim()) return true;
    const q = packageSearch.toLowerCase();
    const nameMatch = (pkg.name || "").toLowerCase().includes(q);
    const itemMatch = (pkg.items || []).some(
      (it) =>
        (it.title || "").toLowerCase().includes(q) ||
        (it.description || "").toLowerCase().includes(q)
    );
    return nameMatch || itemMatch;
  });

  return (
    <div className={`space-y-6 text-left font-gsc ${isDark ? "text-zinc-100" : "text-zinc-900"}`} dir="ltr">


      {/* Mobile View Toggle */}
      <div className="lg:hidden flex rounded-xl p-1 bg-[#E1E8F5] dark:bg-[#0B1C2F]">
        <button
          onClick={() => setActiveTab("form")}
          className={`flex-1 py-1.5 text-xs font-medium text-center rounded-lg transition ${
            activeTab === "form"
              ? "bg-white dark:bg-[#0E4B82] text-[#1A73E8] dark:text-[#C2E7FF] shadow-none"
              : "text-[#5F6368] dark:text-[#94ADC7] hover:text-[#202124] dark:hover:text-[#E8F0F8]"
          }`}
        >
          Edit Invoice Details
        </button>
        <button
          onClick={() => setActiveTab("preview")}
          className={`flex-1 py-1.5 text-xs font-medium text-center rounded-lg transition ${
            activeTab === "preview"
              ? "bg-white dark:bg-[#0E4B82] text-[#1A73E8] dark:text-[#C2E7FF] shadow-none"
              : "text-[#5F6368] dark:text-[#94ADC7] hover:text-[#202124] dark:hover:text-[#E8F0F8]"
          }`}
        >
          Live Preview
        </button>
      </div>

      {/* ── MAIN CONTENT CONTAINER ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* ══════════════════════════════════════════
            LEFT COLUMN: EDITING CONTROL PANEL
           ══════════════════════════════════════════ */}
        <div
          className={`lg:col-span-5 space-y-5 print:hidden ${
            activeTab === "preview" ? "hidden lg:block" : "block"
          }`}
        >
          {/* Editing Saved Invoice Banner */}
          {isEditingSaved && (
            <div className="bg-amber-50/90 border border-amber-200 rounded-xl p-3 flex items-center justify-between text-xs text-amber-900 shadow-xs">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                <span>
                  Editing saved record: <strong>{invoice.invoiceNumber}</strong>
                </span>
              </div>
              <button
                type="button"
                onClick={handleStartNewInvoice}
                className="text-[11px] font-bold text-amber-900 bg-amber-200/80 hover:bg-amber-300 px-2.5 py-1 rounded-md transition shadow-2xs"
              >
                + New Invoice
              </button>
            </div>
          )}

          {/* ── UNIFIED INVOICE FORM CARD (All sections merged with seamless dividers) ── */}
          <div className={`${themeStyles.card} divide-y divide-gray-100 dark:divide-white/5`}>
            {/* 1. Client & Traveler Details (Moved to top) */}
            <div className="space-y-3.5">
              <div className="flex items-center justify-between pb-1">
                <span className={themeStyles.cardTitle}>
                  Client & Traveler Details
                </span>
              </div>

              <div>
                <label className={themeStyles.label}>
                  Client Full Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={invoice.clientName}
                  onChange={(e) =>
                    setInvoice((prev) => ({ ...prev, clientName: e.target.value }))
                  }
                  className={themeStyles.input}
                  placeholder="e.g. Mohamed Al-Mansoor"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className={themeStyles.label}>
                    Passport / ID No.
                  </label>
                  <input
                    type="text"
                    value={invoice.passportNumber}
                    onChange={(e) =>
                      setInvoice((prev) => ({ ...prev, passportNumber: e.target.value }))
                    }
                    className={themeStyles.inputMono}
                    placeholder="e.g. A12984572"
                  />
                </div>

                <div>
                  <label className={themeStyles.label}>
                    Phone / WhatsApp
                  </label>
                  <input
                    type="text"
                    value={invoice.clientPhone}
                    onChange={(e) =>
                      setInvoice((prev) => ({ ...prev, clientPhone: e.target.value }))
                    }
                    className={themeStyles.input}
                    placeholder="+34 600 000 000"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className={themeStyles.label}>
                    Client Email
                  </label>
                  <input
                    type="email"
                    value={invoice.clientEmail}
                    onChange={(e) =>
                      setInvoice((prev) => ({ ...prev, clientEmail: e.target.value }))
                    }
                    className={themeStyles.input}
                    placeholder="client@example.com"
                  />
                </div>

                <div>
                  <label className={themeStyles.label}>
                    Country / Residence
                  </label>
                  <input
                    type="text"
                    value={invoice.clientAddress}
                    onChange={(e) =>
                      setInvoice((prev) => ({ ...prev, clientAddress: e.target.value }))
                    }
                    className={themeStyles.input}
                    placeholder="e.g. Dubai, UAE"
                  />
                </div>
              </div>
            </div>

            {/* 2. Service Line Items */}
            <div className="pt-6 space-y-3.5">
              <div className="flex items-center justify-between pb-1 flex-wrap gap-2">
                <span className={themeStyles.cardTitle}>
                  Service Line Items
                </span>

                {/* Package Actions: Save Package, Load Package Dropdown, Manage Packages */}
                <div className="flex items-center gap-2 flex-wrap">
                  {/* Quick Save Current Items as Package */}
                  <button
                    type="button"
                    onClick={() => {
                      const fallbackName = invoice.destination
                        ? `${invoice.destination} Package`
                        : "Custom Travel Package";
                      setQuickSaveName(fallbackName);
                      setIsQuickSaveOpen(true);
                    }}
                    title="Save current invoice items as a reusable package"
                    className={themeStyles.btnSecondary}
                  >
                    <BookmarkPlus className="w-3.5 h-3.5 opacity-70" />
                    <span className="hidden sm:inline">Save Package</span>
                  </button>

                  {/* Preset Dropdown */}
                  <div className="relative group">
                    <button
                      type="button"
                      className={themeStyles.btnSecondary}
                    >
                      <Package className="w-3.5 h-3.5 opacity-70" />
                      <span>Load Package</span>
                      <ChevronDown className="w-3 h-3 opacity-60" />
                    </button>
                    <div className={`absolute right-0 mt-1 w-72 rounded-xl shadow-xl py-1.5 hidden group-hover:block group-focus-within:block z-30 border ${
                      isDark ? "bg-[#18181b] border-zinc-800 text-zinc-100" : "bg-white border-zinc-200 text-zinc-700"
                    }`}>
                      <div className={`px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider border-b flex items-center justify-between ${
                        isDark ? "text-zinc-400 border-zinc-800" : "text-zinc-400 border-zinc-100"
                      }`}>
                        <span>Saved Packages ({packages.length})</span>
                        <button
                          type="button"
                          onClick={() => {
                            setIsPackagesModalOpen(true);
                            setEditingPackage(null);
                          }}
                          className={`font-semibold hover:underline ${isDark ? "text-zinc-100" : "text-zinc-900"}`}
                        >
                          Manage
                        </button>
                      </div>
                      <div className="max-h-60 overflow-y-auto py-1">
                        {packages.map((pkg) => {
                          const pkgTotal = (pkg.items || []).reduce(
                            (sum, it) =>
                              sum +
                              (Number(it.amount) ||
                                (Number(it.quantity) || 1) * (Number(it.rate) || 0)),
                            0
                          );
                          return (
                            <button
                              key={pkg.id || pkg.name}
                              type="button"
                              onClick={() => handleApplyPreset(pkg)}
                              className={`w-full text-left px-3 py-2 text-xs font-medium border-b last:border-none flex items-center justify-between gap-2 group/item transition-colors ${
                                isDark
                                  ? "hover:bg-zinc-800/80 text-zinc-300 hover:text-zinc-100 border-zinc-800"
                                  : "hover:bg-zinc-50 text-zinc-700 hover:text-zinc-900 border-zinc-100"
                              }`}
                            >
                              <span className="truncate">
                                {pkg.name}
                              </span>
                              <span className={`text-[11px] font-mono font-semibold shrink-0 ${
                                isDark ? "text-zinc-400" : "text-zinc-500"
                              }`}>
                                {invoice.currencySymbol || "€"}{pkgTotal.toLocaleString()}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                      <div className={`pt-1.5 mt-1 border-t px-2 space-y-1 ${
                        isDark ? "border-zinc-800" : "border-zinc-100"
                      }`}>
                        <button
                          type="button"
                          onClick={() => {
                            const fallbackName = invoice.destination
                              ? `${invoice.destination} Package`
                              : "Custom Travel Package";
                            setQuickSaveName(fallbackName);
                            setIsQuickSaveOpen(true);
                          }}
                          className={`w-full text-left px-2 py-1.5 text-xs rounded-lg font-medium flex items-center gap-2 transition-colors ${
                            isDark ? "text-zinc-300 hover:bg-zinc-800" : "text-zinc-700 hover:bg-zinc-100"
                          }`}
                        >
                          <Plus className="w-3.5 h-3.5 opacity-70" />
                          <span>Save Current Items as Package</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setIsPackagesModalOpen(true);
                            setEditingPackage(null);
                          }}
                          className={`w-full text-left px-2 py-1.5 text-xs rounded-lg font-semibold flex items-center gap-2 transition-colors ${
                            isDark ? "text-zinc-100 hover:bg-zinc-800" : "text-zinc-900 hover:bg-zinc-100"
                          }`}
                        >
                          <Sliders className="w-3.5 h-3.5 opacity-70" />
                          <span>Manage & Edit Packages...</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Direct Manage Button */}
                  <button
                    type="button"
                    onClick={() => {
                      setIsPackagesModalOpen(true);
                      setEditingPackage(null);
                    }}
                    title="Open Saved Packages Manager"
                    className={themeStyles.btnSecondary}
                  >
                    <Sliders className="w-3 h-3 opacity-70" />
                    <span>Manage</span>
                  </button>
                </div>
              </div>

              {/* Items List */}
              <div className="space-y-3">
                {invoice.items.map((item, idx) => (
                  <div
                    key={item.id || idx}
                    className={themeStyles.itemCard}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <input
                        type="text"
                        value={item.title}
                        onChange={(e) => handleItemChange(idx, "title", e.target.value)}
                        placeholder="Service Title"
                        className={`${themeStyles.input} font-semibold`}
                      />
                      {invoice.items.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(idx)}
                          className={`p-1.5 rounded-lg transition-colors ${
                            isDark
                              ? "text-zinc-400 hover:text-rose-400 hover:bg-rose-950/40"
                              : "text-zinc-400 hover:text-rose-600 hover:bg-rose-50"
                          }`}
                          title="Remove item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    <textarea
                      value={item.description}
                      onChange={(e) => handleItemChange(idx, "description", e.target.value)}
                      placeholder="Service scope / description details..."
                      rows={2}
                      className={themeStyles.textarea}
                    />

                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <span className={`text-[11px] block mb-1 font-medium ${isDark ? "text-zinc-400" : "text-zinc-500"}`}>
                          Quantity
                        </span>
                        <input
                          type="number"
                          min="1"
                          value={item.quantity}
                          onChange={(e) => handleItemChange(idx, "quantity", e.target.value)}
                          className={`${themeStyles.input} text-center`}
                        />
                      </div>
                      <div>
                        <span className={`text-[11px] block mb-1 font-medium ${isDark ? "text-zinc-400" : "text-zinc-500"}`}>
                          Rate ({invoice.currencySymbol})
                        </span>
                        <input
                          type="number"
                          min="0"
                          step="any"
                          value={item.rate}
                          onChange={(e) => handleItemChange(idx, "rate", e.target.value)}
                          className={`${themeStyles.inputMono} text-right`}
                        />
                      </div>
                      <div>
                        <span className={`text-[11px] block mb-1 font-medium ${isDark ? "text-zinc-400" : "text-zinc-500"}`}>
                          Total ({invoice.currencySymbol})
                        </span>
                        <div className={`w-full px-2.5 py-2 rounded-lg border-0 text-xs font-bold text-right font-mono ${
                          isDark
                            ? "bg-[#081726] text-zinc-100"
                            : "bg-zinc-100 text-zinc-800"
                        }`}>
                          {Number(item.amount || 0).toLocaleString()}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={handleAddItem}
                  className={`w-full py-2 border border-dashed rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 transition-colors ${
                    isDark
                      ? "border-zinc-700 hover:border-zinc-600 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/60"
                      : "border-zinc-300 hover:border-zinc-400 text-zinc-600 hover:text-zinc-900 hover:bg-zinc-50"
                  }`}
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Custom Service Item
                </button>
              </div>
            </div>

            {/* 3. Invoice Serial & Payment Method (Moved to bottom!) */}
            <div className="pt-6 space-y-3.5">
              <div className="flex items-center justify-between pb-1">
                <span className={themeStyles.cardTitle}>
                  Invoice Serial & Payment Method
                </span>
                <span className={themeStyles.badgeMuted}>
                  Single Settlement
                </span>
              </div>

              {/* Total Amount & Currency */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className={themeStyles.label}>
                    Total Amount ({invoice.currencySymbol})
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={invoice.totalAmount === 0 ? "" : invoice.totalAmount}
                    onFocus={(e) => {
                      if (Number(invoice.totalAmount) === 0) {
                        handleTotalChange("");
                      }
                      e.target.select();
                    }}
                    onBlur={() => {
                      if (invoice.totalAmount === "") {
                        handleTotalChange(0);
                      }
                    }}
                    onChange={(e) => handleTotalChange(e.target.value)}
                    className={themeStyles.inputBoldMono}
                    placeholder="0.00"
                  />
                </div>

                <div>
                  <AdminDropdown
                    label="Currency"
                    options={CURRENCIES.map((c) => ({ value: c.code, label: c.label }))}
                    value={invoice.currency}
                    onChange={(val) => handleCurrencyChange(val)}
                    size="sm"
                  />
                </div>
              </div>

              {/* Payment Method & Payment Status */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <AdminDropdown
                    label="Payment Method"
                    options={PAYMENT_METHODS.map((m) => ({ value: m, label: m }))}
                    value={invoice.paymentMethod}
                    onChange={(val) =>
                      setInvoice((prev) => ({ ...prev, paymentMethod: val }))
                    }
                    size="sm"
                  />
                </div>

                <div>
                  <label className={themeStyles.label}>
                    Payment Status
                  </label>
                  <div className="pt-0.5">
                    <AdminDropdown
                      variant="pill"
                      size="sm"
                      value={invoice.paymentStatus || "PAID"}
                      options={[
                        { value: "PAID", label: "PAID IN FULL" },
                        { value: "PENDING", label: "PENDING" },
                      ]}
                      onChange={(val) => setInvoice((prev) => ({ ...prev, paymentStatus: val }))}
                    />
                  </div>
                </div>
              </div>

              {/* Invoice Serial (Compact Integrated Actions) & Issue Date */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className={themeStyles.label}>
                    Invoice Serial
                  </label>
                  <div className="relative flex items-center">
                    <input
                      type="text"
                      value={invoice.invoiceNumber}
                      readOnly
                      disabled
                      className={`w-full pl-3 pr-20 py-2 select-none cursor-not-allowed rounded-lg text-xs font-mono font-bold outline-none border-0 ${
                        isDark
                          ? "bg-[#081726] text-[#E8F0F8]"
                          : "bg-gray-100 text-[#202124]"
                      }`}
                      title="Invoice serial number is synchronized across all admins and locked from manual editing."
                    />
                    <div className="absolute right-1.5 flex items-center gap-0.5">
                      <span
                        title="Locked from manual editing"
                        className="p-1 text-[#5F6368] dark:text-[#94ADC7] opacity-70 select-none"
                      >
                        <Lock className="w-3.5 h-3.5" />
                      </span>
                      <button
                        type="button"
                        onClick={handleCopyInvoiceNumber}
                        title="Copy invoice serial"
                        className="p-1 rounded text-[#5F6368] dark:text-[#94ADC7] hover:text-[#202124] dark:hover:text-[#E8F0F8] hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={handleSyncSerial}
                        disabled={isSyncing}
                        title="Sync latest synchronized serial across all admins"
                        className="p-1 rounded text-[#5F6368] dark:text-[#94ADC7] hover:text-[#202124] dark:hover:text-[#E8F0F8] hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer disabled:opacity-40"
                      >
                        <RotateCcw className={`w-3.5 h-3.5 ${isSyncing ? "animate-spin text-[#1A73E8] dark:text-[#8AB4F8]" : ""}`} />
                      </button>
                    </div>
                  </div>
                </div>

                <div>
                  <label className={`${themeStyles.label} flex items-center justify-between`}>
                    <span>Issue Date</span>
                    <span className={`${themeStyles.subtext} font-normal hidden sm:inline`}>
                      (Auto-syncs serial year)
                    </span>
                  </label>
                  <input
                    type="date"
                    value={invoice.issueDate}
                    onChange={(e) => handleIssueDateChange(e.target.value)}
                    className={themeStyles.input}
                  />
                </div>
              </div>
            </div>

            {/* 4. Notes & Terms */}
            <div className="pt-6 space-y-3.5">
              <div className="flex items-center justify-between pb-1">
                <span className={themeStyles.cardTitle}>
                  Notes & Terms
                </span>
              </div>

              <div>
                <label className={themeStyles.label}>
                  Client Notes / Payment Terms
                </label>
                <textarea
                  value={invoice.notes}
                  onChange={(e) => setInvoice((prev) => ({ ...prev, notes: e.target.value }))}
                  rows={3}
                  className={themeStyles.textarea}
                  placeholder="Notes or terms to appear on the invoice..."
                />
              </div>
            </div>
          </div>
        </div>

        {/* ══════════════════════════════════════════
            RIGHT COLUMN: LIVE WYSIWYG LUXURY PREVIEW
           ══════════════════════════════════════════ */}
        <div
          className={`lg:col-span-7 flex flex-col items-center justify-start sticky top-20 ${
            activeTab === "form" ? "hidden lg:flex" : "flex"
          }`}
        >
          {/* Document Toolbar: Zoom controls & Fullscreen */}
          <div className={`w-full flex flex-wrap items-center justify-between gap-2 mb-2 px-3 py-2 rounded-xl border print:hidden transition-colors ${
            isDark
              ? "bg-[#0B1C2F] border-zinc-800 text-zinc-100 shadow-[0_1px_3px_rgba(0,0,0,0.3)]"
              : "bg-white border-zinc-200/90 text-zinc-800 shadow-sm"
          }`}>
            <div className="flex items-center gap-2">
              <span className={`text-xs font-bold ${isDark ? "text-zinc-100" : "text-zinc-800"}`}>
                Official Invoice Preview
              </span>
              <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                One-Time Payment Only
              </span>
            </div>

            {/* Interactive Zoom Bar */}
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.4, Number((z - 0.08).toFixed(2))))}
                className={`p-1 rounded transition-colors ${
                  isDark ? "text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800" : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                }`}
                title="Zoom Out"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className={`text-xs font-mono font-bold w-11 text-center ${
                isDark ? "text-zinc-200" : "text-slate-700"
              }`}>
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(1.3, Number((z + 0.08).toFixed(2))))}
                className={`p-1 rounded transition-colors ${
                  isDark ? "text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800" : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                }`}
                title="Zoom In"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>

              <div className={`h-4 w-px mx-1 ${isDark ? "bg-zinc-800" : "bg-slate-200"}`} />

              <button
                type="button"
                onClick={() => setZoom(0.65)}
                className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase transition ${
                  zoom === 0.65
                    ? isDark ? "bg-zinc-100 text-zinc-950 font-bold" : "bg-slate-900 text-white"
                    : isDark ? "bg-zinc-800 text-zinc-300 hover:bg-zinc-700" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
                title="Fit whole A4 sheet on screen"
              >
                Fit Page
              </button>

              <button
                type="button"
                onClick={() => setZoom(0.85)}
                className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase transition ${
                  zoom === 0.85
                    ? isDark ? "bg-zinc-100 text-zinc-950 font-bold" : "bg-slate-900 text-white"
                    : isDark ? "bg-zinc-800 text-zinc-300 hover:bg-zinc-700" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
                title="Fit width of column"
              >
                Fit Width
              </button>

              <button
                type="button"
                onClick={() => setZoom(1.0)}
                className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase transition ${
                  zoom === 1.0
                    ? isDark ? "bg-zinc-100 text-zinc-950 font-bold" : "bg-slate-900 text-white"
                    : isDark ? "bg-zinc-800 text-zinc-300 hover:bg-zinc-700" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
                title="Actual 100% size"
              >
                100%
              </button>

              <div className={`h-4 w-px mx-1 ${isDark ? "bg-zinc-800" : "bg-slate-200"}`} />

              <button
                type="button"
                onClick={() => setIsFullscreen(true)}
                className={`p-1 rounded transition-colors ${
                  isDark ? "text-zinc-300 hover:text-zinc-100 hover:bg-zinc-800" : "text-slate-700 hover:text-slate-900 hover:bg-slate-100"
                }`}
                title="Expand to Fullscreen"
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Document Canvas Stage */}
          <div className={`w-full p-4 sm:p-6 rounded-lg border flex justify-center items-start overflow-auto max-h-[calc(100vh-140px)] transition-colors ${
            isDark
              ? "bg-[#06111D] border-zinc-800/90 shadow-xl"
              : "bg-slate-300/40 border-slate-300/70 shadow-inner"
          }`}>
            <div
              className="transition-all duration-150 flex-shrink-0 relative shadow-xl rounded-sm"
              style={{
                width: `${A4_WIDTH_PX * zoom}px`,
                height: `${A4_HEIGHT_PX * zoom}px`,
              }}
            >
              <div
                style={{
                  transform: `scale(${zoom})`,
                  transformOrigin: "top left",
                  width: `${A4_WIDTH_PX}px`,
                  minHeight: `${A4_HEIGHT_PX}px`,
                }}
                className="absolute top-0 left-0"
              >
                <LuxuryInvoiceSheet invoice={invoice} printRef={printSheetRef} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── BOTTOM ACTION BAR CARD (Moved from top to bottom with Action Dropdown with select options) ── */}
      <div className={`rounded-xl px-4 sm:px-5 py-3 sm:py-3.5 flex flex-wrap items-center justify-between gap-3 sm:gap-4 print:hidden transition-all duration-150 border-0 shadow-none ${
        isDark
          ? "bg-[#0F2136] text-zinc-100"
          : "bg-white text-zinc-900"
      }`}>
        {/* Payment Type Selection */}
        <div className="flex items-center gap-2.5">
          <AdminDropdown
            variant="pill"
            size="xs"
            value={invoice.paymentType || "One-Time Payment Only"}
            options={[
              { value: "One-Time Payment Only", label: "One-Time Payment Only" },
              { value: "Full Settlement", label: "Full Settlement" },
            ]}
            onChange={(val) => setInvoice((prev) => ({ ...prev, paymentType: val }))}
          />
        </div>

        {/* Action Dropdown Menu & Primary Download Button */}
        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Action Dropdown Button with Select Options */}
          <div className="relative" ref={actionMenuRef}>
            <button
              type="button"
              onClick={() => setActionMenuOpen((prev) => !prev)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition cursor-pointer select-none border-0 ${
                isDark
                  ? "bg-[#162C46] hover:bg-[#213D5D] text-[#E8F0F8]"
                  : "bg-[#F0F4F9] hover:bg-[#E8F0FE] text-[#202124]"
              }`}
              title="More invoice actions"
            >
              <Sliders className="w-3.5 h-3.5 text-[#1A73E8] dark:text-[#8AB4F8]" />
              <span>Actions</span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-[#5F6368] dark:text-[#94ADC7] transition-transform duration-200 ${
                  actionMenuOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {actionMenuOpen && (
              <div
                className={`absolute right-0 bottom-full mb-2 w-64 rounded-xl py-1.5 z-50 border-0 shadow-2xl font-gsc divide-y divide-gray-100 dark:divide-white/5 animate-in fade-in zoom-in-95 duration-150 ${
                  isDark ? "bg-[#162C46] text-[#E8F0F8]" : "bg-white text-[#081726]"
                }`}
              >
                <div className="p-1 space-y-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      setActionMenuOpen(false);
                      handleDownloadPDF();
                    }}
                    disabled={isExporting}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold flex items-center justify-between gap-2.5 transition-colors cursor-pointer ${
                      isDark ? "hover:bg-[#213D5D] text-[#8AB4F8]" : "hover:bg-[#E8F0FE] text-[#1A73E8]"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Download className="w-4 h-4 shrink-0" />
                      <span>Download PDF</span>
                    </div>
                    <span className="text-[10px] uppercase font-mono tracking-wider opacity-60">
                      Export
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setActionMenuOpen(false);
                      handleSaveJSON();
                    }}
                    disabled={isSaving}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium flex items-center justify-between gap-2.5 transition-colors cursor-pointer ${
                      isDark ? "hover:bg-[#213D5D] text-[#E8F0F8]" : "hover:bg-[#F0F4F9] text-[#081726]"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Save className="w-4 h-4 text-emerald-500 shrink-0" />
                      <span>Save to Database</span>
                    </div>
                    <span className="text-[10px] font-mono opacity-50">Ctrl+S</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setActionMenuOpen(false);
                      setIsHistoryOpen(true);
                      loadSavedInvoices();
                    }}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium flex items-center justify-between gap-2.5 transition-colors cursor-pointer ${
                      isDark ? "hover:bg-[#213D5D] text-[#E8F0F8]" : "hover:bg-[#F0F4F9] text-[#081726]"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <FileText className="w-4 h-4 text-[#1A73E8] dark:text-[#8AB4F8] shrink-0" />
                      <span>Saved Invoices Archive</span>
                    </div>
                    <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded font-semibold ${
                      isDark ? "bg-[#0F2136] text-[#B9CBE0]" : "bg-[#E8F0FE] text-[#1A73E8]"
                    }`}>
                      {savedInvoices.length}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setActionMenuOpen(false);
                      handlePrint();
                    }}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium flex items-center justify-between gap-2.5 transition-colors cursor-pointer ${
                      isDark ? "hover:bg-[#213D5D] text-[#E8F0F8]" : "hover:bg-[#F0F4F9] text-[#081726]"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Printer className="w-4 h-4 text-purple-500 shrink-0" />
                      <span>Print Invoice</span>
                    </div>
                    <span className="text-[10px] font-mono opacity-50">Ctrl+P</span>
                  </button>
                </div>

                <div className="p-1 space-y-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      setActionMenuOpen(false);
                      handleLoadSample();
                    }}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium flex items-center gap-2.5 transition-colors cursor-pointer ${
                      isDark ? "hover:bg-[#213D5D] text-[#E8F0F8]" : "hover:bg-[#F0F4F9] text-[#081726]"
                    }`}
                  >
                    <RotateCcw className="w-4 h-4 text-amber-500 shrink-0" />
                    <span>Load Sample Data</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setActionMenuOpen(false);
                      handleReset();
                    }}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium flex items-center gap-2.5 transition-colors cursor-pointer ${
                      isDark ? "hover:bg-rose-950/40 text-rose-400" : "hover:bg-rose-50 text-rose-600"
                    }`}
                  >
                    <Trash2 className="w-4 h-4 shrink-0" />
                    <span>Reset to Blank</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Primary Quick Download Button */}
          <AdminButton
            variant="primary"
            onClick={handleDownloadPDF}
            disabled={isExporting}
            loading={isExporting}
            title="Download official PDF invoice"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{isExporting ? "Exporting..." : "Download PDF"}</span>
          </AdminButton>
        </div>
      </div>

      {/* ── FULLSCREEN PREVIEW MODAL ── */}
      {isFullscreen &&
        createPortal(
          <div className="fixed inset-0 top-0 left-0 w-screen h-screen z-[9999] bg-slate-950/80 backdrop-blur-md flex flex-col p-4 sm:p-6 animate-in fade-in duration-200 print:hidden">
            <div className="flex justify-between items-center mb-3 text-white max-w-5xl mx-auto w-full">
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm">Official Invoice Preview (One-Time Payment)</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrint}
                  className="px-3 py-1 bg-white/10 hover:bg-white/20 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print
                </button>
                <button
                  type="button"
                  onClick={handleDownloadPDF}
                  className="px-3 py-1 bg-[#D4AF37] hover:bg-[#C5A880] text-slate-900 rounded-lg text-xs font-bold flex items-center gap-1.5 transition"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download PDF
                </button>
                <button
                  type="button"
                  onClick={() => setIsFullscreen(false)}
                  className="p-1.5 bg-white/10 hover:bg-white/20 text-white rounded-lg transition"
                  title="Close Fullscreen"
                >
                  <Minimize2 className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-auto flex justify-center items-start py-4">
              <div className="shadow-2xl">
                <LuxuryInvoiceSheet invoice={invoice} />
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* ── SAVED INVOICES (JSON ARCHIVE) MODAL ── */}
      {isHistoryOpen &&
        createPortal(
          <div
            className={`fixed inset-0 top-0 left-0 w-screen h-screen z-[9999] overflow-hidden flex items-center justify-center p-4 print:hidden admin-scope font-gsc animate-in fade-in duration-150 ${
              isDark ? "bg-black/70 backdrop-blur-xs" : "bg-black/40 backdrop-blur-xs"
            }`}
            onClick={() => setIsHistoryOpen(false)}
          >
            <div
              className={`w-full max-w-3xl rounded-lg border-0 shadow-none flex flex-col max-h-[85vh] overflow-hidden ${
                isDark
                  ? "bg-[#081726] text-zinc-100"
                  : "bg-white text-zinc-900"
              }`}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="px-6 py-4 border-b border-[#F0F4F9] dark:border-[#0F2136] bg-[#F8FAFD] dark:bg-[#0B1C2F] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center shadow-xs ${
                  isDark ? "bg-zinc-800 text-zinc-100" : "bg-slate-900 text-white"
                }`}>
                  <FileText className="w-4 h-4 text-[#D4AF37]" />
                </div>
                <div>
                  <h3 className={`text-base font-bold flex items-center gap-2 ${
                    isDark ? "text-zinc-100" : "text-slate-900"
                  }`}>
                    <span>Saved Invoices (JSON Archive)</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                      isDark ? "bg-[#0F2136] text-zinc-300" : "bg-[#F0F4F9] text-slate-700"
                    }`}>
                      {savedInvoices.length}
                    </span>
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsHistoryOpen(false)}
                className={`p-2 rounded-xl transition ${
                  isDark ? "text-zinc-400 hover:text-zinc-100 hover:bg-[#0F2136]" : "text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                }`}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Search Filter Bar */}
            <div className="px-6 py-3 border-b border-[#F0F4F9] dark:border-[#0F2136] bg-white dark:bg-[#081726]">
              <div className="relative">
                <Search className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 ${
                  isDark ? "text-zinc-500" : "text-slate-400"
                }`} />
                <input
                  type="text"
                  placeholder="Search by client name, serial (e.g. CW2026INV190), passport, or destination..."
                  value={historySearch}
                  onChange={(e) => setHistorySearch(e.target.value)}
                  className={`w-full pl-9 pr-8 py-2 rounded-xl text-xs outline-none transition border-0 ${
                    isDark
                      ? "bg-[#162C46] text-[#E8F0F8] placeholder:text-[#94ADC7]"
                      : "bg-[#F0F4F9] text-slate-800"
                  }`}
                />
                {historySearch && (
                  <button
                    type="button"
                    onClick={() => setHistorySearch("")}
                    className={`absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 ${
                      isDark ? "text-zinc-400 hover:text-zinc-200" : "text-slate-400 hover:text-slate-600"
                    }`}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Invoices List */}
            <div className={`flex-1 overflow-y-auto p-6 space-y-3 ${
              isDark ? "bg-[#06111D]" : "bg-[#F0F4F9]"
            }`}>
              {isLoadingHistory ? (
                <div className={`py-12 text-center ${isDark ? "text-zinc-500" : "text-slate-400"}`}>
                  <RotateCcw className={`w-8 h-8 mx-auto mb-2 animate-spin ${isDark ? "text-zinc-300" : "text-slate-800"}`} />
                  <p className={`text-xs font-semibold ${isDark ? "text-zinc-300" : "text-slate-600"}`}>Loading saved JSON invoices...</p>
                </div>
              ) : filteredInvoices.length === 0 ? (
                <div className={`py-12 text-center ${isDark ? "text-zinc-500" : "text-slate-400"}`}>
                  <FolderOpen className={`w-10 h-10 mx-auto mb-2 ${isDark ? "text-zinc-700" : "text-slate-300"}`} />
                  <p className={`text-sm font-semibold ${isDark ? "text-zinc-300" : "text-slate-600"}`}>
                    {historySearch ? "No matching invoices found" : "No saved invoices in database yet"}
                  </p>
                  <p className={`text-xs mt-1 max-w-sm mx-auto ${isDark ? "text-zinc-500" : "text-slate-400"}`}>
                    {historySearch
                      ? "Try searching for a different name, invoice serial, or passport number."
                      : "Every time an invoice is downloaded as PDF, its full JSON payload is automatically preserved here."}
                  </p>
                </div>
              ) : (
                filteredInvoices.map((inv) => (
                  <div
                    key={inv.id || inv.invoiceNumber}
                    className={`rounded-lg p-4 transition-all duration-150 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-0 shadow-none ${
                      isDark
                        ? "bg-[#081726]"
                        : "bg-white"
                    }`}
                  >
                    <div className="space-y-1.5 flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`font-mono font-semibold text-xs px-2 py-0.5 rounded ${
                          isDark
                            ? "text-zinc-200 bg-[#0F2136]"
                            : "text-slate-900 bg-[#F0F4F9]"
                        }`}>
                          {inv.invoiceNumber}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${
                            isDark
                              ? (inv.paymentStatus || "").includes("PAID")
                                ? "bg-emerald-950/60 text-emerald-400"
                                : "bg-amber-950/60 text-amber-400"
                              : (inv.paymentStatus || "").includes("PAID")
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-amber-50 text-amber-700"
                          }`}
                        >
                          {inv.paymentStatus || "PAID IN FULL"}
                        </span>
                        <span className={`text-[11px] flex items-center gap-1 ${
                          isDark ? "text-zinc-500" : "text-slate-400"
                        }`}>
                          <Calendar className={`w-3 h-3 ${isDark ? "text-zinc-600" : "text-slate-300"}`} />
                          {inv.issueDate}
                        </span>
                      </div>

                      <h4 className={`text-sm font-bold truncate ${
                        isDark ? "text-zinc-100" : "text-slate-900"
                      }`}>
                        {inv.clientName || "Valued Client"}
                      </h4>

                      <div className={`flex items-center gap-3 text-xs flex-wrap ${
                        isDark ? "text-zinc-400" : "text-slate-500"
                      }`}>
                        {inv.passportNumber && (
                          <span>
                            Passport: <strong className={`font-mono ${isDark ? "text-zinc-300" : "text-slate-700"}`}>{inv.passportNumber}</strong>
                          </span>
                        )}
                        <span>
                          Total Paid: <strong className={`font-mono ${isDark ? "text-zinc-200" : "text-slate-800"}`}>{inv.currencySymbol || "€"}{Number(inv.totalAmount || 0).toLocaleString()}</strong>
                        </span>
                        <span className={`text-[11px] font-medium ${isDark ? "text-emerald-400" : "text-emerald-700"}`}>
                          • One-Time Settlement
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                      <button
                        type="button"
                        onClick={() => handleLoadSavedInvoice(inv)}
                        className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition flex items-center gap-1.5 ${
                          isDark
                            ? "bg-[#0F2136] text-zinc-100 hover:bg-[#162C46]"
                            : "bg-[#1A73E8] hover:bg-[#1557B0] text-white"
                        }`}
                      >
                        <Sliders className="w-3 h-3" />
                        <span>Edit / Re-download</span>
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigator.clipboard
                            .writeText(inv.invoiceNumber)
                            .then(() => toast.success(`Copied ${inv.invoiceNumber} to clipboard`))
                            .catch(() => toast.error("Failed to copy invoice number"));
                        }}
                        title="Copy invoice number"
                        className={`p-1.5 rounded-lg transition ${
                          isDark
                            ? "text-zinc-400 hover:text-zinc-200 hover:bg-[#0F2136]"
                            : "text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                        }`}
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => handleDeleteSavedInvoice(inv.id, inv.invoiceNumber, e)}
                        title="Delete from JSON archive"
                        className={`p-1.5 rounded-lg transition ${
                          isDark
                            ? "text-zinc-400 hover:text-rose-400 hover:bg-rose-950/30"
                            : "text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                        }`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            <div className="px-6 py-3 border-t border-[#F0F4F9] dark:border-[#0F2136] bg-[#F8FAFD] dark:bg-[#0B1C2F] flex items-center justify-between text-xs text-[#5F6368] dark:text-[#94ADC7]">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                Synchronized JSON Database (<code className={`px-1 py-0.2 rounded font-mono text-[11px] ${
                  isDark ? "bg-[#0F2136] text-zinc-300" : "bg-[#F0F4F9] text-slate-700"
                }`}>backend/db/data.json</code>)
              </span>
              <button
                type="button"
                onClick={() => setIsHistoryOpen(false)}
                className={`px-4 py-1.5 text-xs font-semibold rounded-lg transition ${
                  isDark ? "text-zinc-300 hover:bg-[#0F2136] hover:text-zinc-100" : "text-slate-700 hover:bg-slate-100"
                }`}
              >
                Close
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* ── SAVED PACKAGES MANAGER MODAL ── */}
      {isPackagesModalOpen &&
        createPortal(
          <div
            className={`fixed inset-0 top-0 left-0 w-screen h-screen z-[9999] backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 overflow-y-auto admin-scope font-gsc animate-in fade-in duration-150 ${
              isDark ? "bg-black/70" : "bg-black/40"
            }`}
            onClick={(e) => {
              if (e.target === e.currentTarget) setIsPackagesModalOpen(false);
            }}
          >
            <div
              className={`rounded-lg border-0 shadow-none w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150 ${
                isDark ? "bg-[#081726] text-zinc-100" : "bg-white text-zinc-900"
              }`}
              onClick={(e) => e.stopPropagation()}
            >
              {/* ── MODE 1: EDITING / CREATING PACKAGE ── */}
            {editingPackage ? (
              <>
                {/* Header */}
                <div className="px-5 py-3.5 border-b border-[#F0F4F9] dark:border-[#0F2136] bg-[#F8FAFD] dark:bg-[#0B1C2F] flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingPackage(null)}
                      className={`p-1 rounded-md transition mr-0.5 ${
                        isDark ? "text-zinc-400 hover:text-zinc-200 hover:bg-[#0F2136]" : "text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                      }`}
                      title="Back to package list"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <h3 className={`text-xs font-bold uppercase tracking-wider ${
                      isDark ? "text-zinc-200" : "text-slate-800"
                    }`}>
                      {packages.some((p) => p.id === editingPackage.id)
                        ? "Edit Package"
                        : "New Package"}
                    </h3>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingPackage(null)}
                      className={`px-2.5 py-1 text-xs font-medium rounded-lg transition ${
                        isDark ? "text-zinc-400 hover:text-zinc-200 hover:bg-[#0F2136]" : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                      }`}
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleSavePackage}
                      className="px-3.5 py-1.5 text-xs font-semibold rounded-lg transition flex items-center gap-1.5 bg-[#1A73E8] hover:bg-[#1557B0] text-white"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>Save Package</span>
                    </button>
                  </div>
                </div>

                {/* Form Body */}
                <div className={`flex-1 overflow-y-auto p-5 space-y-4 ${
                  isDark ? "bg-[#06111D]" : "bg-[#F0F4F9]"
                }`}>
                  {/* Package Name */}
                  <div className="bg-white dark:bg-[#081726] p-4 rounded-lg">
                    <label className={`text-xs font-semibold block mb-1 ${
                      isDark ? "text-zinc-300" : "text-slate-700"
                    }`}>
                      Package Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={editingPackage.name}
                      onChange={(e) =>
                        setEditingPackage((prev) => ({ ...prev, name: e.target.value }))
                      }
                      placeholder="e.g. Schengen Visa & Flight Verification Dossier"
                      className={`w-full px-3 py-2 rounded-xl border-0 text-xs font-semibold outline-none transition ${
                        isDark
                          ? "bg-[#0F2136] text-zinc-100 placeholder:text-zinc-500"
                          : "bg-[#F0F4F9] text-slate-900"
                      }`}
                    />
                  </div>

                  {/* Service Items */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between pt-1">
                      <span className={`text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 ${
                        isDark ? "text-zinc-300" : "text-slate-700"
                      }`}>
                        <CreditCard className={`w-3.5 h-3.5 ${isDark ? "text-zinc-500" : "text-slate-400"}`} />
                        Service Items ({editingPackage.items.length})
                      </span>
                      <span className={`text-xs font-mono font-bold ${
                        isDark ? "text-zinc-200" : "text-slate-800"
                      }`}>
                        Total: {invoice.currencySymbol || "€"}
                        {editingPackage.items
                          .reduce((sum, it) => sum + (Number(it.amount) || 0), 0)
                          .toLocaleString()}
                      </span>
                    </div>

                    {editingPackage.items.map((item, idx) => (
                      <div
                        key={item.id || idx}
                        className={`p-4 rounded-lg space-y-2.5 border-0 shadow-none ${
                          isDark ? "bg-[#081726]" : "bg-white"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <input
                            type="text"
                            value={item.title}
                            onChange={(e) => handlePackageItemChange(idx, "title", e.target.value)}
                            placeholder="Service Title"
                            className={`w-full px-2.5 py-1.5 rounded-xl border-0 text-xs font-semibold outline-none transition ${
                              isDark
                                ? "bg-[#0F2136] text-zinc-100"
                                : "bg-[#F0F4F9] text-slate-900"
                            }`}
                          />
                          {editingPackage.items.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handlePackageRemoveItem(idx)}
                              className={`p-1 rounded-md transition ${
                                isDark ? "text-zinc-500 hover:text-rose-400 hover:bg-rose-950/30" : "text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                              }`}
                              title="Remove service"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>

                        <textarea
                          value={item.description}
                          onChange={(e) => handlePackageItemChange(idx, "description", e.target.value)}
                          placeholder="Description details..."
                          rows={2}
                          className={`w-full px-2.5 py-1.5 rounded-xl border-0 text-xs outline-none transition resize-none ${
                            isDark
                              ? "bg-[#0F2136] text-zinc-300"
                              : "bg-[#F0F4F9] text-slate-600"
                          }`}
                        />

                        <div className="grid grid-cols-3 gap-2">
                          <div>
                            <span className={`text-[10px] block mb-0.5 ${isDark ? "text-zinc-400" : "text-slate-500"}`}>Quantity</span>
                            <input
                              type="number"
                              min="1"
                              value={item.quantity}
                              onChange={(e) => handlePackageItemChange(idx, "quantity", e.target.value)}
                              className={`w-full px-2 py-1 rounded-xl border-0 text-xs font-mono outline-none transition ${
                                isDark
                                  ? "bg-[#0F2136] text-zinc-200"
                                  : "bg-[#F0F4F9] text-slate-800"
                              }`}
                            />
                          </div>
                          <div>
                            <span className={`text-[10px] block mb-0.5 ${isDark ? "text-zinc-400" : "text-slate-500"}`}>Rate ({invoice.currencySymbol || "€"})</span>
                            <input
                              type="number"
                              min="0"
                              value={item.rate}
                              onChange={(e) => handlePackageItemChange(idx, "rate", e.target.value)}
                              className={`w-full px-2 py-1 rounded-xl border-0 text-xs font-mono outline-none transition ${
                                isDark
                                  ? "bg-[#0F2136] text-zinc-200"
                                  : "bg-[#F0F4F9] text-slate-800"
                              }`}
                            />
                          </div>
                          <div>
                            <span className={`text-[10px] block mb-0.5 ${isDark ? "text-zinc-400" : "text-slate-500"}`}>Line Total</span>
                            <div className={`w-full px-2 py-1 rounded-xl text-xs font-mono font-bold ${
                              isDark
                                ? "bg-[#0F2136] text-zinc-200"
                                : "bg-[#F0F4F9] text-slate-800"
                            }`}>
                              {invoice.currencySymbol || "€"}{(Number(item.amount) || 0).toLocaleString()}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}

                    <button
                      type="button"
                      onClick={handlePackageAddItem}
                      className={`w-full py-2.5 rounded-xl text-xs font-medium flex items-center justify-center gap-1.5 transition ${
                        isDark
                          ? "bg-[#081726] hover:bg-[#0F2136] text-zinc-300"
                          : "bg-white hover:bg-[#F8FAFD] text-slate-700"
                      }`}
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add Service Item
                    </button>
                  </div>
                </div>

                {/* Footer */}
                <div className="px-5 py-3 border-t border-[#F0F4F9] dark:border-[#0F2136] bg-[#F8FAFD] dark:bg-[#0B1C2F] flex items-center justify-between">
                  <span className={`text-xs ${isDark ? "text-zinc-400" : "text-slate-500"}`}>
                    Total:{" "}
                    <strong className={`font-mono font-bold ${isDark ? "text-zinc-100" : "text-slate-900"}`}>
                      {invoice.currencySymbol || "€"}
                      {editingPackage.items
                        .reduce((sum, it) => sum + (Number(it.amount) || 0), 0)
                        .toLocaleString()}
                    </strong>
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingPackage(null)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg transition ${
                        isDark ? "text-zinc-400 hover:text-zinc-200 hover:bg-[#0F2136]" : "text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleSavePackage}
                      className="px-4 py-1.5 text-xs font-semibold rounded-lg transition flex items-center gap-1.5 bg-[#1A73E8] hover:bg-[#1557B0] text-white"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>Save Package</span>
                    </button>
                  </div>
                </div>
              </>
            ) : (
              /* ── MODE 2: PACKAGE LIST ── */
              <>
                {/* Header */}
                <div className="px-5 py-3.5 border-b border-[#F0F4F9] dark:border-[#0F2136] bg-[#F8FAFD] dark:bg-[#0B1C2F] flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CreditCard className={`w-4 h-4 ${isDark ? "text-zinc-500" : "text-slate-400"}`} />
                    <h3 className={`text-xs font-bold uppercase tracking-wider ${
                      isDark ? "text-zinc-200" : "text-slate-800"
                    }`}>
                      Saved Service Packages
                    </h3>
                    <span className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full ${
                      isDark ? "text-zinc-300 bg-[#0F2136]" : "text-slate-700 bg-[#F0F4F9]"
                    }`}>
                      {packages.length}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleResetDefaultPackages}
                      title="Restore default packages"
                      className={`text-xs px-2 py-1 rounded transition ${
                        isDark ? "text-zinc-400 hover:text-zinc-200" : "text-slate-400 hover:text-slate-700"
                      }`}
                    >
                      Reset Defaults
                    </button>
                    <button
                      type="button"
                      onClick={handleStartCreatePackage}
                      className="px-3 py-1 text-xs font-medium rounded-lg transition flex items-center gap-1 bg-[#1A73E8] hover:bg-[#1557B0] text-white"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>New Package</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsPackagesModalOpen(false)}
                      className={`p-1 rounded transition ml-1 ${
                        isDark ? "text-zinc-400 hover:text-zinc-200 hover:bg-[#0F2136]" : "text-slate-400 hover:text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Search Bar */}
                <div className="px-5 py-2 border-b border-[#F0F4F9] dark:border-[#0F2136] bg-white dark:bg-[#081726]">
                  <div className="relative">
                    <Search className={`w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 ${
                      isDark ? "text-zinc-500" : "text-slate-400"
                    }`} />
                    <input
                      type="text"
                      placeholder="Search packages by title or item..."
                      value={packageSearch}
                      onChange={(e) => setPackageSearch(e.target.value)}
                      className={`w-full pl-8 pr-7 py-1.5 rounded-xl text-xs outline-none transition border-0 ${
                        isDark
                          ? "bg-[#162C46] text-[#E8F0F8] placeholder:text-[#94ADC7]"
                          : "bg-[#F0F4F9] text-slate-800"
                      }`}
                    />
                    {packageSearch && (
                      <button
                        type="button"
                        onClick={() => setPackageSearch("")}
                        className={`absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 ${
                          isDark ? "text-zinc-400 hover:text-zinc-200" : "text-slate-400 hover:text-slate-600"
                        }`}
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Package List */}
                <div className={`flex-1 overflow-y-auto p-4 space-y-2.5 ${
                  isDark ? "bg-[#06111D]" : "bg-[#F0F4F9]"
                }`}>
                  {filteredPackages.length === 0 ? (
                    <div className={`py-10 text-center ${isDark ? "text-zinc-500" : "text-slate-400"}`}>
                      <Package className={`w-8 h-8 mx-auto mb-2 ${isDark ? "text-zinc-700" : "text-slate-300"}`} />
                      <p className={`text-xs font-semibold ${isDark ? "text-zinc-300" : "text-slate-600"}`}>
                        {packageSearch ? "No matching packages found" : "No saved packages yet"}
                      </p>
                      <div className="mt-3 flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={handleStartCreatePackage}
                          className="px-3 py-1.5 text-xs font-medium rounded-lg transition bg-[#1A73E8] hover:bg-[#1557B0] text-white"
                        >
                          + Create Package
                        </button>
                      </div>
                    </div>
                  ) : (
                    filteredPackages.map((pkg) => {
                      const pkgTotal = (pkg.items || []).reduce(
                        (sum, it) =>
                          sum +
                          (Number(it.amount) ||
                            (Number(it.quantity) || 1) * (Number(it.rate) || 0)),
                        0
                      );
                      return (
                        <div
                          key={pkg.id || pkg.name}
                          className={`rounded-lg p-4 transition space-y-2 border-0 shadow-none ${
                            isDark
                              ? "bg-[#081726]"
                              : "bg-white"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="min-w-0 flex-1">
                              <h4 className={`text-xs font-semibold truncate ${
                                isDark ? "text-zinc-100" : "text-slate-900"
                              }`}>
                                {pkg.name}
                              </h4>
                              <div className={`flex items-center gap-2 text-[11px] mt-0.5 ${
                                isDark ? "text-zinc-400" : "text-slate-400"
                              }`}>
                                <span>{pkg.items?.length || 0} items</span>
                                <span>•</span>
                                <span className={`font-mono font-bold ${isDark ? "text-zinc-200" : "text-slate-800"}`}>
                                  {invoice.currencySymbol || "€"}{pkgTotal.toLocaleString()}
                                </span>
                              </div>
                            </div>

                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => {
                                  handleApplyPreset(pkg);
                                  setIsPackagesModalOpen(false);
                                }}
                                className="px-2.5 py-1 text-xs font-medium rounded-lg transition bg-[#1A73E8] hover:bg-[#1557B0] text-white"
                              >
                                Apply
                              </button>
                              <button
                                type="button"
                                onClick={() => handleStartEditPackage(pkg)}
                                title="Edit package"
                                className={`p-1 rounded-md transition ${
                                  isDark ? "text-zinc-400 hover:text-zinc-200 hover:bg-[#0F2136]" : "text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                                }`}
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={(e) => handleDuplicatePackage(pkg, e)}
                                title="Duplicate package"
                                className={`p-1 rounded-md transition ${
                                  isDark ? "text-zinc-400 hover:text-zinc-200 hover:bg-[#0F2136]" : "text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                                }`}
                              >
                                <Copy className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={(e) => handleDeletePackage(pkg.id, pkg.name, e)}
                                title="Delete package"
                                className={`p-1 rounded-md transition ${
                                  isDark ? "text-zinc-400 hover:text-rose-400 hover:bg-rose-950/30" : "text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                                }`}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          {/* Compact preview of items in the package */}
                          <div className="pt-2 border-t border-[#F0F4F9] dark:border-[#0F2136] space-y-1">
                            {(pkg.items || []).map((it, itIdx) => (
                              <div
                                key={it.id || itIdx}
                                className={`flex items-center justify-between text-[11px] ${
                                  isDark ? "text-zinc-300" : "text-slate-600"
                                }`}
                              >
                                <span className="truncate pr-2 font-medium">
                                  {it.title || "Service item"}
                                </span>
                                <span className={`font-mono shrink-0 ${
                                  isDark ? "text-zinc-400" : "text-slate-400"
                                }`}>
                                  {it.quantity} × {invoice.currencySymbol || "€"}{Number(it.rate || 0).toLocaleString()}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Footer */}
                <div className="px-5 py-2.5 border-t border-[#F0F4F9] dark:border-[#0F2136] bg-[#F8FAFD] dark:bg-[#0B1C2F] flex items-center justify-between text-xs text-[#5F6368] dark:text-[#94ADC7]">
                  <span className="text-[11px]">Saved packages stored in browser session</span>
                  <button
                    type="button"
                    onClick={() => setIsPackagesModalOpen(false)}
                    className={`text-xs font-medium px-2.5 py-1 rounded-md transition ${
                      isDark ? "text-zinc-300 hover:text-zinc-100 hover:bg-[#0F2136]" : "text-slate-700 hover:text-slate-900 hover:bg-slate-100"
                    }`}
                  >
                    Close
                  </button>
                </div>
              </>
            )}
          </div>
        </div>,
        document.body
      )}

      {/* ── QUICK SAVE CURRENT SERVICES AS PACKAGE MODAL ── */}
      {isQuickSaveOpen &&
        createPortal(
          <div
            className={`fixed inset-0 top-0 left-0 w-screen h-screen z-[9999] backdrop-blur-xs flex items-center justify-center p-4 admin-scope font-gsc animate-in fade-in duration-150 ${
              isDark ? "bg-black/70" : "bg-black/40"
            }`}
            onClick={(e) => {
              if (e.target === e.currentTarget) setIsQuickSaveOpen(false);
            }}
          >
            <div
              className={`rounded-lg border-0 shadow-none w-full max-w-sm overflow-hidden animate-in fade-in zoom-in-95 duration-150 ${
                isDark ? "bg-[#081726] text-zinc-100" : "bg-white text-zinc-900"
              }`}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-4 py-3 border-b border-[#F0F4F9] dark:border-[#0F2136] bg-[#F8FAFD] dark:bg-[#0B1C2F] flex items-center justify-between">
                <span className={`text-xs font-bold uppercase tracking-wider ${
                  isDark ? "text-zinc-200" : "text-slate-800"
                }`}>
                  Save as Package
                </span>
                <button
                  type="button"
                  onClick={() => setIsQuickSaveOpen(false)}
                  className={`p-0.5 rounded transition ${
                    isDark ? "text-zinc-400 hover:text-zinc-200 hover:bg-[#0F2136]" : "text-slate-400 hover:text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-4 space-y-3">
                <div>
                  <label className={`text-xs font-semibold block mb-1 ${
                    isDark ? "text-zinc-300" : "text-slate-700"
                  }`}>
                    Package Name
                  </label>
                  <input
                    type="text"
                    value={quickSaveName}
                    onChange={(e) => setQuickSaveName(e.target.value)}
                    placeholder="e.g. Spain Digital Nomad Visa Package"
                    autoFocus
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleQuickSaveCurrentAsPackage();
                      }
                    }}
                    className={`w-full px-3 py-2 rounded-xl border-0 text-xs font-semibold outline-none transition ${
                      isDark
                        ? "bg-[#0F2136] text-zinc-100 placeholder:text-zinc-500"
                        : "bg-[#F0F4F9] text-slate-900"
                    }`}
                  />
                </div>

                <div className={`flex items-center justify-between text-xs px-3 py-2 rounded-xl ${
                  isDark
                    ? "bg-[#0F2136] text-zinc-400"
                    : "bg-[#F0F4F9] text-slate-500"
                }`}>
                  <span>{invoice.items.length} service items</span>
                  <span className={`font-mono font-bold ${
                    isDark ? "text-zinc-200" : "text-slate-800"
                  }`}>
                    {invoice.currencySymbol || "€"}{Number(invoice.subtotal || 0).toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="px-4 py-2.5 border-t border-[#F0F4F9] dark:border-[#0F2136] bg-[#F8FAFD] dark:bg-[#0B1C2F] flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsQuickSaveOpen(false)}
                  className={`text-xs font-medium px-3 py-1.5 rounded-lg transition ${
                    isDark ? "text-zinc-400 hover:text-zinc-200 hover:bg-[#0F2136]" : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                  }`}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleQuickSaveCurrentAsPackage}
                  className="px-3.5 py-1.5 text-xs font-semibold rounded-lg transition flex items-center gap-1.5 bg-[#1A73E8] hover:bg-[#1557B0] text-white"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Package</span>
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* ── Admin Confirm Modal ── */}
      {confirmModalState && (
        <AdminConfirmModal
          open={!!confirmModalState}
          onClose={() => setConfirmModalState(null)}
          onConfirm={confirmModalState.onConfirm}
          title={confirmModalState.title}
          description={confirmModalState.description}
          confirmLabel={confirmModalState.confirmLabel}
          cancelLabel={confirmModalState.cancelLabel || "Cancel"}
          variant={confirmModalState.variant || "danger"}
        />
      )}

      {/* ── CSS PRINT & TYPOGRAPHY ISOLATION ── */}
      <style>{`
        #luxury-invoice-document,
        #luxury-invoice-document *,
        #luxury-invoice-document-clone,
        #luxury-invoice-document-clone * {
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif !important;
          -webkit-font-smoothing: antialiased !important;
          -moz-osx-font-smoothing: grayscale !important;
          text-rendering: geometricPrecision !important;
        }
        #luxury-invoice-document .font-mono,
        #luxury-invoice-document-clone .font-mono {
          font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace !important;
        }
        @media print {
          body * {
            visibility: hidden;
          }
          #luxury-invoice-document,
          #luxury-invoice-document * {
            visibility: visible;
          }
          #luxury-invoice-document {
            position: absolute;
            left: 0;
            top: 0;
            width: 100% !important;
            margin: 0 !important;
            padding: 12mm 15mm !important;
            box-shadow: none !important;
            border: none !important;
          }
          @page {
            size: A4 portrait;
            margin: 0;
          }
        }
      `}</style>
    </div>
  );
}
