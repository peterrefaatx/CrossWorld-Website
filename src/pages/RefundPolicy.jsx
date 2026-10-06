import React, { memo } from "react";
import SEO from "@/components/SEO";
import { CONTACT } from "@/config/constants";

function RefundPolicy() {
  return (
    <div dir="ltr" className="min-h-screen bg-[#F8FAFB] py-10 sm:py-14 md:py-20 px-4 sm:px-6 font-roboto text-slate-900">
      <SEO
        titleKey="seo.refundPolicy.title"
        descriptionKey="seo.refundPolicy.description"
        noindex={true}
      />

      {/* Plain White Container: 80% width, no shadows, no strokes/borders, no rounded corners */}
      <div className="w-[80%] mx-auto bg-white p-6 sm:p-12 md:p-16 rounded-none shadow-none border-0">
        <h1 className="text-3xl sm:text-4xl font-bold mb-6 text-slate-900 tracking-tight">
          Refund Policy
        </h1>

        <div className="space-y-6 text-[15px] sm:text-base leading-relaxed text-slate-800 font-normal">
          <p>
            CrossWorld Spain would like to advise and make aware that all fees are set based on the common standard of process and that if additional requirements are requested, additional fees may apply.
          </p>

          <div className="pt-4">
            <h2 className="text-xl sm:text-2xl font-bold mb-3 text-slate-900">
              1. Rejections
            </h2>
            <p>
              Fees paid by the client are fully non-refundable in the case where a file has been rejected for reasons the respective governments deem inadmissible. If a file has been rejected due to negligence on behalf of CrossWorld Spain, fees paid may be refunded.
            </p>
          </div>

          <div className="pt-4">
            <h2 className="text-xl sm:text-2xl font-bold mb-3 text-slate-900">
              2. Discontinuation of Services
            </h2>
            <p>
              In the case of a client providing written notice to CrossWorld Spain to discontinue services in progress, CrossWorld Spain shall immediately take all steps necessary to cancel the client’s application. However, the client acknowledges and agrees that fees have been fully earned by CrossWorld Spain and are non-refundable. The client further acknowledges and agrees that the fees are intended to reimburse CrossWorld Spain’s professional consulting time, services and legal expenses directly incurred by CrossWorld Spain on behalf of the CLIENT pursuant to their service agreement.
            </p>
          </div>

          <div className="pt-6 border-t border-slate-200 mt-8 space-y-1 text-sm sm:text-base">
            <p>
              Email:{" "}
              <a
                href={`mailto:${CONTACT.email || "info@crossworldspain.com"}`}
                className="text-blue-600 hover:underline"
              >
                {CONTACT.email || "info@crossworldspain.com"}
              </a>
            </p>
            <p>Address:</p>
            <p className="font-medium text-slate-900">CrossWorld Spain</p>
            <p className="text-slate-700">
              {CONTACT.address || "Av. de los Pirineos, 9, 28703 San Sebastián de los Reyes, Madrid, Spain"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default memo(RefundPolicy);
