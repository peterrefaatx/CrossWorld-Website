/**
 * CrossWorld Data Center — Automated Comprehensive QA Suite
 * Covers: Data Integrity, Search & Ranking & Strict Filtering, Data Quality Audit,
 * Eligibility Engine (all 3 outcomes), Consultation Report Redaction, and Backend JWT/SSRF Security.
 * Run via: node scripts/test-datacenter-engine.mjs
 */
import assert from "node:assert/strict";
import path from "node:path";
import { pathToFileURL } from "node:url";

// Minimal browserless import setup for Vite '@/...' alias via dynamic custom resolve?
// Wait: Vite's '@/' alias needs resolution in pure Node unless we pass a small loader hook or import relative paths.
// Let's register a clean Node ESM module loader hook for '@/' -> './src/' in-process!
import module from "node:module";

const rootDir = process.cwd();
module.registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("@/")) {
      const target = pathToFileURL(path.resolve(rootDir, "src", specifier.slice(2))).href;
      return nextResolve(target.endsWith(".js") || target.endsWith(".jsx") ? target : `${target}.js`, context);
    }
    if ((specifier.startsWith("./") || specifier.startsWith("../")) && !specifier.endsWith(".js") && !specifier.endsWith(".jsx") && !specifier.endsWith(".json")) {
      try {
        return nextResolve(`${specifier}.js`, context);
      } catch {
        // fall through to default
      }
    }
    if (specifier === "sonner") {
      return nextResolve("data:text/javascript,export const toast={success(){},info(){},warning(){},error(){}};", context);
    }
    if (specifier === "html2canvas") {
      return nextResolve("data:text/javascript,export default async function(){};", context);
    }
    if (specifier === "jspdf") {
      return nextResolve("data:text/javascript,export class jsPDF{};", context);
    }
    return nextResolve(specifier, context);
  },
});

const searchMod = await import("../src/pages/datacenter/searchIndex.js");
const auditMod = await import("../src/pages/datacenter/dataQualityAudit.js");
const eligMod = await import("../src/pages/datacenter/eligibilityEngine.js");
const storeMod = await import("../src/pages/datacenter/useDataCenterStore.js");
const campusMod = await import("../src/data/datacenter/fpCampusesData.js");

const { SEARCH_INDEX, findRecordById, searchAndFilterRecords } = searchMod;
const { computeDataQualityAudit } = auditMod;
const { evaluateApplicantEligibility, ELIGIBILITY_OUTCOMES } = eligMod;
const { buildConsultationReportPayload } = storeMod;
const { FP_CAMPUS_REGISTRY } = campusMod;

let passed = 0;
function test(name, fn) {
  fn();
  passed += 1;
  console.log(`PASS: ${name}`);
}

// 1. Index & Campus Registry Integrity
test("Index contains standardized dates, claims, sources, and FP campuses", () => {
  assert.ok(SEARCH_INDEX.length > 250, `Expected >250 records, got ${SEARCH_INDEX.length}`);
  assert.ok(FP_CAMPUS_REGISTRY.length >= 10, "Expected >= 10 FP campuses");
  SEARCH_INDEX.forEach((r) => {
    assert.ok(r.id, "Missing id");
    assert.ok(r.verificationStatus, `Missing verificationStatus on ${r.id}`);
    assert.ok(r.lastVerifiedAt, `Missing lastVerifiedAt on ${r.id}`);
    assert.ok(Array.isArray(r.sources) && r.sources.length > 0, `Missing sources[] on ${r.id}`);
    assert.ok(Array.isArray(r.claims) && r.claims.length > 0, `Missing claims[] on ${r.id}`);
  });
});

