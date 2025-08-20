/** @format */

const { Client, Teams } = require('node-appwrite');
const path = require('path');

// Load environment variables
const envPath = path.join(__dirname, '..', '.env');
require('dotenv').config({ path: envPath });

const ENDPOINT =
  process.env.APPWRITE_ENDPOINT ||
  process.env.NEXT_PUBLIC_APPWRITE_URL ||
  'http://localhost/v1';
const PROJECT_ID =
  process.env.APPWRITE_PROJECT_ID ||
  process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID ||
  '68938d1e003b8e5ca7f1';
const API_KEY = process.env.APPWRITE_API_KEY || 'your-admin-api-key-here';

const client = new Client()
  .setEndpoint(ENDPOINT)
  .setProject(PROJECT_ID)
  .setKey(API_KEY);
const teams = new Teams(client);

async function setupTeams() {
  console.log('Setting up teams...\n');

  const teamConfigs = [
    {
      teamId: 'INDIA_CUSTOMER',
      name: 'India Customers',
      roles: ['member'],
    },
    {
      teamId: 'SRI_LANKA_CUSTOMER',
      name: 'Sri Lanka Customers',
      roles: ['member'],
    },
  ];

  for (const config of teamConfigs) {
    try {
      console.log(`Creating team: ${config.name} (${config.teamId})`);

      // Check if team already exists
      try {
        const existingTeam = await teams.get(config.teamId);
        console.log(`✅ Team ${config.name} already exists`);
      } catch (error) {
        if (error.code === 404) {
          // Create team if it doesn't exist
          await teams.create(config.teamId, config.name);
          console.log(`✅ Team ${config.name} created successfully`);
        } else {
          throw error;
        }
      }
    } catch (error) {
      console.error(`❌ Failed to create team ${config.name}:`, error.message);
    }
  }

  console.log('\nCurrent teams:');
  try {
    const teamList = await teams.list();
    teamList.teams.forEach((team) => {
      console.log(`  - ${team.$id}: ${team.name}`);
    });
  } catch (error) {
    console.error('Failed to list teams:', error.message);
  }
}

setupTeams().catch(console.error);
