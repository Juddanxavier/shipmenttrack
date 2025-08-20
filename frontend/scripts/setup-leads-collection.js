const { Client, Databases } = require('node-appwrite');
const path = require('path');

// Load environment variables from .env file
const envPath = path.join(__dirname, '..', '.env');
console.log('🔍 Loading .env from:', envPath);
require('dotenv').config({ path: envPath });

// Appwrite configuration
const ENDPOINT =
  process.env.APPWRITE_ENDPOINT || process.env.NEXT_PUBLIC_APPWRITE_URL || 'http://localhost/v1';
const PROJECT_ID =
  process.env.APPWRITE_PROJECT_ID ||
  process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID ||
  '68938d1e003b8e5ca7f1';
const API_KEY = process.env.APPWRITE_API_KEY || 'your-admin-api-key-here';

const DATABASE_ID = process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID || 'appshipment_db';
const LEADS_COLLECTION_ID = process.env.NEXT_PUBLIC_APPWRITE_LEADS_COLLECTION_ID || 'leads';

// Debug logging
console.log('🔍 Environment variables:');
console.log('  ENDPOINT:', ENDPOINT);
console.log('  PROJECT_ID:', PROJECT_ID);
console.log('  API_KEY:', API_KEY ? '***' : 'NOT SET');
console.log('  DATABASE_ID:', DATABASE_ID);
console.log('  LEADS_COLLECTION_ID:', LEADS_COLLECTION_ID);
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

async function setupLeadsCollection() {
  try {
    console.log('🚀 Setting up Appwrite leads collection...\n');

    // 1. Check if database exists
    console.log('📊 Checking database...');
    try {
      await databases.get(DATABASE_ID);
      console.log(`✅ Database exists: ${DATABASE_ID}`);
    } catch (error) {
      console.error(`❌ Database not found: ${DATABASE_ID}`);
      console.error('Please run setup-appwrite.js first to create the database');
      process.exit(1);
    }

    // 2. Create Leads Collection
    console.log('\n📁 Creating leads collection...');
    try {
      await databases.createCollection(DATABASE_ID, LEADS_COLLECTION_ID, 'Leads');
      console.log(`✅ Collection created: ${LEADS_COLLECTION_ID}`);
    } catch (error) {
      if (error.code === 409) {
        console.log(`ℹ️  Collection already exists: ${LEADS_COLLECTION_ID}`);
      } else {
        throw error;
      }
    }

    // 3. Add collection attributes
    console.log('\n📝 Adding collection attributes...');

    // Customer information
    await databases.createStringAttribute(
      DATABASE_ID,
      LEADS_COLLECTION_ID,
      'customerName',
      255,
      true,
    );
    await databases.createStringAttribute(
      DATABASE_ID,
      LEADS_COLLECTION_ID,
      'customerEmail',
      255,
      true,
    );
    await databases.createStringAttribute(
      DATABASE_ID,
      LEADS_COLLECTION_ID,
      'customerPhone',
      20,
      true,
    );
    await databases.createStringAttribute(
      DATABASE_ID,
      LEADS_COLLECTION_ID,
      'customerId',
      255,
      true, // Required - ID of the customer user this lead is assigned to
    );

    // Shipping details
    await databases.createStringAttribute(
      DATABASE_ID,
      LEADS_COLLECTION_ID,
      'originCountry',
      100,
      true,
    );
    await databases.createStringAttribute(
      DATABASE_ID,
      LEADS_COLLECTION_ID,
      'destinationCountry',
      100,
      true,
    );
    await databases.createFloatAttribute(DATABASE_ID, LEADS_COLLECTION_ID, 'weight', true);
    await databases.createStringAttribute(DATABASE_ID, LEADS_COLLECTION_ID, 'weightUnit', 10, true);

    // Status and description
    await databases.createStringAttribute(DATABASE_ID, LEADS_COLLECTION_ID, 'status', 20, true);
    await databases.createStringAttribute(
      DATABASE_ID,
      LEADS_COLLECTION_ID,
      'description',
      1000,
      false,
    );

    // Admin information
    await databases.createStringAttribute(DATABASE_ID, LEADS_COLLECTION_ID, 'adminId', 255, true);
    await databases.createStringAttribute(
      DATABASE_ID,
      LEADS_COLLECTION_ID,
      'adminCountry',
      100,
      true,
    );

    // Timestamps
    await databases.createDatetimeAttribute(DATABASE_ID, LEADS_COLLECTION_ID, 'createdAt', true);
    await databases.createDatetimeAttribute(DATABASE_ID, LEADS_COLLECTION_ID, 'updatedAt', true);

    console.log('✅ Collection attributes added');

    // 4. Set collection permissions
    console.log('\n🔐 Setting collection permissions...');
    try {
      await databases.updateCollection(DATABASE_ID, LEADS_COLLECTION_ID, 'Leads', [
        'read("any")',
        'write("any")',
        'create("any")',
        'update("any")',
        'delete("any")',
      ]);
      console.log('✅ Collection permissions set');
    } catch (error) {
      console.error('❌ Failed to set collection permissions:', error.message);
    }

    // 5. Create indexes for better query performance
    console.log('\n🔍 Creating indexes...');
    try {
      // Index for admin filtering
      await databases.createIndex(DATABASE_ID, LEADS_COLLECTION_ID, 'adminId', 'key', ['adminId']);

      // Index for customer filtering
      await databases.createIndex(DATABASE_ID, LEADS_COLLECTION_ID, 'customerId', 'key', [
        'customerId',
      ]);

      // Index for status filtering
      await databases.createIndex(DATABASE_ID, LEADS_COLLECTION_ID, 'status', 'key', ['status']);

      // Index for customer email search
      await databases.createIndex(DATABASE_ID, LEADS_COLLECTION_ID, 'customerEmail', 'key', [
        'customerEmail',
      ]);

      // Index for date sorting
      await databases.createIndex(DATABASE_ID, LEADS_COLLECTION_ID, 'createdAt', 'key', [
        'createdAt',
      ]);

      console.log('✅ Indexes created');
    } catch (error) {
      console.error('❌ Failed to create indexes:', error.message);
    }

    console.log('\n🎉 Leads collection setup completed successfully!');
    console.log('\n📋 Collection details:');
    console.log(`   Database ID: ${DATABASE_ID}`);
    console.log(`   Collection ID: ${LEADS_COLLECTION_ID}`);
    console.log(`   Collection Name: Leads`);
    console.log('\n📝 Next steps:');
    console.log('   1. Add the collection ID to your environment variables:');
    console.log(`      NEXT_PUBLIC_APPWRITE_LEADS_COLLECTION_ID=${LEADS_COLLECTION_ID}`);
    console.log('   2. Restart your development server');
    console.log('   3. Access the admin dashboard at /dashboard/admin');
  } catch (error) {
    console.error('❌ Error setting up leads collection:', error);
    process.exit(1);
  }
}

// Run the setup
setupLeadsCollection();