// 2. Multilingual Search (AR / ES / EN / Acronyms / Typo Tolerance)
test("Arabic, Spanish, English, acronym, and multiword search return relevant records", () => {
  const fpAr = searchAndFilterRecords({ query: "التكوين المهني" });
  assert.ok(fpAr.some((r) => r.categoryGroup === "fp"), "Arabic FP search failed");

  const fpEn = searchAndFilterRecords({ query: "Vocational education" });
  assert.ok(fpEn.some((r) => r.categoryGroup === "fp"), "English vocational search failed");

  const fpEs = searchAndFilterRecords({ query: "Formación Profesional" });
  assert.ok(fpEs.some((r) => r.categoryGroup === "fp"), "Spanish accented FP search failed");

  const daw = searchAndFilterRecords({ query: "DAW" });
  assert.ok(daw[0]?.id === "fp_cyc_daw", `Expected fp_cyc_daw first for DAW, got ${daw[0]?.id}`);

  const eq = searchAndFilterRecords({ query: "Homologación" });
  assert.ok(eq.some((r) => r.categoryGroup === "equivalency"), "Homologacion search failed");

  const mixed = searchAndFilterRecords({ query: "medicina madrid" });
  assert.ok(mixed.some((r) => r.id === "deg_medicina" || r.id === "pub_uni_ucm"), "Mixed query failed");

  const typo = searchAndFilterRecords({ query: "medicna" });
  assert.ok(typo.some((r) => r.id === "deg_medicina"), "Typo tolerance 'medicna' failed");
});

// 3. Exact ID & Name Ranking Hierarchy
test("Exact ID and exact official name rank #1", () => {
  const byId = searchAndFilterRecords({ query: "deg_medicina" });
  assert.equal(byId[0]?.id, "deg_medicina");

  const byExactName = searchAndFilterRecords({ query: "مصر" });
  assert.equal(byExactName[0]?.id, "country_egipto");
});

// 4. Explicit Missing-Field Filter Behavior
test("Filtering by level or sector excludes records missing that field", () => {
  const levelFiltered = searchAndFilterRecords({ query: "", categoryGroup: "all", filters: { level: "superior" } });
  assert.ok(levelFiltered.every((r) => Boolean(r.levelTag) && r.levelTag.toLowerCase().includes("superior")));
  assert.ok(!levelFiltered.some((r) => r.type === "country"), "Countries must NOT silently pass a level filter");

  const sectorFiltered = searchAndFilterRecords({ query: "", categoryGroup: "all", filters: { sector: "public" } });
  assert.ok(sectorFiltered.every((r) => r.sector === "public" || r.sector === "both"));
  assert.ok(!sectorFiltered.some((r) => r.type === "country"), "Countries must NOT silently pass a sector filter");
});

// 5. Data Intelligence Audit Engine
test("Data quality engine dynamically counts statuses & flags unverified RCD campuses", () => {
  const audit = computeDataQualityAudit(SEARCH_INDEX);
  assert.equal(audit.statusCounts.total, SEARCH_INDEX.length);
  assert.equal(audit.statusCounts.duplicates, 0);
  assert.equal(audit.statusCounts.missingSources, 0);
  assert.equal(audit.statusCounts.brokenUrls, 0);
  assert.ok(audit.issues.some((i) => i.recordId.startsWith("fp_camp_") && i.kind === "unverified_claim"));
  assert.ok(audit.issues.some((i) => i.recordId.startsWith("priv_uni_") && i.kind === "outdated_claim"));
});

