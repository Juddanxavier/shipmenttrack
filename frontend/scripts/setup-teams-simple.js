const { Client, Teams } = require('node-appwrite');

const client = new Client()
  .setEndpoint('http://localhost/v1')
  .setProject('68938d1e003b8e5ca7f1')
  .setKey(
    'standard_e4f6f272e1fd5f8cc32ed98cccb9d43b91068c4715a45018904d29b2b61c60cf455ff417f99b091732d743e417669da67a783a847c3e67d11752c2951241a13a90e10a11e2ab0173b6b5f8d6318ca0a0901469366f11cff3dc497066b9c28e7ab90996a2040ac8c96ccf73695d998bf6b4489c5eabef18066fa43731dadf8434',
  );

const teams = new Teams(client);

async function setupTeams() {
  console.log('Setting up teams...\n');

  const teamConfigs = [
    {
      teamId: 'INDIA_CUSTOMER',
      name: 'India Customers',
      roles: ['customer'],
    },
    {
      teamId: 'INDIA_ADMIN',
      name: 'India Admins',
      roles: ['admin'],
    },
    {
      teamId: 'SRI_LANKA_CUSTOMER',
      name: 'Sri Lanka Customers',
      roles: ['customer'],
    },
    {
      teamId: 'SRI_LANKA_ADMIN',
      name: 'Sri Lanka Admins',
      roles: ['admin'],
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
