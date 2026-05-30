import dotenv from 'dotenv';
import connectDB from '../config/database.js';
import { setMongoDBStatus } from '../db/database.js';
import { publishArticlesJson, publishTestimonialsJson } from '../utils/publishStatic.js';

dotenv.config();

const run = async () => {
  const mongoConnected = await connectDB();
  setMongoDBStatus(mongoConnected);

  console.log('🔄 Running publishArticlesJson & publishTestimonialsJson...');
  await publishArticlesJson();
  await publishTestimonialsJson();
  console.log('🏁 Finished!');
  
  process.exit(0);
};

run();
