import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import sharp from "sharp";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PUBLIC_DIR = path.resolve(__dirname, "../public");

const ARTICLE_IMAGE_FILES = [
  "/images/articles/approval-digital-nomad-egypt-autonomo-uge.jpg",
  "/images/articles/approval-digital-nomad-egypt-autonomo.jpg",
  "/images/articles/approval-digital-nomad-egypt-silencio-positivo.jpg",
  "/images/articles/approval-nomada-digital-familiares-espana.jpg",
  "/images/articles/approval-residencia-menor-nacido-espana.jpg",
  "/images/articles/v2-ngo-vulnerability-report.jpg",
  "/images/articles/v2-european-volunteering-spain.jpg",
  "/images/articles/v2-spain-regularization-update.jpg",
  "/images/articles/v2-spanish-citizenship-fasttrack.jpg",
  "/images/articles/v2-social-security-nuss-spain.jpg",
  "/images/articles/v2-nomad-visa-requirements.jpg",
  "/images/articles/v2-nomad-beckham-tax.jpg",
  "/images/articles/v2-nomad-spain-application.jpg",
  "/images/articles/v2-nomad-freelancer-autonomo.jpg",
  "/images/articles/v2-nomad-cities-comparison.jpg",
  "/images/articles/v2-nomad-medical-insurance.jpg",
  "/images/articles/v2-nomad-residency-renewal.jpg",
  "/images/articles/v2-nomad-legal-appeal.jpg",
  "/images/articles/v2-schengen-visa-rejection-egypt.jpg",
  "/images/articles/v2-schengen-bank-statement-egypt.jpg",
  "/images/articles/v2-non-lucrative-visa-spain.jpg",
  "/images/articles/v2-nlv-vs-digital-nomad-spain.jpg",
  "/images/articles/v2-nlv-renewal-work-switch.jpg",
  "/images/articles/v2-spain-student-visa-guide.jpg",
  "/images/articles/v2-student-work-rights-spain.jpg",
  "/images/articles/v2-degree-homologation-spain.jpg",
  "/images/articles/v2-spanish-universities-international.jpg",
  "/images/articles/v2-student-to-work-residency.jpg",
  "/images/articles/v2-nomad-family-dependents.jpg",
  "/images/articles/v2-remote-employee-vs-contractor.jpg",
  "/images/articles/v2-nomad-permanent-residency-citizenship.jpg",
  "/images/articles/v2-spain-apartment-banking-padron.jpg",
  "/images/articles/v2-public-vocational-training-fp.jpg",
  "/images/articles/v2-private-vocational-training-fp.jpg",
  "/images/articles/v2-fp-to-residency-work.jpg",
  "/images/articles/v2-best-digital-nomad-visas-2026.jpg",
  "/images/articles/v2-spain-birthright-citizenship-rights.jpg",
  "/images/articles/v2-spain-pp-nationality-law.jpg",
  "/images/articles/v2-nlv-rejection-appeal-spain.jpg",
  "/images/articles/v2-nlv-bank-passive-income.jpg",
  "/images/articles/v2-master-degree-spain-guide.jpg",
  "/images/articles/v2-undergraduate-pce-uned-spain.jpg",
  "/images/articles/v2-english-taught-degrees-spain.jpg",
  "/images/articles/v2-university-costs-living-spain.jpg",
  "/images/articles/v2-post-study-job-search-spain.jpg",
  "/images/articles/v2-spain-smi-2027-nomad-update.jpg",
  "/images/articles/v2-spain-immigration-boe-update-2026.jpg",
  "/images/articles/v2-fp-language-majors-spain.jpg",
  "/images/articles/v2-spain-residency-renewal-rejections.jpg",
  "/images/spanish_citizenship_requirements_process_2026.jpg",
];

