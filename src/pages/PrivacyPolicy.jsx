import React, { memo } from "react";
import SEO from "@/components/SEO";
import { privacyPolicyContent } from "@/data/privacyPolicyData";

function PrivacyPolicy() {
  const content = privacyPolicyContent.en;

  return (
    <div dir="ltr" className="min-h-screen bg-[#F8FAFB] py-10 sm:py-14 md:py-20 px-4 sm:px-6 font-roboto text-slate-900">
      <SEO
        titleKey="Privacy Policy | CrossWorld Spain"
        descriptionKey="CrossWorld Spain Privacy Policy and personal data protection practices."
      />

      {/* Plain White Container: 80% width, no shadows, no strokes/borders, no rounded corners */}
      <div className="w-[80%] mx-auto bg-white p-6 sm:p-12 md:p-16 rounded-none shadow-none border-0">
        <h1 className="text-3xl sm:text-4xl font-bold mb-3 text-slate-900 tracking-tight">
          Privacy Policy
        </h1>
        <p className="text-sm text-slate-500 mb-8 font-normal">
          Last Updated: September 2026
        </p>

        <div className="space-y-6 text-[15px] sm:text-base leading-relaxed text-slate-800 font-normal">
          <p>
            This Privacy Policy explains how CrossWorld Spain ("CrossWorld", "we", "us", or "our") collects, uses, stores, shares, and protects personal information when you visit our website, contact us, request our services, or become a client.
          </p>

          <p>
            By using our website or providing information to us, you acknowledge that you have read and understood this Privacy Policy.
          </p>

          {content.sections.map((section) => (
            <div key={section.id} className="pt-6">
              <h2 className="text-xl sm:text-2xl font-bold mb-4 text-slate-900">
                {section.num}. {section.title}
              </h2>

              {section.content && (
                <div className="space-y-3">
                  {section.content.map((p, idx) => (
                    <p key={idx}>{p}</p>
                  ))}
                </div>
              )}

              {section.lead && <p className="mb-3">{section.lead}</p>}

              {section.subsections && (
                <div className="space-y-5 mt-3">
                  {section.subsections.map((sub, sIdx) => (
                    <div key={sIdx} className="space-y-2">
                      <h3 className="text-lg font-semibold text-slate-900">
                        {sub.title}
                      </h3>
                      {sub.lead && <p>{sub.lead}</p>}
                      {sub.bullets && (
                        <ul className="list-disc list-inside space-y-1.5 pl-2 sm:pl-4">
                          {sub.bullets.map((b, bIdx) => (
                            <li key={bIdx}>{b}</li>
                          ))}
                        </ul>
                      )}
                      {sub.note && (
                        <p className="text-sm text-slate-600 italic mt-2">
                          {sub.note}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {section.bullets && (
                <ul className="list-disc list-inside space-y-1.5 pl-2 sm:pl-4 my-3">
                  {section.bullets.map((b, bIdx) => (
                    <li key={bIdx}>{b}</li>
                  ))}
                </ul>
              )}

              {section.paragraphs && (
                <div className="space-y-3 mt-3">
                  {section.paragraphs.map((p, idx) => (
                    <p key={idx}>{p}</p>
                  ))}
                </div>
              )}

              {section.items && (
                <div className="space-y-3 my-3">
                  {section.items.map((item, idx) => (
                    <p key={idx}>
                      <strong>{item.term}:</strong> {item.desc}
                    </p>
                  ))}
                </div>
              )}

              {section.closing && (
                <p className="mt-3 text-sm text-slate-600">{section.closing}</p>
              )}

              {section.contactDetails && (
                <div className="mt-3 space-y-1">
                  <p><strong>{section.contactDetails.name}</strong></p>
                  <p>Website: <a href={section.contactDetails.website} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">{section.contactDetails.website}</a></p>
                  <p>Email: <a href={`mailto:${section.contactDetails.email}`} className="text-blue-600 hover:underline">{section.contactDetails.email}</a></p>
                  <p>Address: {section.contactDetails.address}</p>
                </div>
              )}
            </div>
          ))}

          {content.legalDisclaimer && (
            <p className="pt-8 text-xs text-slate-500 border-t border-slate-200 mt-8 leading-relaxed">
              {content.legalDisclaimer}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default memo(PrivacyPolicy);
