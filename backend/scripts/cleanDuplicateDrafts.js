import dotenv from 'dotenv';
import mongoose from 'mongoose';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '../.env') });

async function clean() {
  const mongoURI = process.env.MONGODB_URI;
  if (!mongoURI) {
    console.error('❌ MONGODB_URI not found');
    process.exit(1);
  }

  console.log('🔌 Connecting to MongoDB...');
  await mongoose.connect(mongoURI);
  console.log('✅ Connected');

  const idsToDelete = [
    '6a1b1b473b576e9395a31275',
    '6a1b1b473b576e9395a31276',
    '6a1b1b473b576e9395a31277',
    '6a1b1b473b576e9395a31278',
    '6a1b1b473b576e9395a31279',
    '6a1b1c70b69ae6561c054fd4'
  ].map(id => new mongoose.Types.ObjectId(id));

  const result = await mongoose.connection.db.collection('articles').deleteMany({
    _id: { $in: idsToDelete }
  });

  console.log(`🗑️ Deleted ${result.deletedCount} outdated test drafts from MongoDB`);

  const remainingCount = await mongoose.connection.db.collection('articles').countDocuments();
  console.log(`✅ Exactly ${remainingCount} canonical articles now remain in MongoDB`);

  await mongoose.disconnect();
  console.log('🎉 Database cleanup completed!');
}

clean();
