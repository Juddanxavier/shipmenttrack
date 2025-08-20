const { Client, Databases, Users, Teams } = require('node-appwrite');

// Configuration
const ENDPOINT = process.env.APPWRITE_ENDPOINT ?? process.env.NEXT_PUBLIC_APPWRITE_URL;
const PROJECT_ID = process.env.APPWRITE_PROJECT_ID ?? process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID;
const API_KEY = process.env.APPWRITE_API_KEY;

const DATABASE_ID = process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID ?? 'appshipment_db';
const LEADS_COLLECTION_ID = process.env.NEXT_PUBLIC_APPWRITE_LEADS_COLLECTION_ID ?? 'leads';

// Initialize Appwrite client
const client = new Client().setEndpoint(ENDPOINT).setProject(PROJECT_ID).setKey(API_KEY);

const databases = new Databases(client);
const users = new Users(client);
const teams = new Teams(client);

async function addCustomerAssociations() {
  try {
    console.log('🚀 Starting customer associations setup...');

    // 1. Add customerId attribute to leads collection
    console.log('\n📋 Adding customerId attribute to leads collection...');
    try {
      await databases.createStringAttribute(
        DATABASE_ID,
        LEADS_COLLECTION_ID,
        'customerId',
        255,
        true, // Required
      );
      console.log('✅ customerId attribute added to leads collection');
    } catch (error) {
      if (error.code === 409) {
        console.log('ℹ️ customerId attribute already exists');
      } else {
        console.error('❌ Failed to add customerId attribute:', error.message);
        throw error;
      }
    }

    // 2. Create index for customerId for better query performance
    console.log('\n🔍 Creating customerId index...');
    try {
      await databases.createIndex(DATABASE_ID, LEADS_COLLECTION_ID, 'customerId', 'key', [
        'customerId',
      ]);
      console.log('✅ customerId index created');
    } catch (error) {
      if (error.code === 409) {
        console.log('ℹ️ customerId index already exists');
      } else {
        console.error('❌ Failed to create customerId index:', error.message);
      }
    }

    // 3. Update existing leads to associate them with customer users
    console.log('\n🔄 Updating existing leads with customer associations...');

    // Get all leads
    const leads = await databases.listDocuments(DATABASE_ID, LEADS_COLLECTION_ID, []);
    console.log(`📊 Found ${leads.documents.length} existing leads`);

    let updatedCount = 0;
    let skippedCount = 0;

    for (const lead of leads.documents) {
      try {
        // Skip if lead already has customerId
        if (lead.customerId) {
          console.log(`⏭️ Lead ${lead.$id} already has customerId: ${lead.customerId}`);
          skippedCount++;
          continue;
        }

        // Find customer user by email
        const customerUser = await findCustomerByEmail(lead.customerEmail);

        if (customerUser) {
          // Update lead with customerId
          await databases.updateDocument(DATABASE_ID, LEADS_COLLECTION_ID, lead.$id, {
            customerId: customerUser.$id,
          });
          console.log(
            `✅ Updated lead ${lead.$id} with customerId: ${customerUser.$id} (${customerUser.email})`,
          );
          updatedCount++;
        } else {
          console.log(
            `⚠️ No customer user found for email: ${lead.customerEmail} in lead ${lead.$id}`,
          );
          skippedCount++;
        }
      } catch (error) {
        console.error(`❌ Error updating lead ${lead.$id}:`, error.message);
        skippedCount++;
      }
    }

    console.log('\n📈 Summary:');
    console.log(`   ✅ Updated: ${updatedCount} leads`);
    console.log(`   ⏭️ Skipped: ${skippedCount} leads`);
    console.log(`   📊 Total: ${leads.documents.length} leads`);

    console.log('\n🎉 Customer associations setup completed successfully!');
    console.log('\n📝 Next steps:');
    console.log('   1. Restart your development server');
    console.log('   2. Test creating new leads with customer selection');
    console.log('   3. Test cascade deletion for customer users');
  } catch (error) {
    console.error('❌ Error setting up customer associations:', error);
    process.exit(1);
  }
}

async function findCustomerByEmail(email) {
  try {
    // Get all customer teams
    const teamsResponse = await teams.list();
    const customerTeams = teamsResponse.teams.filter(
      (team) => team.$id === 'INDIA_CUSTOMER' || team.$id === 'SRI_LANKA_CUSTOMER',
    );

    // Search in each customer team
    for (const team of customerTeams) {
      const teamMembers = await teams.listMemberships(team.$id);

      for (const membership of teamMembers.memberships) {
        try {
          const user = await users.get(membership.userId);
          if (user.email === email) {
            return user;
          }
        } catch (error) {
          console.error(`Error fetching user ${membership.userId}:`, error.message);
        }
      }
    }

    return null;
  } catch (error) {
    console.error('Error finding customer by email:', error.message);
    return null;
  }
}

// Run the setup
addCustomerAssociations();
