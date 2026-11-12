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
  "/images/articles/approval-residencia-menor-nacido-espana.jpg",
  "/images/articles/best-digital-nomad-visas-spain.jpg",
  "/images/articles/nomad-beckham-taxes.jpg",
  "/images/articles/nomad-cities-comparison.jpg",
  "/images/articles/nomad-freelancer-autonomo.jpg",
  "/images/articles/nomad-legal-appeal.jpg",
  "/images/articles/nomad-medical-insurance.jpg",
  "/images/articles/nomad-residency-renewal.jpg",
  "/images/articles/nomad-spain-application.jpg",
  "/images/articles/nomad-visa-requirements.jpg",
  "/images/articles/non-lucrative-bank-income-iprem.jpg",
  "/images/articles/non-lucrative-rejection-appeal.jpg",
  "/images/articles/spain-citizenship-newborn-rights.jpg",
  "/images/Spanish_passport.jpeg",
  "/images/regularization.jpeg",
  "/images/spanish_citizenship_requirements_process_2026.jpg",
  "/images/spanish_nationality_law_pp_2026.jpg",
  "/images/ss_article_cover.png",
  "/images/sspp11.jpeg",
  "/images/volu.jpeg",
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
  "/images/services/nomad-family-spain.webp",
  "/images/services/nomad-vs-nonlucrative.webp",
  "/images/services/non-lucrativa-residency.webp",
  "/images/services/remote-contractor-spain.webp",
  "/images/services/schengen-bank-statement.webp",
  "/images/services/spain-apartment-padron.webp",
  "/images/services/spain-citizenship-passport.webp",
  "/images/services/spanish-universities-campus.webp",
  "/images/services/student-graduate-work-permit.webp",
  "/images/services/student-visa-campus.webp",
  "/images/services/student-work-parttime.webp",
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