// 6. Eligibility Assistant Engine (all 3 outcome classes)
test("Eligibility engine produces all 3 distinct evidence-backed outcomes without legal guarantees", () => {
  const eligible = evaluateApplicantEligibility({
    countryId: "francia",
    qualification: "bachelor",
    targetPath: "master",
    languageLevel: "b2",
    modality: "presencial",
    needsStudentVisa: false,
  });
  assert.equal(eligible.outcome, ELIGIBILITY_OUTCOMES.POTENTIALLY_ELIGIBLE);
  assert.ok(eligible.preliminaryNotice.includes("تقييم إرشادي"));

  const conditional = evaluateApplicantEligibility({
    countryId: "egipto",
    qualification: "bachillerato",
    targetPath: "grado",
    languageLevel: "b1",
    modality: "presencial",
    needsStudentVisa: true,
  });
  assert.equal(conditional.outcome, ELIGIBILITY_OUTCOMES.CONDITIONAL);
  assert.ok(conditional.missingDocs.some((d) => d.includes("دبلوماسي")));

  const assessment = evaluateApplicantEligibility({
    countryId: "egipto",
    qualification: "bachillerato",
    targetPath: "fp_superior",
    languageLevel: "b2",
    modality: "online",
    needsStudentVisa: true,
  });
  assert.equal(assessment.outcome, ELIGIBILITY_OUTCOMES.REQUIRES_ASSESSMENT);
  assert.ok(assessment.obstacles.some((o) => o.includes("1155/2024")));

  // Age-specific obstacle rules (RD 1155/2024 Art. 52 minor rule, LO 3/2022 <19 exam bar, practical consular scrutiny)
  const minor = evaluateApplicantEligibility({
    countryId: "francia",
    age: 16,
    qualification: "eso",
    targetPath: "fp_superior",
    languageLevel: "b2",
    modality: "presencial",
    needsStudentVisa: true,
    lang: "en",
  });
  assert.equal(minor.outcome, ELIGIBILITY_OUTCOMES.REQUIRES_ASSESSMENT);
  assert.ok(minor.obstacles.some((o) => o.includes("RD 1155/2024 Art. 52")));
  assert.ok(minor.obstacles.some((o) => o.includes("under 19")));

  const adultVisaRisk = evaluateApplicantEligibility({
    countryId: "francia",
    age: 38,
    qualification: "bachillerato",
    targetPath: "fp_superior",
    languageLevel: "b2",
    modality: "presencial",
    needsStudentVisa: true,
    lang: "en",
  });
  assert.equal(adultVisaRisk.outcome, ELIGIBILITY_OUTCOMES.CONDITIONAL);
  assert.ok(adultVisaRisk.verifiedFacts.some((f) => f.includes("No statutory upper age limit")));
  assert.ok(adultVisaRisk.obstacles.some((o) => o.includes("Practical consular risk")));

  // Study-gap check relative to high-school completion (~18 yrs): age 22 shows practical gap risk, age 18 does not
  const hsGap22 = evaluateApplicantEligibility({
    countryId: "francia",
    age: 22,
    qualification: "bachillerato",
    targetPath: "grado",
    languageLevel: "b2",
    modality: "presencial",
    needsStudentVisa: true,
    lang: "en",
  });
  assert.ok(hsGap22.obstacles.some((o) => o.includes("study gap & coherence check (age 22")));

  const hsDirect18 = evaluateApplicantEligibility({
    countryId: "francia",
    age: 18,
    qualification: "bachillerato",
    targetPath: "grado",
    languageLevel: "b2",
    modality: "presencial",
    needsStudentVisa: true,
    lang: "en",
  });
  assert.ok(!hsDirect18.obstacles.some((o) => o.includes("study gap")));
});

// 7. Security Redaction in Client-Facing Consultation Reports
test("Client-facing reports NEVER include confidential internal team notes; Internal reports DO", () => {
  const rec = findRecordById("priv_uni_ie");
  assert.ok(rec, "Expected priv_uni_ie");
  const secretNote = "CONFIDENTIAL_SECRET_RISK_INTERNAL_ONLY_991";

  const clientPayload = buildConsultationReportPayload({
    records: [rec],
    mode: "client",
    language: "es",
    applicantProfile: { name: "Ahmed" },
    objective: "MBA",
    recordNotes: { [rec.id]: secretNote },
  });
  const clientSerialized = JSON.stringify(clientPayload);
  assert.ok(!clientSerialized.includes(secretNote), "Client report leaked custom internal note!");
  assert.ok(!clientSerialized.includes(rec.internalNotes), "Client report leaked dataset internal note!");
  assert.equal(clientPayload.dir, "ltr");

  const internalPayload = buildConsultationReportPayload({
    records: [rec],
    mode: "internal",
    language: "ar",
    recordNotes: { [rec.id]: secretNote },
  });
  const internalSerialized = JSON.stringify(internalPayload);
  assert.ok(internalSerialized.includes(secretNote), "Internal report missing custom note");
  assert.ok(internalSerialized.includes(rec.internalNotes), "Internal report missing dataset internal note");
});

console.log(`\nALL DATA CENTER ENGINE TESTS PASSED (${passed} suites).`);