const WEBP_RECOMPRESS_TARGETS = [
  { rel: "/images/why-us-family-future.webp", maxWidth: 720, quality: 74 },
  { rel: "/images/services/non-lucrativa.webp", maxWidth: 640, quality: 75 },
  { rel: "/images/services/formacion-profesional.webp", maxWidth: 800, quality: 76 },
  { rel: "/images/services/formacion-profesional-privada.webp", maxWidth: 960, quality: 76 },
  { rel: "/images/services/formacion-profesional-residencia.webp", maxWidth: 960, quality: 76 },
];

const THUMB_WEBP_ALSO = [
  "/images/services/formacion-profesional.webp",
  "/images/services/formacion-profesional-privada.webp",
  "/images/services/formacion-profesional-residencia.webp",
  "/images/services/degree-homologation-desk.webp",
];

function stripExt(relPath) {
  return relPath.replace(/\.(jpe?g|png|webp)$/i, "");
}

async function run() {
  let savedBytes = 0;

  console.log("1. Converting article images to .webp and -thumb.webp...");
  for (const rel of ARTICLE_IMAGE_FILES) {
    const srcPath = path.join(PUBLIC_DIR, rel.slice(1));
    if (!fs.existsSync(srcPath)) {
      console.warn("  Missing:", rel);
      continue;
    }

    const origSize = fs.statSync(srcPath).size;
    const baseNoExt = stripExt(srcPath);
    const fullWebpPath = `${baseNoExt}.webp`;
    const thumbWebpPath = `${baseNoExt}-thumb.webp`;

    await sharp(srcPath)
      .rotate()
      .resize({ width: 960, withoutEnlargement: true })
      .webp({ quality: 78, effort: 6 })
      .toFile(fullWebpPath);

    await sharp(srcPath)
      .rotate()
      .resize({ width: 520, withoutEnlargement: true })
      .webp({ quality: 75, effort: 6 })
      .toFile(thumbWebpPath);

    const fullSize = fs.statSync(fullWebpPath).size;
    const thumbSize = fs.statSync(thumbWebpPath).size;
    savedBytes += Math.max(0, origSize - thumbSize);
    console.log(
      `  ${path.basename(rel)}: ${(origSize / 1024).toFixed(1)} KB -> full ${(fullSize / 1024).toFixed(1)} KB | thumb ${(thumbSize / 1024).toFixed(1)} KB`
    );
  }

  console.log("\n2. Recompressing oversized .webp assets...");
  for (const item of WEBP_RECOMPRESS_TARGETS) {
    const srcPath = path.join(PUBLIC_DIR, item.rel.slice(1));
    if (!fs.existsSync(srcPath)) continue;

    const inputBuffer = fs.readFileSync(srcPath);
    const origSize = inputBuffer.length;
    const buf = await sharp(inputBuffer)
      .rotate()
      .resize({ width: item.maxWidth, withoutEnlargement: true })
      .webp({ quality: item.quality, effort: 6 })
      .toBuffer();

    if (buf.length < origSize) {
      fs.writeFileSync(srcPath, buf);
      savedBytes += origSize - buf.length;
      console.log(
        `  ${item.rel}: ${(origSize / 1024).toFixed(1)} KB -> ${(buf.length / 1024).toFixed(1)} KB`
      );
    } else {
      console.log(`  ${item.rel}: already optimal (${(origSize / 1024).toFixed(1)} KB)`);
    }
  }

  console.log("\n3. Creating -thumb.webp variants for service images used in article feeds...");
  for (const rel of THUMB_WEBP_ALSO) {
    const srcPath = path.join(PUBLIC_DIR, rel.slice(1));
    if (!fs.existsSync(srcPath)) continue;
    const thumbWebpPath = `${stripExt(srcPath)}-thumb.webp`;
    await sharp(srcPath)
      .rotate()
      .resize({ width: 520, withoutEnlargement: true })
      .webp({ quality: 75, effort: 6 })
      .toFile(thumbWebpPath);
    const thumbSize = fs.statSync(thumbWebpPath).size;
    console.log(`  ${path.basename(thumbWebpPath)}: ${(thumbSize / 1024).toFixed(1)} KB`);
  }

  console.log(`\nDone! Estimated savings per full card load: ${(savedBytes / 1024).toFixed(1)} KB`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
