const { Client, Databases, Users } = require('node-appwrite');
const path = require('path');

// Load environment variables from .env file
const envPath = path.join(__dirname, '..', '.env');
console.log('🔍 Loading .env from:', envPath);
require('dotenv').config({ path: envPath });

// Temporary hardcoded values for testing
const ENDPOINT =
  process.env.APPWRITE_ENDPOINT || process.env.NEXT_PUBLIC_APPWRITE_URL || 'http://localhost/v1';
const PROJECT_ID =
  process.env.APPWRITE_PROJECT_ID ||
  process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID ||
  '68938d1e003b8e5ca7f1';
const API_KEY = process.env.APPWRITE_API_KEY || 'your-admin-api-key-here';

const DATABASE_ID = process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID || 'appshipment_db';
const COLLECTION_ID = process.env.NEXT_PUBLIC_APPWRITE_USER_COLLECTION_ID || 'users';

// Debug logging
console.log('🔍 Environment variables:');
console.log('  ENDPOINT:', ENDPOINT);
console.log('  PROJECT_ID:', PROJECT_ID);
console.log('  API_KEY:', API_KEY ? '***' : 'NOT SET');
console.log('  DATABASE_ID:', DATABASE_ID);
console.log('  COLLECTION_ID:', COLLECTION_ID);
console.log('');

if (!ENDPOINT || !PROJECT_ID || !API_KEY) {
  console.error('❌ Missing required environment variables:');
  console.error('   - APPWRITE_ENDPOINT or NEXT_PUBLIC_APPWRITE_URL');
  console.error('   - APPWRITE_PROJECT_ID or NEXT_PUBLIC_APPWRITE_PROJECT_ID');
  console.error('   - APPWRITE_API_KEY');
  process.exit(1);
}

const client = new Client().setEndpoint(ENDPOINT).setProject(PROJECT_ID).setKey(API_KEY);

const databases = new Databases(client);
const users = new Users(client);

async function setupAppwrite() {
  try {
    console.log('🚀 Setting up Appwrite database and collection...\n');

    // 1. Create Database
    console.log('📊 Creating database...');
    try {
      await databases.create(DATABASE_ID, 'Appshipment Database');
      console.log(`✅ Database created: ${DATABASE_ID}`);
    } catch (error) {
      if (error.code === 409) {
        console.log(`ℹ️  Database already exists: ${DATABASE_ID}`);
      } else {
        throw error;
      }
    }

    // 2. Create Collection
    console.log('\n📁 Creating collection...');
    try {
      // Create collection without any permissions parameter
      await databases.createCollection(DATABASE_ID, COLLECTION_ID, 'Users');

      console.log(`✅ Collection created: ${COLLECTION_ID}`);

      // Now add attributes one by one
      console.log('📝 Adding collection attributes...');

      // Required attributes
      await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'email', 255, true);
      await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'name', 128, true);
      await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'country', 100, true);

      // Optional attributes
      await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'phone', 20, false);
      await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'address', 500, false);
      await databases.createStringAttribute(DATABASE_ID, COLLECTION_ID, 'avatar', 255, false);
      await databases.createStringAttribute(
        DATABASE_ID,
        COLLECTION_ID,
        'status',
        20,
        false,
        'active',
      );

      // DateTime attributes
      await databases.createDatetimeAttribute(DATABASE_ID, COLLECTION_ID, 'created_at', true);
      await databases.createDatetimeAttribute(DATABASE_ID, COLLECTION_ID, 'updated_at', true);

      console.log('✅ Collection attributes added');

      // Update collection permissions after creation
      console.log('🔐 Setting collection permissions...');
      try {
        await databases.updateCollection(DATABASE_ID, COLLECTION_ID, 'Users', [
          'read("role:all")',
          'write("role:all")',
          'create("role:all")',
          'update("role:all")',
          'delete("role:all")',
        ]);
        console.log('✅ Collection permissions updated');
      } catch (permError) {
        console.log(
          '⚠️  Could not update permissions (this is normal for some setups):',
          permError.message,
        );
      }
    } catch (error) {
      if (error.code === 409) {
        console.log(`ℹ️  Collection already exists: ${COLLECTION_ID}`);
      } else {
        throw error;
      }
    }

    // 3. Create indexes for better query performance
    console.log('\n🔍 Creating indexes...');
    try {
      await databases.createIndex(DATABASE_ID, COLLECTION_ID, 'email_index', 'key', ['email']);
      console.log('✅ Email index created');
    } catch (error) {
      if (error.code === 409) {
        console.log('ℹ️  Email index already exists');
      }
    }

    try {
      await databases.createIndex(DATABASE_ID, COLLECTION_ID, 'status_index', 'key', ['status']);
      console.log('✅ Status index created');
    } catch (error) {
      if (error.code === 409) {
        console.log('ℹ️  Status index already exists');
      }
    }

    console.log('\n🎉 Appwrite setup completed successfully!');
    console.log('\n📋 Environment variables to add to your .env:');
    console.log(`NEXT_PUBLIC_APPWRITE_DATABASE_ID=${DATABASE_ID}`);
    console.log(`NEXT_PUBLIC_APPWRITE_USER_COLLECTION_ID=${COLLECTION_ID}`);
  } catch (error) {
    console.error('❌ Setup failed:', error.message);
    if (error.code) {
      console.error(`   Error code: ${error.code}`);
    }
    process.exit(1);
  }
}

setupAppwrite();
