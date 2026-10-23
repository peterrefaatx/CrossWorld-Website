/**
 * Generate all CrossWorld favicon files with white circle background + 20% margins
 * 
 * Uses the original SVG logo and composites it onto a white circle at each target size.
 * Run: node scripts/generate-favicons.mjs
 */

import sharp from 'sharp';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.join(__dirname, '..', 'public');

// Source SVG logo (light version — navy + orange on transparent)
const LOGO_SVG = path.join(PUBLIC_DIR, 'favicon-light.svg');

// Margin ratio — logo occupies ~60% of the canvas (20% margin on each side)
const MARGIN_RATIO = 0.10;

/**
 * Create a white circle background with the logo centered and padded.
 * @param {number} size - Output image size in px (square)
 * @param {string} outputPath - Where to save
 */
async function generateFaviconWithWhiteCircle(size, outputPath) {
  const margin = Math.round(size * MARGIN_RATIO);
  const logoSize = size - margin * 2; // logo fits inside after margins

  // 1. Render the SVG logo at the inner size
  const logoBuffer = await sharp(LOGO_SVG)
    .resize(logoSize, logoSize, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();

  // 2. Create white circle background
  const circleRadius = Math.floor(size / 2);
  const circleSvg = `<svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
    <circle cx="${circleRadius}" cy="${circleRadius}" r="${circleRadius}" fill="white"/>
  </svg>`;

  // 3. Composite logo on top of white circle
  const result = await sharp(Buffer.from(circleSvg))
    .png()
    .composite([{
      input: logoBuffer,
      top: margin,
      left: margin,
    }])
    .png({ quality: 100, compressionLevel: 9 })
    .toBuffer();

  fs.writeFileSync(outputPath, result);
  const kb = (result.length / 1024).toFixed(1);
  console.log(`✅ ${path.basename(outputPath)} — ${size}×${size}px (${kb} KB)`);
  return result;
}

/**
 * Generate ICO file containing 16x16, 32x32, and 48x48 variants.
 * ICO format: header + directory entries + raw PNG data
 */
async function generateIco(outputPath) {
  const sizes = [16, 32, 48];
  const pngBuffers = [];

  for (const size of sizes) {
    const margin = Math.round(size * MARGIN_RATIO);
    const logoSize = size - margin * 2;

    const logoBuffer = await sharp(LOGO_SVG)
      .resize(Math.max(logoSize, 4), Math.max(logoSize, 4), { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .png()
      .toBuffer();

    const circleRadius = Math.floor(size / 2);
    const circleSvg = `<svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
      <circle cx="${circleRadius}" cy="${circleRadius}" r="${circleRadius}" fill="white"/>
    </svg>`;

    const buf = await sharp(Buffer.from(circleSvg))
      .png()
      .composite([{
        input: logoBuffer,
        top: margin,
        left: margin,
      }])
      .png()
      .toBuffer();

    pngBuffers.push({ size, data: buf });
  }

  // Build ICO file (PNG-in-ICO format)
  const numImages = pngBuffers.length;
  const headerSize = 6;
  const dirEntrySize = 16;
  const dirSize = dirEntrySize * numImages;
  let dataOffset = headerSize + dirSize;

  // ICO header
  const header = Buffer.alloc(headerSize);
  header.writeUInt16LE(0, 0);       // Reserved
  header.writeUInt16LE(1, 2);       // Type: ICO
  header.writeUInt16LE(numImages, 4); // Number of images

  // Directory entries
  const dirEntries = Buffer.alloc(dirSize);
  const dataBuffers = [];

  for (let i = 0; i < numImages; i++) {
    const { size, data } = pngBuffers[i];
    const offset = i * dirEntrySize;

    dirEntries.writeUInt8(size < 256 ? size : 0, offset);      // Width
    dirEntries.writeUInt8(size < 256 ? size : 0, offset + 1);  // Height
    dirEntries.writeUInt8(0, offset + 2);                        // Color palette
    dirEntries.writeUInt8(0, offset + 3);                        // Reserved
    dirEntries.writeUInt16LE(1, offset + 4);                     // Color planes
    dirEntries.writeUInt16LE(32, offset + 6);                    // Bits per pixel
    dirEntries.writeUInt32LE(data.length, offset + 8);           // Size of image data
    dirEntries.writeUInt32LE(dataOffset, offset + 12);           // Offset to image data

    dataOffset += data.length;
    dataBuffers.push(data);
  }

  const icoBuffer = Buffer.concat([header, dirEntries, ...dataBuffers]);
  fs.writeFileSync(outputPath, icoBuffer);
  const kb = (icoBuffer.length / 1024).toFixed(1);
  console.log(`✅ ${path.basename(outputPath)} — 16+32+48px ICO (${kb} KB)`);
}

/**
 * Update SVG favicons to include white circle background
 */
async function updateSvgFavicon(inputPath, outputPath) {
  const svgContent = fs.readFileSync(inputPath, 'utf-8');

  // Parse the viewBox to get dimensions
  const viewBoxMatch = svgContent.match(/viewBox="([^"]+)"/);
  if (!viewBoxMatch) {
    console.warn(`⚠️ Could not find viewBox in ${path.basename(inputPath)}, skipping SVG update`);
    return;
  }

  const vbParts = viewBoxMatch[1].split(/\s+/).map(Number);
  const vbWidth = vbParts[2];
  const vbHeight = vbParts[3];

  // New square canvas based on the larger dimension + margins
  const maxDim = Math.max(vbWidth, vbHeight);
  const newSize = Math.round(maxDim / (1 - 2 * MARGIN_RATIO));
  const centerX = Math.round(newSize / 2);
  const centerY = Math.round(newSize / 2);
  const radius = Math.round(newSize / 2);

  // Center the original content within the new canvas
  const offsetX = Math.round((newSize - vbWidth) / 2);
  const offsetY = Math.round((newSize - vbHeight) / 2);

  // Extract the inner SVG content (everything inside the <svg> tag)
  const innerContent = svgContent
    .replace(/<\?xml[^?]*\?>\s*/i, '')
    .replace(/<!--[^]*?-->\s*/g, '')
    .replace(/<svg[^>]*>/, '')
    .replace(/<\/svg>\s*$/, '');

  const newSvg = `<?xml version="1.0" encoding="utf-8"?>
<svg version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"
  viewBox="0 0 ${newSize} ${newSize}" width="${newSize}" height="${newSize}">
  <!-- White circle background for Google Search favicon -->
  <circle cx="${centerX}" cy="${centerY}" r="${radius}" fill="#FFFFFF"/>
  <!-- Original logo, offset to center with margins -->
  <g transform="translate(${offsetX}, ${offsetY})">
    ${innerContent.trim()}
  </g>
</svg>`;

  fs.writeFileSync(outputPath, newSvg, 'utf-8');
  console.log(`✅ ${path.basename(outputPath)} — SVG with white circle background`);
}

// ─── Main ────────────────────────────────────────────────────────────────────

async function main() {
  console.log('\n🎨 Generating CrossWorld favicons (White Circle + 20% Margins)\n');

  // PNG favicons at all required sizes
  await generateFaviconWithWhiteCircle(96, path.join(PUBLIC_DIR, 'favicon-96x96.png'));
  await generateFaviconWithWhiteCircle(180, path.join(PUBLIC_DIR, 'apple-touch-icon.png'));
  await generateFaviconWithWhiteCircle(192, path.join(PUBLIC_DIR, 'web-app-manifest-192x192.png'));
  await generateFaviconWithWhiteCircle(512, path.join(PUBLIC_DIR, 'web-app-manifest-512x512.png'));

  // ICO with multiple resolutions
  await generateIco(path.join(PUBLIC_DIR, 'favicon.ico'));

  // Update SVG favicons with white circle background
  // Both use the LIGHT svg (navy globe) as source since white globe lines
  // would be invisible on the white circle background
  await updateSvgFavicon(
    path.join(PUBLIC_DIR, 'favicon-light.svg.bak'),
    path.join(PUBLIC_DIR, 'favicon-light.svg')
  );
  await updateSvgFavicon(
    path.join(PUBLIC_DIR, 'favicon-light.svg.bak'),
    path.join(PUBLIC_DIR, 'favicon-dark.svg')
  );

  console.log('\n✅ All favicon files generated successfully!\n');
  console.log('📝 Next steps:');
  console.log('   1. Bump ?v= cache-buster in index.html from v=15 to v=16');
  console.log('   2. Update site.webmanifest background_color to #FFFFFF');
  console.log('   3. Build, deploy, and request re-crawl in Google Search Console');
}

main().catch(err => {
  console.error('❌ Error generating favicons:', err);
  process.exit(1);
});
