// Script to check if static JSON files are available on Cloudinary CDN

const CLOUDINARY_CLOUD_NAME = 'duh0e0obh';
const FILES_TO_CHECK = [
  'articles.json',
  'spain-in-arabic.json',
  'parainmigrantes.json',
  'testimonials.json'
];

async function checkFile(filename) {
  const url = `https://res.cloudinary.com/${CLOUDINARY_CLOUD_NAME}/raw/upload/crossworld/${filename}`;
  
  try {
    const response = await fetch(url);
    
    if (response.ok) {
      const data = await response.json();
      const size = JSON.stringify(data).length;
      console.log(`✅ ${filename.padEnd(25)} - Available (${(size / 1024).toFixed(2)} KB)`);
      return true;
    } else {
      console.log(`❌ ${filename.padEnd(25)} - Not found (${response.status})`);
      return false;
    }
  } catch (error) {
    console.log(`❌ ${filename.padEnd(25)} - Error: ${error.message}`);
    return false;
  }
}

async function checkAllFiles() {
  console.log('\n🔍 Checking Cloudinary CDN files...\n');
  console.log('Cloud Name:', CLOUDINARY_CLOUD_NAME);
  console.log('Base URL: https://res.cloudinary.com/' + CLOUDINARY_CLOUD_NAME + '/raw/upload/crossworld/\n');
  console.log('─'.repeat(60));
  
  const results = await Promise.all(FILES_TO_CHECK.map(checkFile));
  
  console.log('─'.repeat(60));
  
  const available = results.filter(r => r).length;
  const total = results.length;
  
  console.log(`\n📊 Summary: ${available}/${total} files available on CDN\n`);
  
  if (available === total) {
    console.log('✅ All files are on CDN! Your site should load instantly.');
    console.log('\n📝 Next steps:');
    console.log('   1. Add environment variables to Vercel (see instructions above)');
    console.log('   2. Redeploy your frontend');
    console.log('   3. Test your site - it should load without backend delay!\n');
  } else if (available === 0) {
    console.log('❌ No files found on CDN.');
    console.log('\n📝 Next steps:');
    console.log('   1. Wake up your backend by visiting: https://crossworld-backend.onrender.com/api/v1/health');
    console.log('   2. Wait 30 seconds for files to upload to Cloudinary');
    console.log('   3. Run this script again to verify\n');
  } else {
    console.log('⚠️  Some files are missing.');
    console.log('\n📝 Next steps:');
    console.log('   1. Check your backend logs');
    console.log('   2. Verify Cloudinary credentials are correct');
    console.log('   3. Restart your backend to trigger upload\n');
  }
}

// Run the check
checkAllFiles().catch(console.error);
