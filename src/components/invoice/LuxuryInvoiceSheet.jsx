import React from "react";

/**
 * Minimal & Clean Luxury Travel Agency Invoice Sheet
 * Single One-Time Payment Version:
 * - Paid in full, no previous payments / no collected before
 * - Zero balance due
 * - Clean typography, generous whitespace, Royal Navy & Gold accents.
 */
export default function LuxuryInvoiceSheet({ invoice, printRef }) {
  const {
    invoiceNumber = "CW2026INV190",
    issueDate = new Date().toISOString().split("T")[0],
    currencySymbol = "€",
    clientName = "Mohamed Al-Mansoor",
    passportNumber = "",
    clientEmail = "",
    clientPhone = "",
    clientAddress = "",
    items = [],
    totalAmount = 0,
    subtotal = 0,
    taxRate = 0,
    taxAmount = 0,
    paymentMethod = "Bank Wire Transfer",
    paymentStatus = "PAID",
    commercialRegistry = "235",
    notes = "Thank you for choosing CrossWorld. One-time payment received in full.",
  } = invoice;

  const effectiveTotal = Number(totalAmount || 0);
  const effectiveSubtotal = Number(subtotal || totalAmount || 0);
  const effectiveTax = Number(taxAmount || 0);

  const formattedTotal = effectiveTotal.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const formattedSubtotal = effectiveSubtotal.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const formattedTax = effectiveTax.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  const getStatusBadge = () => {
    const status = (paymentStatus || "").toUpperCase();
    if (status.includes("PENDING")) {
      return {
        text: "PENDING PAYMENT",
        color: "text-amber-700",
      };
    }
    return {
      text: "PAID",
      color: "text-emerald-700",
    };
  };

  const statusInfo = getStatusBadge();

  return (
    <div
      ref={printRef}
      id="luxury-invoice-document"
      dir="ltr"
      className="luxury-invoice-sheet bg-white text-slate-800 font-sans mx-auto relative select-text flex flex-col justify-between text-left"
      style={{
        width: "794px",
        minHeight: "1123px",
        padding: "14mm 18mm 14mm 18mm",
        boxSizing: "border-box",
        backgroundColor: "#FFFFFF",
        color: "#1E293B",
        boxShadow: "0 20px 40px -10px rgba(0, 0, 0, 0.10)",
        fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
        direction: "ltr",
        textAlign: "left",
      }}
    >
      {/* ── MINIMAL HEADER ── */}
      <header className="relative z-10 border-b border-slate-200 pb-5 mb-6">
        <div className="flex justify-between items-start">
          {/* Company Branding */}
          <div className="flex items-center gap-3.5">
            <img
              src="/images/Navbarlogo.svg"
              alt="CrossWorld"
              className="h-11 w-11 object-contain flex-shrink-0"
              width={44}
              height={44}
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
            <div>
              <p className="text-xs font-semibold text-slate-700 leading-tight">
                CrossWorld Legal & Travel Solutions
              </p>
              <div className="text-[10px] text-slate-500 mt-1 space-y-0.5 leading-snug">
                <p>
                  <span className="font-semibold text-slate-700">C.R. NO. {commercialRegistry}</span>
                </p>
                <p>+34 624 783 598</p>
                <p>info@crossworldspain.com</p>
              </div>
            </div>
          </div>

          {/* Invoice Number & Status */}
          <div className="text-right">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              OFFICIAL INVOICE
            </span>
            <h1 className="text-xl font-bold font-mono text-black tracking-tight mt-0.5">
              {invoiceNumber}
            </h1>
            <div
              className={`mt-1 text-xs font-bold tracking-wider uppercase flex items-center justify-end gap-1.5 ${statusInfo.color}`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" />
              <span>{statusInfo.text}</span>
            </div>
          </div>
        </div>
      </header>

      {/* ── BILATERAL METADATA: CLIENT & INVOICE DETAILS ── */}
      <section className="relative z-10 flex justify-between items-start gap-8 mb-6 pb-6 border-b border-slate-100">
        {/* Client / Billed To */}
        <div className="flex-1">
          <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400 block mb-1.5">
            BILLED TO
          </span>
          <h2 className="text-lg font-bold text-slate-900 tracking-tight leading-tight">
            {clientName || "Valued Client"}
          </h2>
          <div className="mt-2 text-xs text-slate-600 space-y-1">
            {passportNumber && (
              <div>
                <span className="text-slate-400 font-sans">Passport / ID: </span>
                <span className="font-mono text-slate-700">{passportNumber}</span>
              </div>
            )}
            {clientPhone && (
              <div>
                <span className="text-slate-400 font-sans">Phone: </span>
                <span className="text-slate-700">{clientPhone.replace(/^phone:\s*/i, "")}</span>
              </div>
            )}
            {clientEmail && (
              <div>
                <span className="text-slate-400 font-sans">Email: </span>
                <span className="text-slate-700">{clientEmail.replace(/^email:\s*/i, "")}</span>
              </div>
            )}
            {clientAddress && (
              <div>
                <span className="text-slate-400 font-sans">Location: </span>
                <span className="text-slate-700">{clientAddress.replace(/^(location|address):\s*/i, "")}</span>
              </div>
            )}
          </div>
        </div>

        {/* Invoice Metadata & Payment Method */}
        <div className="flex flex-col justify-start items-end text-right space-y-2 text-xs">
          <div>
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">
              Issue Date
            </span>
            <span className="font-semibold text-slate-800">{issueDate}</span>
          </div>

          <div>
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">
              Payment Type
            </span>
            <span className="font-semibold text-emerald-700 inline-flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 inline-block" />
              One-Time Payment
            </span>
          </div>

          <div>
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">
              Payment Method
            </span>
            <span className="font-semibold text-slate-800">
              {paymentMethod || "Bank Wire Transfer"}
            </span>
          </div>
        </div>
      </section>

      {/* ── MINIMAL SERVICES TABLE ── */}
      <section className="relative z-10 mb-6">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b-2 border-slate-200 text-[#032C48]">
              <th className="py-2.5 px-3 font-bold text-[10px] tracking-wider uppercase w-10 text-center text-slate-400">
                #
              </th>
              <th className="py-2.5 px-3 font-bold text-[10px] tracking-wider uppercase">
                Description
              </th>
              <th className="py-2.5 px-3 font-bold text-[10px] tracking-wider uppercase text-center w-14">
                Qty
              </th>
              <th className="py-2.5 px-3 font-bold text-[10px] tracking-wider uppercase text-right w-24">
                Rate ({currencySymbol})
              </th>
              <th className="py-2.5 px-3 font-bold text-[10px] tracking-wider uppercase text-right w-28">
                Amount ({currencySymbol})
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items && items.length > 0 ? (
              items.map((item, index) => {
                const qty = Number(item.quantity || 1);
                const rate = Number(item.rate || 0);
                const lineTotal = Number(item.amount ?? qty * rate);
                return (
                  <tr key={item.id || index} className="hover:bg-slate-50/50">
                    <td className="py-3 px-3 text-center text-slate-400 font-medium">
                      {index + 1}
                    </td>
                    <td className="py-3 px-3">
                      <span className="font-bold text-slate-900 block leading-tight">
                        {item.title || "Travel Service"}
                      </span>
                      {item.description && (
                        <span className="text-[11px] text-slate-500 mt-0.5 block leading-normal whitespace-pre-line">
                          {item.description}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-3 text-center text-slate-700 font-medium">
                      {qty}
                    </td>
                    <td className="py-3 px-3 text-right text-slate-700 font-mono">
                      {rate.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3 px-3 text-right font-bold text-slate-900 font-mono">
                      {lineTotal.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={5} className="py-6 text-center text-slate-400 italic">
                  No individual items specified.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </section>

      {/* ── CLEAN FINANCIAL BREAKDOWN (ONE-TIME PAYMENT ONLY - NO BALANCE DUE) ── */}
      <section className="relative z-10 flex justify-between items-start gap-8 mb-6 pt-4 border-t border-slate-200">
        {/* Left Side: Notes & Official Confirmation */}
        <div className="flex-1 text-xs text-slate-500">
          {notes && (
            <div>
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block mb-1">
                Notes & Terms
              </span>
              <p className="text-xs text-slate-600 leading-relaxed italic">{notes}</p>
            </div>
          )}
        </div>

        {/* Right Side: Tally Breakdown */}
        <div className="w-[320px] max-w-full space-y-2 text-xs">
          {/* Subtotal */}
          <div className="flex justify-between text-slate-500 font-medium pb-1.5 border-b border-slate-100">
            <span>Subtotal:</span>
            <span className="font-mono text-slate-700">
              {currencySymbol} {formattedSubtotal}
            </span>
          </div>

          {/* Tax Amount if configured */}
          {effectiveTax > 0 && (
            <div className="flex justify-between text-slate-500 font-medium pb-1.5 border-b border-slate-100">
              <span>VAT / Tax ({taxRate || 0}%):</span>
              <span className="font-mono text-slate-700">
                {currencySymbol} {formattedTax}
              </span>
            </div>
          )}

          {/* TOTAL PAID - Minimal & Clean */}
          <div className="flex justify-between items-center px-4 py-3 rounded-lg border border-slate-200 bg-slate-50/70">
            <span className="text-xs uppercase font-bold tracking-wider text-slate-800">
              Total Paid
            </span>
            <span className="text-xl font-bold font-mono tracking-tight text-slate-900">
              {currencySymbol} {formattedTotal}
            </span>
          </div>
        </div>
      </section>

      {/* ── MINIMAL FOOTER ── */}
      <footer className="relative z-10 pt-6 border-t border-slate-100 mt-auto w-full text-center">
        <div className="flex flex-col items-center justify-center text-xs space-y-1 w-full text-center mx-auto">
          <p className="font-semibold text-slate-700 text-center w-full">
            CrossWorld Legal & Travel Solutions
          </p>
          <p className="text-[10px] text-slate-400 text-center w-full">
            Limited Liability Company • C.R. NO. {commercialRegistry}
          </p>
        </div>
      </footer>
    </div>
  );
}
