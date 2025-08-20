const { Client, Databases, ID, Permission, Role } = require('node-appwrite');

// Configuration
const ENDPOINT = process.env.APPWRITE_ENDPOINT || process.env.NEXT_PUBLIC_APPWRITE_URL;
const PROJECT_ID = process.env.APPWRITE_PROJECT_ID || process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID;
const API_KEY = process.env.APPWRITE_API_KEY || process.env.NEXT_PUBLIC_APPWRITE_KEY;
const DATABASE_ID = process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID || 'appshipment_db';
const TRACKING_COLLECTION_ID =
  process.env.NEXT_PUBLIC_APPWRITE_TRACKING_COLLECTION_ID || 'shipment_tracking';

// Initialize Appwrite client
const client = new Client();
client.setEndpoint(ENDPOINT);
client.setProject(PROJECT_ID);
client.setKey(API_KEY);

const databases = new Databases(client);

async function setupTrackingCollection() {
  try {
    console.log('🚀 Setting up tracking collection...');

    // Check if database exists, create if not
    try {
      await databases.get(DATABASE_ID);
      console.log('✅ Database exists');
    } catch (error) {
      console.log('❌ Database not found, creating...');
      await databases.create(DATABASE_ID, 'AppShipment Database');
      console.log('✅ Database created');
    }

    // Check if collection exists
    let collectionExists = false;
    try {
      await databases.getCollection(DATABASE_ID, TRACKING_COLLECTION_ID);
      collectionExists = true;
      console.log('✅ Tracking collection already exists');
    } catch (error) {
      console.log('❌ Tracking collection not found, creating...');
    }

    if (!collectionExists) {
      // Create tracking collection
      await databases.createCollection(DATABASE_ID, TRACKING_COLLECTION_ID, 'Shipment Tracking', [
        Permission.read(Role.users()),
        Permission.create(Role.users()),
        Permission.update(Role.users()),
        Permission.delete(Role.users()),
      ]);
      console.log('✅ Tracking collection created');

      // Create attributes
      const attributes = [
        // Tracking information
        {
          key: 'trackingNumber',
          type: 'string',
          size: 100,
          required: true,
          array: false,
        },
        {
          key: 'carrier',
          type: 'string',
          size: 50,
          required: true,
          array: false,
        },
        {
          key: 'userId',
          type: 'string',
          size: 36,
          required: true,
          array: false,
        },
        {
          key: 'status',
          type: 'string',
          size: 50,
          required: true,
          array: false,
        },
        {
          key: 'eta',
          type: 'string',
          size: 50,
          required: false,
          array: false,
        },
        {
          key: 'serviceLevel',
          type: 'string',
          size: 100,
          required: true,
          array: false,
        },
        // Address information
        {
          key: 'addressFrom',
          type: 'object',
          required: true,
          array: false,
        },
        {
          key: 'addressTo',
          type: 'object',
          required: true,
          array: false,
        },
        // Tracking history
        {
          key: 'trackingHistory',
          type: 'object',
          required: true,
          array: true,
        },
        // Timestamps
        {
          key: 'lastUpdated',
          type: 'string',
          size: 50,
          required: true,
          array: false,
        },
        {
          key: 'createdAt',
          type: 'string',
          size: 50,
          required: true,
          array: false,
        },
        {
          key: 'updatedAt',
          type: 'string',
          size: 50,
          required: true,
          array: false,
        },
      ];

      // Create attributes
      for (const attr of attributes) {
        try {
          if (attr.type === 'string') {
            await databases.createStringAttribute(
              DATABASE_ID,
              TRACKING_COLLECTION_ID,
              attr.key,
              attr.size,
              attr.required,
              attr.array,
            );
          } else if (attr.type === 'object') {
            await databases.createObjectAttribute(
              DATABASE_ID,
              TRACKING_COLLECTION_ID,
              attr.key,
              attr.required,
              attr.array,
            );
          }
          console.log(`✅ Created attribute: ${attr.key}`);
        } catch (error) {
          console.log(`⚠️  Attribute ${attr.key} might already exist:`, error.message);
        }
      }

      // Create indexes for better query performance
      const indexes = [
        {
          key: 'idx_userId',
          type: 'key',
          attributes: ['userId'],
        },
        {
          key: 'idx_trackingNumber',
          type: 'key',
          attributes: ['trackingNumber'],
        },
        {
          key: 'idx_carrier',
          type: 'key',
          attributes: ['carrier'],
        },
        {
          key: 'idx_status',
          type: 'key',
          attributes: ['status'],
        },
        {
          key: 'idx_createdAt',
          type: 'key',
          attributes: ['createdAt'],
        },
        {
          key: 'idx_userId_trackingNumber',
          type: 'key',
          attributes: ['userId', 'trackingNumber'],
        },
      ];

      for (const index of indexes) {
        try {
          await databases.createIndex(
            DATABASE_ID,
            TRACKING_COLLECTION_ID,
            index.key,
            index.type,
            index.attributes,
          );
          console.log(`✅ Created index: ${index.key}`);
        } catch (error) {
          console.log(`⚠️  Index ${index.key} might already exist:`, error.message);
        }
      }

      console.log('✅ Tracking collection setup completed!');
    }

    // Test the collection by listing documents
    try {
      const documents = await databases.listDocuments(DATABASE_ID, TRACKING_COLLECTION_ID);
      console.log(`📊 Collection contains ${documents.total} documents`);
    } catch (error) {
      console.log('⚠️  Could not list documents:', error.message);
    }
  } catch (error) {
    console.error('❌ Error setting up tracking collection:', error);
    process.exit(1);
  }
}

// Run the setup
if (require.main === module) {
  setupTrackingCollection()
    .then(() => {
      console.log('🎉 Setup completed successfully!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('💥 Setup failed:', error);
      process.exit(1);
    });
}

module.exports = { setupTrackingCollection };
