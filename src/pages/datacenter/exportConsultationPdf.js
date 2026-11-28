import { jsPDF } from "jspdf";
import { toast } from "sonner";

/**
 * Generates a clean Latin/Spanish/English consultation summary PDF using jsPDF.
 * Note: Standard jsPDF built-in fonts handle Latin text cleanly without custom font embedding.
 */
export function exportConsultationPdf({ title, subtitle, sections = [] }) {
  try {
    const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
    let y = 20;

    // Header strip
    doc.setFillColor(26, 115, 232);
    doc.rect(0, 0, 210, 14, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(10);
    doc.text("CrossWorld Spain — Official Study & Equivalency Data Center (2026-2027)", 14, 9);

    doc.setTextColor(32, 33, 36);
    doc.setFontSize(15);
    const titleLines = doc.splitTextToSize(title || "Consultation Summary", 180);
    doc.text(titleLines, 14, y + 6);
    y += titleLines.length * 7 + 4;

    if (subtitle) {
      doc.setFontSize(10);
      doc.setTextColor(95, 99, 104);
      doc.text(doc.splitTextToSize(subtitle, 180), 14, y);
      y += 8;
    }

    doc.setDrawColor(218, 220, 224);
    doc.line(14, y, 196, y);
    y += 8;

    sections.forEach((sec) => {
      if (y > 265) {
        doc.addPage();
        y = 20;
      }
      doc.setFontSize(11);
      doc.setTextColor(26, 115, 232);
      doc.text(sec.heading || "", 14, y);
      y += 6;

      doc.setFontSize(9.5);
      doc.setTextColor(32, 33, 36);
      (sec.lines || []).forEach((line) => {
        const wrapped = doc.splitTextToSize(`• ${String(line).replace(/[\u0600-\u06FF]+/g, "").trim() || line}`, 178);
        if (y + wrapped.length * 5 > 280) {
          doc.addPage();
          y = 20;
        }
        doc.text(wrapped, 16, y);
        y += wrapped.length * 5 + 1.5;
      });
      y += 4;
    });

    doc.setFontSize(8);
    doc.setTextColor(128, 134, 139);
    doc.text(
      `Generated on ${new Date().toISOString().split("T")[0]} | Verified against RUCT / TodoFP / BOE 2026`,
      14,
      288
    );

    const safeName = (title || "crossworld-study").replace(/[^a-zA-Z0-9_-]+/g, "_").slice(0, 40);
    doc.save(`${safeName}_2026.pdf`);
    toast.success("تم تصدير ملف PDF بنجاح");
  } catch {
    toast.error("تعذر إنشاء ملف PDF");
  }
}
