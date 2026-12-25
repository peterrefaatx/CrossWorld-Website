# Non-Lucrative Residence Documents Checklist (Saudi Arabia) — Design

## Intent & Why
Create a printable, bilingual (EN/AR) 3-page A4 document for Spain's **Non-Lucrative Residence Visa (NLV)** submitted in person through the **Embassy of Spain in Riyadh / BLS International (Saudi Arabia)**, matching CrossWorld's existing `docs/Digital Nomad Documents.html`.

Pages 1–2 present the concise 11-item checklist; Page 3 provides a dedicated **Financial Solvency Guide** tailored to Riyadh Embassy standards to strengthen approval chances.

Audience: Saudi nationals, expatriate residents in Saudi Arabia (Iqama holders), and accompanying families (spouse and dependent children).

## Goals
- Match the exact CrossWorld brand identity, typography (`Open Sans`, `Cairo`, `Space Grotesk`), colors (`#032C48`, `#F15F22`), left half-navy/half-orange stripe, watermark logo, header logo, QR strip (`crossworldspain.com/linktree`), and Madrid footer from `docs/Digital Nomad Documents.html`.
- Keep every item description concise and scannable (same editorial density as the DNV checklist, without euro thresholds or Dec 31 bank-balance details).
- Distinguish universally required items (`Required / مطلوب`) from conditional ones (`Residents / للمقيمين`, `Families / للعائلات`, `If Applicable / عند الانطباق`) with a subtle secondary badge style.
- Fit strictly on **3 A4 pages** (`210mm × 297mm`) with no overflow or clipping on screen or in `@media print`.
- Keep Pages 1–2 concise; place all IPREM thresholds, Riyadh bank-certificate requirements, passive-income sources, and refusal triggers on Page 3.

## Non-Goals
- No React page, route, or i18n/article edits inside `src/`.
- No BLS appointment booking walkthrough or consular fee schedule table.
- No extra general notes box above the QR strip on Page 2 (QR strip lives on Page 3).
- Do not promise or "guarantee" approval — frame Page 3 around strengthening / maximizing approval chances.

## Anti-Goals
- Do not carry over DNV-only requirements (Schengen visa entry, remote work contract, company activity proof, freelancer registration, 2-year criminal record, CV).
- Do not spill onto a 4th page or overcrowd any page.

## Constraints
- Output file (proposed): `docs/Non-Lucrative Residence Documents.html`, reusing the same relative asset paths as `docs/Digital Nomad Documents.html` (`../public/favicon-light.svg`, `../public/images/Navbarlogo.svg`, `../public/images/logo last.svg`, `../public/images/crossworld_qr.svg`).
- Wrap Latin codes/numbers (`EX-01`, `Modelo 790-052`, `Sin Copagos`, `BLS`, `18+`, `2005`) in `<bdi>` / `dir="ltr"` inside Arabic RTL blocks.
- Keep Apostille/legalization and sworn Spanish translation notes brief and inside the relevant items (`07`, `08`, `10`, `11`).
- Use highlights (`.doc-highlight`) sparingly for key periods/codes (`5 years / 5 سنوات`, `1 year / سنة`, `2005`).

## Approaches Considered
1. **Approach A — Exact 2-page A4 mirror of DNV (Chosen):**
   Same layout and chrome with no extra notes banner. Page 1 holds items `01–05` (under header + hero with `NLV` watermark); Page 2 holds items `06–11` plus QR strip and footer. One subtle secondary badge style differentiates conditional items from `Required / مطلوب`.
   *Trade-off:* Keeps the DNV document's crisp breathing room and lightweight feel; brief Apostille/translation reminders stay inline inside relevant items.
2. **Approach B — 2 pages + compact notes strip above the QR code (Rejected):**
   Same 2 pages plus a slim bilingual banner summarizing Apostille vs. consular legalization, sworn translation, no-work rule, and BLS submission.
   *Trade-off:* Removes per-item repetition but tightens vertical space on Page 2 alongside 6 items + QR strip.
3. **Approach C — 3-page guide (Rejected):**
   Adds IPREM table and BLS submission steps.
   *Trade-off:* Breaks the quick, shareable 2-page checklist format.

## Content Plan (11 Items, Concise EN/AR)

### Hero
- Watermark: `NLV`
- Title: `Non-Lucrative Residence` / `الإقامة غير الربحية`
- Subtitle: Concise statement that these are the required documents for personal submission via the Spanish Embassy / BLS in Saudi Arabia, including expatriate residents and families.

### Page 1 (`01–05`)
1. **Valid Passport & Personal Photos** / **جواز السفر والصور الشخصية** — `Required / مطلوب`
   Valid passport (at least 18 months validity per Riyadh Embassy rules, 2 blank pages, clear copy of all pages) plus 2 recent `35×45 mm` white-background photos.
2. **Official Application Forms & Fees** / **نماذج التقديم الرسمية والرسوم** — `Required / مطلوب`
   Completed and signed National Visa application form and `EX-01` form for each applicant (signed by parent/guardian for minors), plus `Modelo 790-052` fee.
3. **Motivation Letter** / **خطاب الدوافع** — `Required / مطلوب`
   Signed letter addressed to the Consul of Spain explaining the reasons for moving to Spain.
