import sharp from 'sharp';
import fs from 'fs';
import path from 'path';

async function generate() {
  const size = 180;
  
  // Test 1: Vertical lockup (logo-official-brand trimmed)
  const vertical = await sharp('public/images/logo-official-brand.png')
    .trim()
    .resize(140, 140, { fit: 'inside' })
    .toBuffer();

  const vIcon = await sharp({
    create: { width: size, height: size, channels: 3, background: { r: 255, g: 255, b: 255 } }
  })
  .composite([{ input: vertical, gravity: 'center' }])
  .png()
  .toBuffer();

  // Test 2: Horizontal lockup (email-official-logo)
  const horizontal = await sharp('public/images/email-official-logo.png')
    .resize(156, null, { fit: 'inside' })
    .toBuffer();

  const hIcon = await sharp({
    create: { width: size, height: size, channels: 3, background: { r: 255, g: 255, b: 255 } }
  })
  .composite([{ input: horizontal, gravity: 'center' }])
  .png()
  .toBuffer();

  // Save the 180x180 and 512x512 icons for /team
  // Use horizontal full brand logo (rectangle logo requested by user)
  const hIconOpaque = await sharp(hIcon).flatten({ background: '#FFFFFF' }).removeAlpha().png().toBuffer();
  const vIconOpaque = await sharp(vIcon).flatten({ background: '#FFFFFF' }).removeAlpha().png().toBuffer();
  fs.writeFileSync('public/team-apple-touch-icon.png', hIconOpaque);
  fs.writeFileSync('public/team-touch-icon-horizontal.png', hIconOpaque);
  fs.writeFileSync('public/team-touch-icon-vertical.png', vIconOpaque);

  // 192x192 and 512x512 for team manifest
  const h192 = await sharp({
    create: { width: 192, height: 192, channels: 3, background: { r: 255, g: 255, b: 255 } }
  })
  .composite([{
    input: await sharp('public/images/email-official-logo.png').resize(165, null, { fit: 'inside' }).toBuffer(),
    gravity: 'center'
  }])
  .flatten({ background: '#FFFFFF' })
  .removeAlpha()
  .png()
  .toBuffer();
  fs.writeFileSync('public/team-manifest-192x192.png', h192);

  const h512 = await sharp({
    create: { width: 512, height: 512, channels: 3, background: { r: 255, g: 255, b: 255 } }
  })
  .composite([{
    input: await sharp('public/images/email-official-logo.png').resize(440, null, { fit: 'inside' }).toBuffer(),
    gravity: 'center'
  }])
  .flatten({ background: '#FFFFFF' })
  .removeAlpha()
  .png()
  .toBuffer();
  fs.writeFileSync('public/team-manifest-512x512.png', h512);

  // iOS Squircle simulator (simulating what the user sees on their iPhone screen)
  const maskSvg = Buffer.from('<svg width="180" height="180"><rect width="180" height="180" rx="40" ry="40" fill="#fff"/></svg>');
  const wallpaper = await sharp({
    create: { width: 340, height: 260, channels: 3, background: { r: 120, g: 85, b: 65 } }
  }).png().toBuffer();

  const maskedV = await sharp(vIcon).composite([{ input: maskSvg, blend: 'dest-in' }]).png().toBuffer();
  const maskedH = await sharp(hIcon).composite([{ input: maskSvg, blend: 'dest-in' }]).png().toBuffer();

  const scratchDir = 'C:/Users/Michel/.gemini/antigravity/brain/e96ba96b-5c04-4dcb-8f7c-6c97eb97877b/scratch';
  await sharp(wallpaper).composite([{ input: maskedV, gravity: 'center' }]).toFile(path.join(scratchDir, 'simulated-vertical-on-ios.png'));
  await sharp(wallpaper).composite([{ input: maskedH, gravity: 'center' }]).toFile(path.join(scratchDir, 'simulated-horizontal-on-ios.png'));

  console.log('Successfully generated all team icons and iOS previews!');
}

generate().catch(console.error);
