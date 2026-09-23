import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import {
  Printer,
  Download,
  Share2,
  Copy,
  Plus,
  Trash2,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  Clock,
  CreditCard,
  Building2,
  User,
  Calendar,
  DollarSign,
  ArrowRight,
  Eye,
  Sliders,
  ExternalLink,
  ChevronDown,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Minimize2,
  FileText,
  History,
  Lock,
  FolderOpen,
  Search,
  X,
  Save,
} from "lucide-react";
import { toast } from "sonner";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import LuxuryInvoiceSheet from "@/components/invoice/LuxuryInvoiceSheet";
import { api } from "@/api/apiClient";


// Preset packages for high-end travel & immigration agencies
const PRESET_PACKAGES = [
  {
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
  previouslyCollected: 0,
  amountCollected: 1500,
  amountLeft: 1000,
  paymentMethod: "Bank Transfer",
  paymentStatus: "PARTIALLY PAID",
  commercialRegistry: "235",
  unifiedRegistryNumber: "112200900000235",
  notes: "Thank you for choosing CrossWorld. Please reference your invoice number when finalizing payment.",
  showStamp: true,
};

export default function InvoiceGenerator() {
  const [invoice, setInvoice] = useState(() => {
    const currentYear = getYearFromDate(new Date().toISOString().split("T")[0]);
    const currentSerial = getStoredSerial();
    const defaultNum = formatInvoiceNumber(currentYear, currentSerial);
    try {
      const saved = localStorage.getItem("cw_invoice_draft");
      if (saved) {
        const parsed = JSON.parse(saved);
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

  const [savedInvoices, setSavedInvoices] = useState([]);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [historySearch, setHistorySearch] = useState("");
  const [isSyncing, setIsSyncing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isEditingSaved, setIsEditingSaved] = useState(false);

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
  const printSheetRef = useRef(null);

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


  // Recalculate financial breakdown
  const recalculateFromItems = (newItems, currentCollected = invoice.amountCollected, currentPrev = invoice.previouslyCollected, taxPercent = invoice.taxRate) => {
    const sub = newItems.reduce((acc, it) => acc + (Number(it.amount) || 0), 0);
    const tax = (sub * Number(taxPercent || 0)) / 100;
    const total = sub + tax;
    const prevCollected = Number(currentPrev || 0);
    const collected = Number(currentCollected || 0);
    const left = Math.max(0, total - (prevCollected + collected));

    let status = "PARTIALLY PAID";
    if (left <= 0 && total > 0) {
      status = "PAID IN FULL";
    } else if (prevCollected + collected <= 0) {
      status = "PENDING PAYMENT";
    }

    setInvoice((prev) => ({
      ...prev,
      items: newItems,
      subtotal: sub,
      taxAmount: tax,
      totalAmount: total,
      previouslyCollected: prevCollected,
      amountCollected: collected,
      amountLeft: left,
      paymentStatus: status,
    }));
  };

  // Handler for money collected previously (prior payment)
  const handlePrevCollectedChange = (val) => {
    const prevCollected = Number(val) || 0;
    const total = Number(invoice.totalAmount) || 0;
    const collected = Number(invoice.amountCollected) || 0;
    const left = Math.max(0, total - (prevCollected + collected));
    let status = "PARTIALLY PAID";
    if (left <= 0 && total > 0) {
      status = "PAID IN FULL";
    } else if (prevCollected + collected <= 0) {
      status = "PENDING PAYMENT";
    }

    setInvoice((prev) => ({
      ...prev,
      previouslyCollected: prevCollected,
      amountLeft: left,
      paymentStatus: status,
    }));
  };

  // Direct handlers for collected amount and remaining amount
  const handleCollectedChange = (val) => {
    const collected = Number(val) || 0;
    const prevCollected = Number(invoice.previouslyCollected) || 0;
    const total = Number(invoice.totalAmount) || 0;
    const left = Math.max(0, total - (prevCollected + collected));
    let status = "PARTIALLY PAID";
    if (left <= 0 && total > 0) {
      status = "PAID IN FULL";
    } else if (prevCollected + collected <= 0) {
      status = "PENDING PAYMENT";
    }

    setInvoice((prev) => ({
      ...prev,
      amountCollected: collected,
      amountLeft: left,
      paymentStatus: status,
    }));
  };

  const handleLeftChange = (val) => {
    const left = Number(val) || 0;
    const prevCollected = Number(invoice.previouslyCollected) || 0;
    const total = Number(invoice.totalAmount) || 0;
    const collected = Math.max(0, total - prevCollected - left);
    let status = "PARTIALLY PAID";
    if (left <= 0 && total > 0) {
      status = "PAID IN FULL";
    } else if (prevCollected + collected <= 0) {
      status = "PENDING PAYMENT";
    }

    setInvoice((prev) => ({
      ...prev,
      amountLeft: left,
      amountCollected: collected,
      paymentStatus: status,
    }));
  };

  const handleTotalChange = (val) => {
    const total = Number(val) || 0;
    const prevCollected = Number(invoice.previouslyCollected) || 0;
    const collected = Number(invoice.amountCollected) || 0;
    const left = Math.max(0, total - (prevCollected + collected));
    let status = "PARTIALLY PAID";
    if (left <= 0 && total > 0) {
      status = "PAID IN FULL";
    } else if (prevCollected + collected <= 0) {
      status = "PENDING PAYMENT";
    }

    setInvoice((prev) => ({
      ...prev,
      totalAmount: total,
      subtotal: total,
      amountLeft: left,
      paymentStatus: status,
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
  };

  const handleRemoveItem = (index) => {
    const updated = invoice.items.filter((_, i) => i !== index);
    recalculateFromItems(updated);
  };

  const handleApplyPreset = (preset) => {
    recalculateFromItems(preset.items);
    toast.success(`Applied package: ${preset.name}`);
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
    } catch (err) {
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
      const res = await api.invoices.save(invoice);
      if (res && res.invoice) {
        setInvoice(res.invoice);
        setIsEditingSaved(true);
        loadSavedInvoices();
        toast.success(`Invoice ${res.invoice.invoiceNumber} saved to JSON!`, { id: toastId });
      }
    } catch (err) {
      toast.error("Failed to save invoice to backend JSON database", { id: toastId });
    } finally {
      setIsSaving(false);
    }
  };

  // Load a saved invoice for editing or re-downloading
  const handleLoadSavedInvoice = (savedInv) => {
    setInvoice({ ...savedInv });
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
      totalAmount: 1000,
      previouslyCollected: 0,
      amountCollected: 0,
      amountLeft: 1000,
      paymentStatus: "PENDING PAYMENT",
    };
    setInvoice(blank);
    setIsEditingSaved(false);
    toast.info(`Started new invoice: ${nextNum}`);
  };

  // Delete invoice from JSON database
  const handleDeleteSavedInvoice = async (id, invNum, e) => {
    e.stopPropagation();
    if (window.confirm(`Are you sure you want to delete invoice ${invNum} from JSON database?`)) {
      try {
        await api.invoices.delete(id);
        toast.success(`Invoice ${invNum} deleted from JSON`);
        loadSavedInvoices();
        if (invoice.id === id) {
          setIsEditingSaved(false);
        }
      } catch (err) {
        toast.error("Failed to delete invoice");
      }
    }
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
    if (window.confirm("Are you sure you want to reset this invoice to a blank template?")) {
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
        totalAmount: 1000,
        previouslyCollected: 0,
        amountCollected: 0,
        amountLeft: 1000,
        paymentStatus: "PENDING PAYMENT",
      };
      setInvoice(blank);
      setIsEditingSaved(false);
      toast.info("Invoice reset to blank template.");
    }
  };

  // 1-Click Print using clean print styling
  const handlePrint = () => {
    window.print();
  };

  // High-Resolution Crisp PDF Export & Auto-Save to JSON
  const handleDownloadPDF = async () => {
    if (!printSheetRef.current) return;
    setIsExporting(true);
    const toastId = toast.loading("Saving invoice to JSON & generating crisp PDF...");

    // 0. Auto-save full invoice info to backend JSON database every time download is triggered
    let savedResponse = null;
    try {
      savedResponse = await api.invoices.save(invoice);
      loadSavedInvoices();
    } catch (saveErr) {
      console.warn("Failed to auto-save invoice JSON to backend:", saveErr);
    }

    let wrapper = null;
    try {
      const original = printSheetRef.current;

      // 1. Create an isolated off-screen wrapper on document.body
      // This completely strips away any parent CSS transforms, editor zoom scale (e.g. 0.65),
      // and container bounds, guaranteeing a 100% unscaled 1:1 render.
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

  // Copy WhatsApp Formatted Confirmation Message


  const handleCopyWhatsApp = () => {
    const formattedTotal = Number(invoice.totalAmount || 0).toLocaleString("en-US", {
      minimumFractionDigits: 2,
    });
    const formattedPreviously = Number(invoice.previouslyCollected || 0).toLocaleString("en-US", {
      minimumFractionDigits: 2,
    });
    const formattedCollected = Number(invoice.amountCollected || 0).toLocaleString("en-US", {
      minimumFractionDigits: 2,
    });
    const formattedLeft = Number(invoice.amountLeft || 0).toLocaleString("en-US", {
      minimumFractionDigits: 2,
    });

    const msg = `🏛️ *CrossWorld — Official Invoice*
----------------------------------------
👤 *Client Name:* ${invoice.clientName || "Valued Client"}
📄 *Invoice Reference:* ${invoice.invoiceNumber}
🏢 *Commercial Registry (C.R. No.):* ${invoice.commercialRegistry || "235"} (Unified ID: ${invoice.unifiedRegistryNumber || "112200900000235"})
📅 *Issue Date:* ${invoice.issueDate}
💳 *Payment Method:* ${invoice.paymentMethod || "Bank Transfer"}

💰 *Financial Summary:*
• *Total Agreed Amount:* ${invoice.currencySymbol} ${formattedTotal}
${Number(invoice.previouslyCollected) > 0 ? `• *Collected Before (Prior Payment):* ${invoice.currencySymbol} ${formattedPreviously}\n` : ""}• *Amount Collected:* ${invoice.currencySymbol} ${formattedCollected} ✅
• *BALANCE DUE:* *${invoice.currencySymbol} ${formattedLeft}*

${invoice.notes ? `📌 *Note:* ${invoice.notes}\n` : ""}
Thank you for choosing CrossWorld! ✈️`;

    navigator.clipboard.writeText(msg);
    toast.success("Formatted WhatsApp summary copied to clipboard!");
  };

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

  return (
    <div className="min-h-screen bg-[#F4F6F9] text-slate-800 font-sans pb-16 text-left" dir="ltr">

      {/* ── TOP ACTION BAR ── */}
      <header className="bg-white/95 backdrop-blur-xs border-b border-slate-200 sticky top-14 z-20 shadow-xs print:hidden -mx-4 -mt-5 sm:-mx-6 sm:-mt-6 lg:-mx-8 lg:-mt-8 mb-6">

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3">
          {/* Title & Badge */}
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold text-slate-900 tracking-tight">
                CrossWorld Invoice Generator
              </h1>
            </div>
            <p className="text-xs text-slate-500">
              Official billing, collected deposit receipts & balance due statements
            </p>
          </div>


          {/* Action Toolbar */}
          <div className="flex items-center flex-wrap gap-2">
            <button
              onClick={() => {
                setIsHistoryOpen(true);
                loadSavedInvoices();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 transition shadow-xs"
              title="View all saved invoices in JSON database"
            >
              <FileText className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>Saved Invoices</span>
              <span className="text-[10px] bg-slate-100 text-slate-700 font-bold px-1.5 py-0.2 rounded-full border border-slate-200">
                {savedInvoices.length}
              </span>
            </button>

            <button
              onClick={handleSaveJSON}
              disabled={isSaving}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
              title="Save current invoice data to JSON database without exporting PDF"
            >
              <Save className="w-3.5 h-3.5 text-slate-500" />
              {isSaving ? "Saving..." : "Save JSON"}
            </button>

            <button
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-600 transition"
              title="Reset to blank template"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>

            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition"
            >
              <Printer className="w-3.5 h-3.5" />
              Print
            </button>

            <button
              onClick={handleDownloadPDF}
              disabled={isExporting}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-bold bg-[#032C48] hover:bg-[#05436E] text-white shadow-sm transition disabled:opacity-50"
            >
              <Download className="w-3.5 h-3.5 text-slate-200" />
              {isExporting ? "Exporting..." : "Download PDF"}
            </button>
          </div>
        </div>

        {/* Mobile View Toggle */}
        <div className="lg:hidden flex border-t border-slate-200 bg-slate-50">
          <button
            onClick={() => setActiveTab("form")}
            className={`flex-1 py-2 text-xs font-bold text-center border-b-2 transition ${
              activeTab === "form"
                ? "border-[#032C48] text-[#032C48] bg-white"
                : "border-transparent text-slate-500"
            }`}
          >
            Edit Invoice Details
          </button>
          <button
            onClick={() => setActiveTab("preview")}
            className={`flex-1 py-2 text-xs font-bold text-center border-b-2 transition ${
              activeTab === "preview"
                ? "border-[#032C48] text-[#032C48] bg-white"
                : "border-transparent text-slate-500"
            }`}
          >
            Live Invoice Preview
          </button>
        </div>
      </header>

      {/* ── MAIN CONTENT CONTAINER ── */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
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

            {/* 1. Quick Financial Highlights Box (The Core Request) */}
            <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm">
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
                <span className="text-xs font-bold uppercase tracking-wider text-[#032C48] flex items-center gap-1.5">
                  <DollarSign className="w-4 h-4 text-[#D4AF37]" />
                  Financial Summary & Payments
                </span>
                <span className="text-[10px] bg-slate-100 text-slate-600 font-semibold px-2 py-0.5 rounded">
                  Live Calculator
                </span>
              </div>

              <div className="space-y-3.5">
                {/* Total Package Amount */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Total Agreed Amount ({invoice.currencySymbol})
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={invoice.totalAmount}
                    onChange={(e) => handleTotalChange(e.target.value)}
                    className="w-full px-3 py-2 bg-white rounded-xl border border-slate-300 text-sm font-semibold text-slate-900 focus:border-slate-500 focus:ring-1 focus:ring-slate-500 outline-none shadow-sm"
                    placeholder="0.00"
                  />
                </div>

                {/* Collected Before (Prior Payments) */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Collected Before (Prior Payments) ({invoice.currencySymbol})
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={invoice.previouslyCollected ?? 0}
                    onChange={(e) => handlePrevCollectedChange(e.target.value)}
                    className="w-full px-3 py-2 bg-white rounded-xl border border-slate-300 text-sm font-semibold text-slate-900 focus:border-slate-500 focus:ring-1 focus:ring-slate-500 outline-none shadow-sm"
                    placeholder="0.00"
                  />
                </div>

                {/* Amount Collected (Paid to Date) */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Amount Collected (Paid) ({invoice.currencySymbol})
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={invoice.amountCollected}
                    onChange={(e) => handleCollectedChange(e.target.value)}
                    className="w-full px-3 py-2 bg-white rounded-xl border border-slate-300 text-sm font-semibold text-slate-900 focus:border-slate-500 focus:ring-1 focus:ring-slate-500 outline-none shadow-sm"
                    placeholder="0.00"
                  />
                </div>

                {/* Balance Due */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    BALANCE DUE ({invoice.currencySymbol})
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={invoice.amountLeft}
                    onChange={(e) => handleLeftChange(e.target.value)}
                    className="w-full px-3 py-2 bg-white rounded-xl border border-slate-300 text-sm font-bold text-slate-900 focus:border-slate-500 focus:ring-1 focus:ring-slate-500 outline-none shadow-sm"
                    placeholder="0.00"
                  />
                </div>

                {/* Currency Selector */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Currency
                  </label>
                  <select
                    value={invoice.currency}
                    onChange={(e) => handleCurrencyChange(e.target.value)}
                    className="w-full px-3 py-2 bg-white rounded-xl border border-slate-300 text-sm font-semibold text-slate-900 focus:border-slate-500 focus:ring-1 focus:ring-slate-500 outline-none shadow-sm"
                  >
                    {CURRENCIES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* 2. Client & Dossier Information */}
            <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm space-y-3.5">
              <span className="text-xs font-bold uppercase tracking-wider text-[#032C48] flex items-center gap-1.5 pb-2 border-b border-slate-100">
                <User className="w-4 h-4 text-[#D4AF37]" />
                Client & Traveler Details
              </span>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Client Full Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={invoice.clientName}
                  onChange={(e) =>
                    setInvoice((prev) => ({ ...prev, clientName: e.target.value }))
                  }
                  className="w-full px-3 py-2 bg-white rounded-xl border border-slate-300 text-sm font-semibold text-slate-900 focus:border-slate-500 focus:ring-1 focus:ring-slate-500 outline-none shadow-sm"
                  placeholder="e.g. Mohamed Al-Mansoor"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Passport / ID No.
                  </label>
                  <input
                    type="text"
                    value={invoice.passportNumber}
                    onChange={(e) =>
                      setInvoice((prev) => ({ ...prev, passportNumber: e.target.value }))
                    }
                    className="w-full px-3 py-1.5 bg-white rounded-lg border border-slate-300 text-xs font-mono font-medium text-slate-800 focus:border-slate-500 focus:ring-1 focus:ring-slate-500 outline-none shadow-sm"
                    placeholder="e.g. A12984572"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Phone / WhatsApp
                  </label>
                  <input
                    type="text"
                    value={invoice.clientPhone}
                    onChange={(e) =>
                      setInvoice((prev) => ({ ...prev, clientPhone: e.target.value }))
                    }
                    className="w-full px-3 py-1.5 bg-white rounded-lg border border-slate-300 text-xs text-slate-800 focus:border-slate-500 focus:ring-1 focus:ring-slate-500 outline-none shadow-sm"
                    placeholder="+34 600 000 000"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Client Email
                  </label>
                  <input
                    type="email"
                    value={invoice.clientEmail}
                    onChange={(e) =>
                      setInvoice((prev) => ({ ...prev, clientEmail: e.target.value }))
                    }
                    className="w-full px-3 py-1.5 bg-white rounded-lg border border-slate-300 text-xs text-slate-800 focus:border-slate-500 focus:ring-1 focus:ring-slate-500 outline-none shadow-sm"
                    placeholder="client@example.com"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Country / Residence
                  </label>
                  <input
                    type="text"
                    value={invoice.clientAddress}
                    onChange={(e) =>
                      setInvoice((prev) => ({ ...prev, clientAddress: e.target.value }))
                    }
                    className="w-full px-3 py-1.5 bg-white rounded-lg border border-slate-300 text-xs text-slate-800 focus:border-slate-500 focus:ring-1 focus:ring-slate-500 outline-none shadow-sm"
                    placeholder="e.g. Dubai, UAE"
                  />
                </div>
              </div>
            </div>

            {/* 3. Invoice Metadata & Dates */}
            <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-[#032C48] flex items-center gap-1.5 pb-2 border-b border-slate-100">
                <Calendar className="w-4 h-4 text-[#D4AF37]" />
                Invoice Details & Payment Method
              </span>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[11px] font-semibold text-slate-600 flex items-center gap-1.5">
                      <span>Invoice Serial</span>
                      <span className="text-[9px] bg-amber-50 text-amber-700 border border-amber-200/80 px-1 py-0.2 rounded font-bold uppercase tracking-wider flex items-center gap-0.5">
                        <Lock className="w-2.5 h-2.5" /> Locked
                      </span>
                    </label>
                    <button
                      type="button"
                      onClick={handleSyncSerial}
                      disabled={isSyncing}
                      title="Sync latest synchronized serial across all admins"
                      className="text-[10px] text-[#032C48] hover:text-[#0B4D74] hover:underline font-bold flex items-center gap-1"
                    >
                      <RotateCcw className={`w-2.5 h-2.5 ${isSyncing ? "animate-spin" : ""}`} />
                      Sync
                    </button>
                  </div>
                  <input
                    type="text"
                    value={invoice.invoiceNumber}
                    readOnly
                    disabled
                    className="w-full px-3 py-1.5 bg-slate-100 text-slate-700 select-none cursor-not-allowed rounded-lg border border-slate-200 text-xs font-mono font-bold outline-none shadow-sm"
                    title="Invoice serial number is synchronized across all admins and locked from manual editing."
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Payment Method
                  </label>
                  <select
                    value={invoice.paymentMethod}
                    onChange={(e) =>
                      setInvoice((prev) => ({ ...prev, paymentMethod: e.target.value }))
                    }
                    className="w-full px-3 py-1.5 bg-white rounded-lg border border-slate-300 text-xs font-semibold text-slate-800 outline-none focus:border-slate-500 shadow-sm"
                  >
                    {PAYMENT_METHODS.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1 flex items-center justify-between">
                  <span>Issue Date</span>
                  <span className="text-[10px] text-slate-400 font-normal">
                    (Year change auto-updates serial: e.g. 2026 → 2027)
                  </span>
                </label>
                <input
                  type="date"
                  value={invoice.issueDate}
                  onChange={(e) => handleIssueDateChange(e.target.value)}
                  className="w-full px-3 py-1.5 bg-white rounded-lg border border-slate-300 text-xs text-slate-800 focus:border-slate-500 focus:ring-1 focus:ring-slate-500 outline-none shadow-sm"
                />
              </div>
            </div>


            {/* 4. Service Line Items & Travel Agency Presets */}
            <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                  <CreditCard className="w-4 h-4 text-[#D4AF37]" />
                  Service Line Items
                </span>

                {/* Preset Dropdown */}
                <div className="relative group">
                  <button
                    type="button"
                    className="text-[11px] font-bold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 px-2.5 py-1 rounded-md transition flex items-center gap-1 shadow-sm"
                  >
                    <span>Load Package Preset</span>
                    <ChevronDown className="w-3 h-3" />
                  </button>
                  <div className="absolute right-0 mt-1 w-64 bg-white border border-slate-200 rounded-xl shadow-xl py-1 hidden group-hover:block group-focus-within:block z-30">
                    {PRESET_PACKAGES.map((pkg, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleApplyPreset(pkg)}
                        className="w-full text-left px-3 py-2 text-xs hover:bg-slate-50 text-slate-700 font-medium border-b border-slate-50 last:border-none"
                      >
                        {pkg.name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Items List */}
              <div className="space-y-3">
                {invoice.items.map((item, idx) => (
                  <div
                    key={item.id || idx}
                    className="p-3 bg-slate-50/70 rounded-xl border border-slate-200 relative group/item"
                  >
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <input
                        type="text"
                        value={item.title}
                        onChange={(e) => handleItemChange(idx, "title", e.target.value)}
                        placeholder="Service Title"
                        className="w-full bg-white px-2.5 py-1 rounded-lg border border-slate-300 text-xs font-bold text-slate-900 outline-none focus:border-slate-500 shadow-sm"
                      />
                      {invoice.items.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(idx)}
                          className="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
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
                      className="w-full bg-white px-2.5 py-1 rounded-lg border border-slate-300 text-[11px] text-slate-600 outline-none focus:border-slate-500 mb-2 resize-none shadow-sm"
                    />

                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <span className="text-[10px] text-slate-500 block mb-0.5 font-medium">
                          Quantity
                        </span>
                        <input
                          type="number"
                          min="1"
                          value={item.quantity}
                          onChange={(e) => handleItemChange(idx, "quantity", e.target.value)}
                          className="w-full bg-white px-2 py-1 rounded border border-slate-300 text-xs font-semibold text-center outline-none focus:border-slate-500 shadow-sm"
                        />
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-500 block mb-0.5 font-medium">
                          Rate ({invoice.currencySymbol})
                        </span>
                        <input
                          type="number"
                          min="0"
                          step="any"
                          value={item.rate}
                          onChange={(e) => handleItemChange(idx, "rate", e.target.value)}
                          className="w-full bg-white px-2 py-1 rounded border border-slate-300 text-xs font-semibold text-right outline-none focus:border-slate-500 shadow-sm"
                        />
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-500 block mb-0.5 font-medium">
                          Total ({invoice.currencySymbol})
                        </span>
                        <div className="w-full bg-slate-100 px-2 py-1 rounded border border-slate-300 text-xs font-bold text-right text-slate-800">
                          {Number(item.amount || 0).toLocaleString()}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={handleAddItem}
                  className="w-full py-2 border-2 border-dashed border-slate-300 hover:border-slate-400 rounded-xl text-xs font-bold text-slate-700 flex items-center justify-center gap-1.5 transition hover:bg-slate-50"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Custom Service Item
                </button>
              </div>
            </div>

            {/* 5. Client Notes & Terms */}
            <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-1.5 pb-2 border-b border-slate-100">
                <Building2 className="w-4 h-4 text-[#D4AF37]" />
                Notes & Terms
              </span>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Client Notes / Payment Terms
                </label>
                <textarea
                  value={invoice.notes}
                  onChange={(e) => setInvoice((prev) => ({ ...prev, notes: e.target.value }))}
                  rows={2}
                  className="w-full px-3 py-2 bg-white rounded-lg border border-slate-300 text-xs text-slate-700 outline-none resize-none focus:border-slate-500 shadow-sm"
                  placeholder="Notes or terms to appear on the invoice..."
                />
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
            <div className="w-full flex flex-wrap items-center justify-between gap-2 mb-2 px-3 py-2 bg-white rounded-xl border border-slate-200/90 shadow-sm print:hidden">
              <span className="text-xs font-bold text-slate-800">
                Official Invoice Preview
              </span>

              {/* Interactive Zoom Bar */}
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(0.4, Number((z - 0.08).toFixed(2))))}
                  className="p-1 rounded text-slate-600 hover:bg-slate-100 transition"
                  title="Zoom Out"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <span className="text-xs font-mono font-bold text-slate-700 w-11 text-center">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(1.3, Number((z + 0.08).toFixed(2))))}
                  className="p-1 rounded text-slate-600 hover:bg-slate-100 transition"
                  title="Zoom In"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>

                <div className="h-4 w-px bg-slate-200 mx-1" />

                <button
                  type="button"
                  onClick={() => setZoom(0.65)}
                  className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase transition ${
                    zoom === 0.65
                      ? "bg-[#032C48] text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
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
                      ? "bg-[#032C48] text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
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
                      ? "bg-[#032C48] text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                  title="Actual 100% size"
                >
                  100%
                </button>

                <div className="h-4 w-px bg-slate-200 mx-1" />

                <button
                  type="button"
                  onClick={() => setIsFullscreen(true)}
                  className="p-1 rounded text-[#032C48] hover:bg-[#032C48]/10 transition"
                  title="Expand to Fullscreen"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Document Canvas Stage: Centers document & adapts to scaled bounds */}
            <div className="w-full bg-slate-300/40 p-4 sm:p-6 rounded-2xl border border-slate-300/70 shadow-inner flex justify-center items-start overflow-auto max-h-[calc(100vh-140px)]">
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
      </main>

      {/* ── FULLSCREEN PREVIEW MODAL ── */}
      {isFullscreen && (
        <div className="fixed inset-0 z-50 bg-[#032C48]/85 backdrop-blur-md flex flex-col p-4 sm:p-6 animate-in fade-in duration-200 print:hidden">
          <div className="flex justify-between items-center mb-3 text-white max-w-5xl mx-auto w-full">
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm">Official Invoice Preview</span>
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
                className="px-3 py-1 bg-[#D4AF37] hover:bg-[#C5A880] text-[#032C48] rounded-lg text-xs font-bold flex items-center gap-1.5 transition"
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
        </div>
      )}

      {/* ── SAVED INVOICES (JSON ARCHIVE) MODAL ── */}

      {isHistoryOpen && (
        <div
          className="fixed inset-0 z-50 overflow-hidden flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 print:hidden animate-in fade-in duration-150"
          onClick={() => setIsHistoryOpen(false)}
        >
          <div
            className="bg-white w-full max-w-3xl rounded-2xl shadow-2xl border border-slate-200 flex flex-col max-h-[85vh] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/80">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#032C48] text-white flex items-center justify-center shadow-xs">
                  <FileText className="w-4 h-4 text-[#D4AF37]" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <span>Saved Invoices (JSON Archive)</span>
                    <span className="text-xs bg-slate-200 text-slate-700 px-2 py-0.5 rounded-full font-bold">
                      {savedInvoices.length}
                    </span>
                  </h3>
                  <p className="text-xs text-slate-500">
                    Invoices are saved in JSON upon download or manual save for editing and re-downloading.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsHistoryOpen(false)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Search Filter Bar */}
            <div className="px-6 py-3 border-b border-slate-100 bg-white">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search by client name, serial (e.g. CW2026INV190), passport, or destination..."
                  value={historySearch}
                  onChange={(e) => setHistorySearch(e.target.value)}
                  className="w-full pl-9 pr-8 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:bg-white focus:border-slate-400 focus:ring-1 focus:ring-slate-400 outline-none transition"
                />
                {historySearch && (
                  <button
                    type="button"
                    onClick={() => setHistorySearch("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Invoices List */}
            <div className="flex-1 overflow-y-auto p-6 space-y-3 bg-slate-50/50">
              {isLoadingHistory ? (
                <div className="py-12 text-center text-slate-400">
                  <RotateCcw className="w-8 h-8 mx-auto mb-2 animate-spin text-[#032C48]" />
                  <p className="text-xs font-semibold text-slate-600">Loading saved JSON invoices...</p>
                </div>
              ) : filteredInvoices.length === 0 ? (
                <div className="py-12 text-center text-slate-400">
                  <FolderOpen className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                  <p className="text-sm font-semibold text-slate-600">
                    {historySearch ? "No matching invoices found" : "No saved invoices in database yet"}
                  </p>
                  <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                    {historySearch
                      ? "Try searching for a different name, invoice serial, or passport number."
                      : "Every time an invoice is downloaded as PDF, its full JSON payload is automatically preserved here."}
                  </p>
                </div>
              ) : (
                filteredInvoices.map((inv) => (
                  <div
                    key={inv.id || inv.invoiceNumber}
                    className="bg-white border border-slate-200 rounded-xl p-4 hover:border-slate-300 hover:shadow-xs transition flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5 flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono font-bold text-xs text-[#032C48] bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                          {inv.invoiceNumber}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${
                            inv.paymentStatus === "PAID IN FULL"
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : inv.paymentStatus === "PARTIALLY PAID"
                              ? "bg-amber-50 text-amber-700 border border-amber-200"
                              : "bg-slate-100 text-slate-600 border border-slate-200"
                          }`}
                        >
                          {inv.paymentStatus || "PENDING"}
                        </span>
                        <span className="text-[11px] text-slate-400 flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-slate-300" />
                          {inv.issueDate}
                        </span>
                      </div>

                      <h4 className="text-sm font-bold text-slate-900 truncate">
                        {inv.clientName || "Valued Client"}
                      </h4>

                      <div className="flex items-center gap-3 text-xs text-slate-500 flex-wrap">
                        {inv.passportNumber && (
                          <span>
                            Passport: <strong className="font-mono text-slate-700">{inv.passportNumber}</strong>
                          </span>
                        )}
                        <span>
                          Total: <strong className="text-slate-800">{inv.currencySymbol || "€"}{Number(inv.totalAmount || 0).toLocaleString()}</strong>
                        </span>
                        {Number(inv.amountLeft) > 0 && (
                          <span className="text-rose-600 font-semibold">
                            Balance Due: {inv.currencySymbol || "€"}{Number(inv.amountLeft).toLocaleString()}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                      <button
                        type="button"
                        onClick={() => handleLoadSavedInvoice(inv)}
                        className="px-3.5 py-1.5 bg-[#032C48] hover:bg-[#05436E] text-white text-xs font-semibold rounded-lg transition shadow-xs flex items-center gap-1.5"
                      >
                        <Sliders className="w-3 h-3 text-[#D4AF37]" />
                        <span>Edit / Re-download</span>
                      </button>
                      <button
                        type="button"
                        onClick={(e) => handleDeleteSavedInvoice(inv.id, inv.invoiceNumber, e)}
                        title="Delete from JSON archive"
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            <div className="px-6 py-3 border-t border-slate-100 bg-white flex items-center justify-between text-xs text-slate-500">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                Synchronized JSON Database (<code className="bg-slate-100 px-1 py-0.2 rounded font-mono text-[11px]">backend/db/data.json</code>)
              </span>
              <button
                type="button"
                onClick={() => setIsHistoryOpen(false)}
                className="px-4 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 rounded-lg transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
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
        #luxury-invoice-document .client-meta-row,
        #luxury-invoice-document-clone .client-meta-row {
          display: flex !important;
          flex-direction: row !important;
          align-items: center !important;
          flex-wrap: nowrap !important;
          white-space: nowrap !important;
          gap: 6px !important;
          line-height: 1.2 !important;
        }
        #luxury-invoice-document .client-meta-row svg,
        #luxury-invoice-document-clone .client-meta-row svg {
          width: 13px !important;
          height: 13px !important;
          min-width: 13px !important;
          min-height: 13px !important;
          display: inline-block !important;
          vertical-align: middle !important;
          flex-shrink: 0 !important;
        }
        #luxury-invoice-document .client-meta-row span,
        #luxury-invoice-document-clone .client-meta-row span {
          display: inline-block !important;
          vertical-align: middle !important;
          line-height: 1.2 !important;
          white-space: nowrap !important;
        }
        #luxury-invoice-document .payment-method-badge,
        #luxury-invoice-document-clone .payment-method-badge {
          display: inline-block !important;
          height: 24px !important;
          line-height: 22px !important;
          padding: 0 10px !important;
          box-sizing: border-box !important;
          text-align: center !important;
          vertical-align: middle !important;
          white-space: nowrap !important;
        }
        #luxury-invoice-document .payment-method-badge span,
        #luxury-invoice-document-clone .payment-method-badge span {
          display: inline-block !important;
          line-height: 22px !important;
          vertical-align: middle !important;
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
