import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";
import { toast } from "sonner";

function escapeHtml(text) {
  return String(text ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Format mixed Arabic/Latin text safely so URLs, Spanish titles, and parentheses
 * keep proper ordering inside RTL paragraphs and align cleanly under html2canvas.
 */
function formatBidiLine(line) {
  const clean = String(line ?? "")
    .replace(/[\p{Extended_Pictographic}]/gu, "")
    .trim();

  // Match URLs OR parenthesized Latin expressions OR standalone Latin phrases (so parentheses never split across BiDi runs)
  const tokens = clean.split(
    /(https?:\/\/[^\s]+|\([A-Za-zÀ-ÿ0-9][^)]*\)|[A-Za-zÀ-ÿ0-9][A-Za-zÀ-ÿ0-9\s.,:/\-ºª+]*[A-Za-zÀ-ÿ0-9])/g
  );

  return tokens
    .filter(Boolean)
    .map((tok) => {
      if (/^https?:\/\//.test(tok)) {
        return `<span dir="ltr" style="direction:ltr;unicode-bidi:embed;color:#032C48;text-decoration:underline;word-break:break-all;">\u200E${escapeHtml(tok)}\u200E</span>`;
      }
      if (/[A-Za-zÀ-ÿ]{2,}/.test(tok)) {
        return `<span dir="ltr" style="direction:ltr;unicode-bidi:embed;">\u200E${escapeHtml(tok)}\u200E</span>`;
      }
      return escapeHtml(tok);
    })
    .join("");
}

/**
 * Generates a real A4 multilingual RTL/LTR PDF (Arabic, English, Spanish) with page numbers,
 * CrossWorld branding, and Client vs Internal mode support via html2canvas + multi-page jsPDF.
 */
export async function exportConsultationPdf({
  title,
  subtitle,
  sections = [],
  fileNamePrefix,
  dir = "rtl",
  language = "ar",
  mode = "client",
}) {
  let wrapper = null;
  try {
    const today = new Date().toISOString().split("T")[0];
    const isRtl = dir === "rtl";
    const isInternal = mode === "internal";

    if (typeof document !== "undefined" && document.fonts?.ready) {
      await document.fonts.ready;
    }

    wrapper = document.createElement("div");
    wrapper.setAttribute("dir", dir);
    wrapper.setAttribute("lang", language);
    wrapper.style.position = "fixed";
    wrapper.style.left = "-99999px";
    wrapper.style.top = "0";
    wrapper.style.width = "794px";
    wrapper.style.backgroundColor = "#FFFFFF";
    wrapper.style.color = "#1E293B";
    wrapper.style.fontFamily = "'Cairo', 'Roboto', 'Segoe UI', Tahoma, Arial, sans-serif";
    wrapper.style.fontSize = "13px";
    wrapper.style.lineHeight = "1.65";
    wrapper.style.zIndex = "-99999";

    const sectionsHtml = sections
      .map((sec) => {
        const isInternalSec = Boolean(sec.isInternalBlock);
        const linesHtml = (sec.lines || [])
          .filter(Boolean)
          .map(
            (line) => `
              <div style="display:flex;align-items:flex-start;gap:8px;margin:0 0 6px 0;font-size:12.5px;line-height:1.7;color:#1E293B;">
                <span style="color:#EA580C;font-weight:700;flex-shrink:0;">•</span>
                <div style="flex:1;min-width:0;">${isRtl ? formatBidiLine(line) : escapeHtml(line)}</div>
              </div>
            `
          )
          .join("");

        return `
          <div style="margin:0 0 14px 0;padding:12px 14px;border:1px solid ${isInternalSec ? "#F59E0B" : "#E2E8F0"};border-radius:8px;background:${isInternalSec ? "#FFFBEB" : "#F8FAFC"};break-inside:avoid;">
            <div style="font-weight:700;font-size:13.5px;color:${isInternalSec ? "#92400E" : "#032C48"};margin-bottom:8px;padding-bottom:6px;border-bottom:1px solid ${isInternalSec ? "#FDE68A" : "#E2E8F0"};">
              ${isRtl ? formatBidiLine(sec.heading || "") : escapeHtml(sec.heading || "")}
            </div>
            ${linesHtml}
          </div>
        `;
      })
      .join("");

    const modeBadgeText = isInternal
      ? language === "ar"
        ? "تقرير داخلي للفريق — للاستخدام الداخلي فقط"
        : language === "es"
        ? "INFORME INTERNO — SOLO EQUIPO CROSSWORLD"
        : "INTERNAL TEAM BRIEFING — CONFIDENTIAL"
      : language === "ar"
      ? "ملخص استشارة الدراسة والاعتراف الأكاديمي في إسبانيا"
      : language === "es"
      ? "Informe de Asesoría Académica y Homologación en España"
      : "Spain Education & Equivalency Advisory Report";

    wrapper.innerHTML = `
      <div style="background:#F0F4F9;color:#202124;padding:16px 26px;border-bottom:2px solid #1A73E8;display:flex;justify-content:space-between;align-items:center;gap:16px;">
        <div style="display:flex;align-items:center;gap:12px;">
          <img src="/images/email-official-logo.png" alt="CrossWorld" style="height:30px;width:auto;object-fit:contain;flex-shrink:0;" />
          <div style="${isRtl ? "border-right:1px solid #DADCE0;padding-right:10px;" : "border-left:1px solid #DADCE0;padding-left:10px;"}">
            <div style="font-size:13px;font-weight:700;color:#202124;" dir="ltr">CrossWorld Data Center</div>
            <div style="font-size:10.5px;color:${isInternal ? "#B45309" : "#5F6368"};font-weight:${isInternal ? "700" : "400"};margin-top:1px;">${escapeHtml(modeBadgeText)}</div>
          </div>
        </div>
        <div style="text-align:${isRtl ? "left" : "right"};font-size:10.5px;color:#5F6368;" dir="ltr">
          <div>Prepared: ${escapeHtml(today)}</div>
          <div>BOE / RUCT / TodoFP / HCCH</div>
        </div>
      </div>

      <div style="padding:22px 26px 26px 26px;">
        <h1 style="margin:0 0 6px 0;font-size:19px;font-weight:700;color:#032C48;line-height:1.45;">
          ${isRtl ? formatBidiLine(title || "ملخص الاستشارة") : escapeHtml(title || "Advisory Report")}
        </h1>
        ${subtitle
        ? `<div style="margin:0 0 16px 0;font-size:12px;color:#475569;padding-bottom:10px;border-bottom:1px solid #E2E8F0;">${isRtl ? formatBidiLine(subtitle) : escapeHtml(subtitle)}</div>`
        : `<div style="margin-bottom:14px;border-bottom:1px solid #E2E8F0;"></div>`
      }

        ${sectionsHtml}

        <div style="margin-top:18px;padding-top:10px;border-top:1px solid #CBD5E1;display:flex;justify-content:space-between;align-items:center;font-size:10.5px;color:#64748B;">
          <span>${isRtl ? "تم إعداد هذا التقرير عبر منصة الذكاء البحثي CrossWorld" : "Prepared with CrossWorld Research Intelligence Platform"}</span>
          <span dir="ltr">Verified: ${escapeHtml(today)} · crossworldspain.com</span>
        </div>
      </div>
    `;

    document.body.appendChild(wrapper);
    const imgs = Array.from(wrapper.querySelectorAll("img"));
    await Promise.all(
      imgs.map((img) =>
        img.complete
          ? Promise.resolve()
          : new Promise((resolve) => {
              img.onload = resolve;
              img.onerror = resolve;
            })
      )
    );
    await new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve, 120)));

    const totalHeight = wrapper.scrollHeight;
    const canvas = await html2canvas(wrapper, {
      scale: 2,
      useCORS: true,
      backgroundColor: "#FFFFFF",
      logging: false,
      width: 794,
      height: totalHeight,
      windowWidth: 794,
    });

    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
      compress: true,
    });

    const pageWidthMm = 210;
    const pageHeightMm = 285; // Leave 12mm clean bottom margin for native page numbers
    const pageHeightPx = Math.floor((canvas.width * pageHeightMm) / pageWidthMm);

    let offsetPx = 0;
    let pageIndex = 0;

    while (offsetPx < canvas.height) {
      const remainingPx = canvas.height - offsetPx;
      if (pageIndex > 0 && remainingPx < 30) break;

      const sliceHeightPx = Math.min(pageHeightPx, remainingPx);
      const pageCanvas = document.createElement("canvas");
      pageCanvas.width = canvas.width;
      pageCanvas.height = sliceHeightPx;

      const ctx = pageCanvas.getContext("2d");
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, pageCanvas.width, pageCanvas.height);
      ctx.drawImage(
        canvas,
        0,
        offsetPx,
        canvas.width,
        sliceHeightPx,
        0,
        0,
        canvas.width,
        sliceHeightPx
      );

      const pageImg = pageCanvas.toDataURL("image/png");
      const sliceHeightMm = (sliceHeightPx * pageWidthMm) / canvas.width;

      if (pageIndex > 0) pdf.addPage();
      pdf.addImage(pageImg, "PNG", 0, 0, pageWidthMm, sliceHeightMm, undefined, "FAST");

      offsetPx += sliceHeightPx;
      pageIndex += 1;
    }

    const totalPages = pdf.getNumberOfPages();
    for (let p = 1; p <= totalPages; p += 1) {
      pdf.setPage(p);
      pdf.setFontSize(8.5);
      pdf.setTextColor(100, 116, 139);
      pdf.text(`CrossWorld Spain · ${today} · Page ${p} of ${totalPages}`, pageWidthMm / 2, 293, {
        align: "center",
      });
    }

    const safeName =
      (fileNamePrefix || title || "crossworld-consultation")
        .replace(/[\u0600-\u06FF\s]+/g, "-")
        .replace(/[^a-zA-Z0-9_-]+/g, "")
        .replace(/^-+|-+$/g, "")
        .slice(0, 36) || "crossworld-consultation";

    pdf.save(`${safeName}_${today}.pdf`);
  toast.success(language === "ar" ? "تم تصدير ملف PDF بنجاح" : "PDF exported successfully");
    return true;
  } catch (err) {
    console.error("PDF export failed:", err);
    toast.error(language === "ar" ? "تعذر إنشاء ملف PDF" : "Failed to generate PDF");
    return false;
  } finally {
    if (wrapper && wrapper.parentNode) {
      wrapper.parentNode.removeChild(wrapper);
    }
  }
}
