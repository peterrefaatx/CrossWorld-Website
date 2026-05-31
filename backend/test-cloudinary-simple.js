// Simple Cloudinary upload test
import { v2 as cloudinary } from 'cloudinary';
import dotenv from 'dotenv';

dotenv.config({ path: './backend/.env' });

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

async function testUpload() {
  console.log('\n🧪 Testing Cloudinary Upload...\n');
  console.log('Cloud Name:', process.env.CLOUDINARY_CLOUD_NAME);
  console.log('API Key:', process.env.CLOUDINARY_API_KEY ? '✅ Set' : '❌ Missing');
  console.log('API Secret:', process.env.CLOUDINARY_API_SECRET ? '✅ Set' : '❌ Missing');
  console.log('\n─'.repeat(60));

  try {
    const testData = { test: 'hello', timestamp: new Date().toISOString() };
    const jsonString = JSON.stringify(testData, null, 2);
    const base64Data = Buffer.from(jsonString).toString('base64');
    const dataUri = `data:application/json;base64,${base64Data}`;

    console.log('\n📤 Uploading test file...');
    
    const result = await cloudinary.uploader.upload(dataUri, {
      resource_type: 'raw',
      public_id: 'crossworld/test',
      format: 'json',
      invalidate: true,
      overwrite: true
    });

    console.log('\n✅ Upload successful!');
    console.log('\nResponse:');
    console.log('  Secure URL:', result.secure_url);
    console.log('  Public ID:', result.public_id);
    console.log('  Format:', result.format);
    console.log('  Resource Type:', result.resource_type);
    console.log('  Type:', result.type);
    
    console.log('\n🔗 Try accessing at:');
    console.log('  ', result.secure_url);
    
    // Try to fetch it back
    console.log('\n📥 Attempting to fetch the file back...');
    const fetchResponse = await fetch(result.secure_url);
    if (fetchResponse.ok) {
      const data = await fetchResponse.json();
      console.log('✅ File is accessible!');
      console.log('  Content:', data);
    } else {
      console.log('❌ File not accessible (Status:', fetchResponse.status, ')');
    }

  } catch (error) {
    console.error('\n❌ Upload failed:');
    console.error('  Error:', error.message);
    if (error.http_code) {
      console.error('  HTTP Code:', error.http_code);
    }
  }
}

testUpload();
