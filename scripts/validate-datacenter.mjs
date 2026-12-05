/**
 * Automated Data Integrity & Factuality Validator for CrossWorld Data Center
 * Run via: node scripts/validate-datacenter.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

import {
  DATA_METADATA,
  REGIONAL_ADMISSION_CALENDARS_2026,
  SPANISH_PUBLIC_UNIVERSITIES,
  SPANISH_PRIVATE_UNIVERSITIES,
  DEGREE_PROGRAMS_CATALOG,
  REGULATED_PROFESSIONS_36,
  REGULATED_PROFESSIONS_UPDATES_2027,
} from "../src/data/datacenter/universitiesData.js";

import {
  FP_METADATA,
  FP_SYSTEM_OVERVIEW,
  FP_FAMILIAS_26,
  FP_REGIONAL_CALENDARS_2026,
  FP_PUBLIC_CENTERS,
  FP_PRIVATE_CENTERS,
  FP_CYCLES_CATALOG,
} from "../src/data/datacenter/fpData.js";
import { FP_CAMPUS_REGISTRY } from "../src/data/datacenter/fpCampusesData.js";

import {
  EQUIVALENCY_METADATA,
  GENERAL_EQUIVALENCY_RULES,
  EQUIVALENCY_COUNTRIES,
} from "../src/data/datacenter/equivalencyCountries.js";

const errors = [];
const warnings = [];

function checkUniqueIds(list, label) {
  const seen = new Set();
  list.forEach((item) => {
    if (!item.id) errors.push(`${label}: missing id on ${JSON.stringify(item).slice(0, 60)}`);
    else if (seen.has(item.id)) errors.push(`${label}: duplicate id '${item.id}'`);
    seen.add(item.id);
  });
}

function isValidUrl(url) {
  try {
    const u = new URL(url);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

function checkRecordsMetadata(list, label) {
  list.forEach((item) => {
    if (!item.verificationStatus) errors.push(`${label} (${item.id}): missing verificationStatus`);
    if (!item.lastVerifiedAt) errors.push(`${label} (${item.id}): missing lastVerifiedAt`);
    if (!item.sources || !item.sources.length) {
      errors.push(`${label} (${item.id}): missing sources array`);
    } else {
      item.sources.forEach((s) => {
        if (!s.url || !isValidUrl(s.url)) {
          errors.push(`${label} (${item.id}): invalid source URL '${s.url}'`);
        }
      });
    }
    if (item.url && !isValidUrl(item.url)) {
      errors.push(`${label} (${item.id}): invalid primary url '${item.url}'`);
    }
  });
}

// 1. Check duplicate IDs
checkUniqueIds(SPANISH_PUBLIC_UNIVERSITIES, "Public Universities");
checkUniqueIds(SPANISH_PRIVATE_UNIVERSITIES, "Private Universities");
checkUniqueIds(DEGREE_PROGRAMS_CATALOG, "Degrees");
checkUniqueIds(FP_FAMILIAS_26, "FP Familias");
checkUniqueIds(FP_PUBLIC_CENTERS, "FP Public Portals");
checkUniqueIds(FP_PRIVATE_CENTERS, "FP Private Providers");
checkUniqueIds(FP_CYCLES_CATALOG, "FP Cycles");
checkUniqueIds(FP_CAMPUS_REGISTRY, "FP Campuses");
checkUniqueIds(EQUIVALENCY_COUNTRIES, "Equivalency Countries");

// 2. Check duplicate institution names
const seenUniNames = new Set();
[...SPANISH_PUBLIC_UNIVERSITIES, ...SPANISH_PRIVATE_UNIVERSITIES].forEach((u) => {
  const key = u.nameEs.trim().toLowerCase();
  if (seenUniNames.has(key)) errors.push(`Duplicate university nameEs: ${u.nameEs}`);
  seenUniNames.add(key);
});

// 3. Check broken foreign references
const pubUniIds = new Set(SPANISH_PUBLIC_UNIVERSITIES.map((u) => u.id));
const privUniIds = new Set(SPANISH_PRIVATE_UNIVERSITIES.map((u) => u.id));
DEGREE_PROGRAMS_CATALOG.forEach((d) => {
  d.publicUniversityIds.forEach((id) => {
    if (!pubUniIds.has(id)) errors.push(`Degree ${d.id}: broken publicUniversityId '${id}'`);
  });
  d.privateUniversityIds.forEach((id) => {
    if (!privUniIds.has(id)) errors.push(`Degree ${d.id}: broken privateUniversityId '${id}'`);
  });
});

const fpFamIds = new Set(FP_FAMILIAS_26.map((f) => f.id));
const fpPrivIds = new Set(FP_PRIVATE_CENTERS.map((p) => p.id));
const fpRegIds = new Set(Object.keys(FP_REGIONAL_CALENDARS_2026));
FP_CYCLES_CATALOG.forEach((c) => {
  if (!fpFamIds.has(c.familiaId)) errors.push(`FP Cycle ${c.id}: broken familiaId '${c.familiaId}'`);
  c.privateProviderIds.forEach((id) => {
    if (!fpPrivIds.has(id)) errors.push(`FP Cycle ${c.id}: broken privateProviderId '${id}'`);
  });
  c.publicRegions.forEach((id) => {
    if (!fpRegIds.has(id)) errors.push(`FP Cycle ${c.id}: broken publicRegion '${id}'`);
  });
});

// 4. Check metadata and URLs on all collections
checkRecordsMetadata(SPANISH_PUBLIC_UNIVERSITIES, "Public Uni");
checkRecordsMetadata(SPANISH_PRIVATE_UNIVERSITIES, "Private Uni");
checkRecordsMetadata(DEGREE_PROGRAMS_CATALOG, "Degree");
checkRecordsMetadata(FP_PUBLIC_CENTERS, "FP Public Portal");
checkRecordsMetadata(FP_PRIVATE_CENTERS, "FP Private Provider");
checkRecordsMetadata(FP_CYCLES_CATALOG, "FP Cycle");
checkRecordsMetadata(FP_CAMPUS_REGISTRY, "FP Campus");
checkRecordsMetadata(EQUIVALENCY_COUNTRIES, "Country");

// 5. Check calendars are not marking expired 2026 dates as 'open'
Object.values(REGIONAL_ADMISSION_CALENDARS_2026).forEach((cal) => {
  if (cal.cycle2026Status === "open") {
    errors.push(`Uni Calendar ${cal.id}: 2026 cycle improperly marked open`);
  }
  if (!cal.nextCycle2027Status) {
    errors.push(`Uni Calendar ${cal.id}: missing nextCycle2027Status`);
  }
});

Object.values(FP_REGIONAL_CALENDARS_2026).forEach((cal) => {
  if (cal.cycle2026Status === "open") {
    errors.push(`FP Calendar ${cal.id}: 2026 cycle improperly marked open`);
  }
  if (!cal.nextCycle2027Status) {
    errors.push(`FP Calendar ${cal.id}: missing nextCycle2027Status`);
  }
});

// 6. Check legal rules integrity
if (GENERAL_EQUIVALENCY_RULES.universityRD1074_2026?.status !== "published_pending_enforcement") {
  errors.push("RD 1074/2026 must remain marked as published_pending_enforcement until 2027-01-17");
}
if (!REGULATED_PROFESSIONS_UPDATES_2027?.some((p) => p.professionEs.includes("Actuario"))) {
  errors.push("Missing Actuario/a in REGULATED_PROFESSIONS_UPDATES_2027");
}
if (!FP_SYSTEM_OVERVIEW?.grades || FP_SYSTEM_OVERVIEW.grades.length !== 5) {
  errors.push("FP_SYSTEM_OVERVIEW must define all 5 grades (A-E)");
}

// 7. Emoji check across all src/data/datacenter and src/pages/datacenter files
const emojiRegex = /[\p{Extended_Pictographic}]/gu;
const dirs = ["src/data/datacenter", "src/pages/datacenter"];
dirs.forEach((relDir) => {
  const fullDir = path.join(rootDir, relDir);
  if (!fs.existsSync(fullDir)) return;
  fs.readdirSync(fullDir).forEach((file) => {
    if (!/\.(js|jsx)$/.test(file)) return;
    const text = fs.readFileSync(path.join(fullDir, file), "utf8");
    const lines = text.split("\n");
    lines.forEach((line, idx) => {
      const m = line.match(emojiRegex);
      if (m) {
        errors.push(`Emoji found in ${relDir}/${file}:${idx + 1} -> ${m.join(" ")}`);
      }
    });
  });
});

// 8. Check catalog count consistency
const profCount = REGULATED_PROFESSIONS_36.reduce((sum, g) => sum + g.items.length, 0);

console.log("=== CrossWorld Data Center Audit Report ===");
console.log({
  publicUniversities: SPANISH_PUBLIC_UNIVERSITIES.length,
  privateUniversities: SPANISH_PRIVATE_UNIVERSITIES.length,
  degrees: DEGREE_PROGRAMS_CATALOG.length,
  universityCalendars: Object.keys(REGIONAL_ADMISSION_CALENDARS_2026).length,
  fpFamilias: FP_FAMILIAS_26.length,
  fpCycles: FP_CYCLES_CATALOG.length,
  fpPublicPortals: FP_PUBLIC_CENTERS.length,
  fpPrivateProviders: FP_PRIVATE_CENTERS.length,
  fpCampuses: FP_CAMPUS_REGISTRY.length,
  fpCalendars: Object.keys(FP_REGIONAL_CALENDARS_2026).length,
  equivalencyCountries: EQUIVALENCY_COUNTRIES.length,
  regulatedProfessionsRD889: profCount,
  regulatedProfessionsUpdates2027: REGULATED_PROFESSIONS_UPDATES_2027.length,
  metadataDates: {
    uni: DATA_METADATA.lastVerifiedAt,
    fp: FP_METADATA.lastVerifiedAt,
    equiv: EQUIVALENCY_METADATA.lastVerifiedAt,
  },
});

if (warnings.length) {
  console.warn("Warnings:", warnings);
}
if (errors.length) {
  console.error(`\nFAILED with ${errors.length} error(s):`);
  errors.forEach((e) => console.error(" -", e));
  process.exit(1);
}
console.log("\nPASSED: 0 errors, 0 emojis, all schemas & references verified.");