4. **Valid Saudi Residency (Iqama)** / **إثبات الإقامة القانونية في السعودية** — `Residents / للمقيمين`
   Copy of valid Iqama and Absher printout showing residency validity, exit/re-entry status, and registered dependents (if any).
   Copy of valid Iqama and Exit/Re-entry document (translated into Spanish, per Riyadh Embassy PDF item 14), plus Absher printout showing residency validity and registered dependents (if any).
5. **Proof of Sufficient Financial Means** / **إثبات الموارد المالية** — `Required / مطلوب`
   Official stamped bank statement or proof of regular passive income (pension, rental income, dividends) covering the main applicant and dependents (with brief pointer to Page 3).

### Page 2 (`06–11`)
6. **Private Spanish Health Insurance** / **التأمين الصحي الإسباني الخاص** — `Required / مطلوب`
   Policy from an authorized insurer in Spain providing full 1-year coverage with no co-payments (`Sin Copagos`) and no waiting periods.
7. **Criminal Record Certificate** / **شهادة السجل الجنائي** — `Required / مطلوب`
   For applicants aged `18+`, covering the last **5 years** from Saudi Arabia (via Absher) and any other country resided in. Apostilled (or legalized) with sworn Spanish translation.
8. **Official Medical Certificate** / **الشهادة الطبية الرسمية** — `Required / مطلوب`
   Confirming freedom from diseases under International Health Regulations **2005**. Apostilled (or legalized) with sworn Spanish translation.
7. **Criminal Record Certificate** / **شهادة السجل الجنائي** — `Required / مطلوب` + `Apostille / أبوستيل`
   For applicants aged `18+`, covering the last **5 years** from Saudi Arabia (via Absher) and any other country resided in. Apostilled (or legalized); document and apostille translated into Spanish.
8. **Official Medical Certificate** / **الشهادة الطبية الرسمية** — `Required / مطلوب` + `Apostille / أبوستيل`
   Confirming freedom from diseases under International Health Regulations **2005**. Apostilled (or legalized); document and apostille translated into Spanish.
9. **Proof of Accommodation in Spain** / **إثبات السكن في إسبانيا** — `Required / مطلوب`
   Valid rental contract or property ownership deed in Spain.
10. **Family Relationship Certificates** / **إثبات صلة القرابة** — `Families / للعائلات`
    Marriage certificate and children's birth certificates. Apostilled (or consularly legalized) with sworn Spanish translation.
11. **Additional Documents for Minors** / **مستندات إضافية للقُصّر** — `If Applicable / عند الانطباق`
    Notarized consent from the non-applying parent when applying with only one parent. Apostilled (or legalized) with sworn Spanish translation.
   Valid rental contract or property ownership deed in Spain (verified in Riyadh Embassy PDF item 11).
10. **Family Relationship Certificates** / **إثبات صلة القرابة** — `Families / للعائلات` + `Apostille / أبوستيل`
    Marriage certificate and children's birth certificates. Apostilled (or legalized); document and apostille translated into Spanish.
11. **Additional Documents for Minors** / **مستندات إضافية للقُصّر** — `If Applicable / عند الانطباق` + `Apostille / أبوستيل`
    Notarized consent from the non-applying parent when applying with only one parent. Apostilled (or legalized); document and apostille translated into Spanish.

### Page 3 — Financial Solvency (Added by User)
Added as Page 3 inside the same PDF (Option A chosen over a standalone file) so every applicant sees the bank-file requirements alongside the checklist:
1. **IPREM 2026 Minimums & Safety Cushion** — Household table (`400%` main applicant €2,400/mo / €28,800/yr; couple €3,000 / €36,000; family of 3 €3,600 / €43,200; family of 4 €4,200 / €50,400; `+100%` / +€600 / +€7,200 per extra dependent) + recommended `15%–20%` buffer above minimum.
2. **Bank Certificate Requirements (Embassy of Spain in Riyadh)** — Bank full details (name, address, email, phone), account holder/IBAN & opening date, **Dec 31 balance** of the previous year, **annual average balance**, issued in English with original bank stamp (no apostille required).
2. **Bank Certificate Requirements (Embassy of Spain in Riyadh)** — Bank full details (name, address, email, phone), account holder/IBAN & opening date, **Dec 31 balance** of the previous year, **annual average balance**, original bank stamp + Spanish translation (per Riyadh Embassy PDF `All original documents must be translated into Spanish`; no apostille required for private bank letters).
3. **Accepted Passive Income Sources (Combinable)** — 2×2 grid: liquid savings/deposits, pensions/retirement, rental income, dividends & investments.
4. **Common Refusal Triggers to Avoid** — Missing Dec 31 or average balance, sudden unexplained lump-sum deposit, active salary/remote-work transfers, mismatched numbers across documents, missing original bank stamp or non-English statement.
4. **Common Refusal Triggers to Avoid** — Missing Dec 31 or average balance, sudden unexplained lump-sum deposit, active salary/remote-work transfers, mismatched numbers across documents, missing original bank stamp or Spanish translation.
5. **QR Strip + `Page 3 of 3` Footer.**

## Left to Builder
- Conditional badge palette (subtle secondary treatment matching CrossWorld's palette, distinct from solid navy `Required / مطلوب`).
- Exact Page 2 item vertical padding/spacing so items `06–11`, QR strip, and footer fit comfortably within `297mm` with zero clipping (verified via browser rendering/measurement).
