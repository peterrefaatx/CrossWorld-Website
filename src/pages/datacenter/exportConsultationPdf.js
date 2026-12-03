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
 * Generates a real A4 RTL Arabic + mixed Spanish PDF using browser shaping (Cairo/Roboto) + html2canvas + multi-page jsPDF.
 */
export async function exportConsultationPdf({ title, subtitle, sections = [], fileNamePrefix }) {
  let wrapper = null;
  try {
    const today = new Date().toISOString().split("T")[0];

    if (typeof document !== "undefined" && document.fonts?.ready) {
      await document.fonts.ready;
    }

    wrapper = document.createElement("div");
    wrapper.setAttribute("dir", "rtl");
    wrapper.setAttribute("lang", "ar");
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
        const linesHtml = (sec.lines || [])
          .filter(Boolean)
          .map(
            (line) => `
              <div style="display:flex;align-items:flex-start;gap:8px;margin:0 0 6px 0;font-size:12.5px;line-height:1.7;color:#1E293B;">
                <span style="color:#EA580C;font-weight:700;flex-shrink:0;">•</span>
                <div style="flex:1;min-width:0;">${formatBidiLine(line)}</div>
              </div>
            `
          )
          .join("");

        return `
          <div style="margin:0 0 14px 0;padding:12px 14px;border:1px solid #E2E8F0;border-radius:8px;background:#F8FAFC;break-inside:avoid;">
            <div style="font-weight:700;font-size:13.5px;color:#032C48;margin-bottom:8px;padding-bottom:6px;border-bottom:1px solid #E2E8F0;">
              ${formatBidiLine(sec.heading || "")}
            </div>
            ${linesHtml}
          </div>
        `;
      })
      .join("");

    wrapper.innerHTML = `
      <div style="background:#F0F4F9;color:#202124;padding:16px 26px;border-bottom:2px solid #1A73E8;display:flex;justify-content:space-between;align-items:center;gap:16px;">
        <div style="display:flex;align-items:center;gap:12px;">
          <img src="/images/email-official-logo.png" alt="CrossWorld" style="height:30px;width:auto;object-fit:contain;flex-shrink:0;" />
          <div style="border-right:1px solid #DADCE0;padding-right:10px;">
            <div style="font-size:13px;font-weight:700;color:#202124;" dir="ltr">Data Center</div>
            <div style="font-size:10.5px;color:#5F6368;margin-top:1px;">ملخص استشارة الدراسة والاعتراف الأكاديمي في إسبانيا</div>
          </div>
        </div>
        <div style="text-align:left;font-size:10.5px;color:#5F6368;" dir="ltr">
          <div>Date: ${escapeHtml(today)}</div>
          <div>Sources: BOE / RUCT / TodoFP / HCCH</div>
        </div>
      </div>

      <div style="padding:22px 26px 26px 26px;">
        <h1 style="margin:0 0 6px 0;font-size:19px;font-weight:700;color:#032C48;line-height:1.45;">
          ${formatBidiLine(title || "ملخص الاستشارة")}
        </h1>
        ${subtitle
        ? `<div style="margin:0 0 16px 0;font-size:12px;color:#475569;padding-bottom:10px;border-bottom:1px solid #E2E8F0;">${formatBidiLine(subtitle)}</div>`
        : `<div style="margin-bottom:14px;border-bottom:1px solid #E2E8F0;"></div>`
      }

        ${sectionsHtml}

        <div style="margin-top:18px;padding-top:10px;border-top:1px solid #CBD5E1;display:flex;justify-content:space-between;align-items:center;font-size:10.5px;color:#64748B;">
          <span>تم إعداد هذا الملخص للاستشارة عبر مركز بيانات CrossWorld</span>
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
    const pageHeightMm = 297;
    const pageHeightPx = Math.floor((canvas.width * pageHeightMm) / pageWidthMm);

    let offsetPx = 0;
    let pageIndex = 0;

    while (offsetPx < canvas.height) {
      const remainingPx = canvas.height - offsetPx;
      // Avoid creating a nearly empty orphan page due to 1-10px rounding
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

    const safeName =
      (fileNamePrefix || title || "crossworld-consultation")
        .replace(/[\u0600-\u06FF\s]+/g, "-")
        .replace(/[^a-zA-Z0-9_-]+/g, "")
        .replace(/^-+|-+$/g, "")
        .slice(0, 36) || "crossworld-consultation";

    pdf.save(`${safeName}_${today}.pdf`);
    toast.success("تم تصدير ملف PDF بنجاح");
    return true;
  } catch (err) {
    console.error("PDF export failed:", err);
    toast.error("تعذر إنشاء ملف PDF");
    return false;
  } finally {
    if (wrapper && wrapper.parentNode) {
      wrapper.parentNode.removeChild(wrapper);
    }
  }
}
