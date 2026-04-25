import { exec } from 'child_process';
import { promisify } from 'util';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { mkdirSync } from 'fs';
import dotenv from 'dotenv';

const execAsync = promisify(exec);
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config({ path: join(__dirname, '..', '.env') });

const BACKUP_DIR = join(__dirname, '..', 'backups');
const MONGODB_URI = process.env.MONGODB_URI;

// Create backups directory if it doesn't exist
try {
  mkdirSync(BACKUP_DIR, { recursive: true });
} catch (err) {
  // Directory already exists
}

async function backupDatabase() {
  if (!MONGODB_URI) {
    console.error('❌ MONGODB_URI not found in environment variables');
    process.exit(1);
  }

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-').split('T')[0];
  const backupPath = join(BACKUP_DIR, `backup-${timestamp}`);

  console.log('🔄 Starting database backup...');
  console.log(`📁 Backup location: ${backupPath}`);

  try {
    // Use mongodump to create backup
    const command = `mongodump --uri="${MONGODB_URI}" --out="${backupPath}"`;
    
    const { stdout, stderr } = await execAsync(command);
    
    if (stderr && !stderr.includes('done dumping')) {
      console.error('⚠️ Backup warnings:', stderr);
    }
    
    console.log('✅ Database backup completed successfully!');
    console.log(`📦 Backup saved to: ${backupPath}`);
    
    return backupPath;
  } catch (error) {
    console.error('❌ Backup failed:', error.message);
    console.error('\n💡 Make sure MongoDB Database Tools are installed:');
    console.error('   https://www.mongodb.com/try/download/database-tools');
    process.exit(1);
  }
}

async function restoreDatabase(backupPath) {
  if (!MONGODB_URI) {
    console.error('❌ MONGODB_URI not found in environment variables');
    process.exit(1);
  }

  console.log('🔄 Starting database restore...');
  console.log(`📁 Restore from: ${backupPath}`);

  try {
    const command = `mongorestore --uri="${MONGODB_URI}" --drop "${backupPath}"`;
    
    const { stdout, stderr } = await execAsync(command);
    
    if (stderr && !stderr.includes('done')) {
      console.error('⚠️ Restore warnings:', stderr);
    }
    
    console.log('✅ Database restored successfully!');
  } catch (error) {
    console.error('❌ Restore failed:', error.message);
    process.exit(1);
  }
}

// CLI interface
const command = process.argv[2];
const backupPath = process.argv[3];

if (command === 'backup') {
  backupDatabase();
} else if (command === 'restore' && backupPath) {
  restoreDatabase(backupPath);
} else {
  console.log('Usage:');
  console.log('  Backup:  node backup-db.js backup');
  console.log('  Restore: node backup-db.js restore <backup-path>');
  process.exit(1);
}
