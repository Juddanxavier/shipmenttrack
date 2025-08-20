import { serverDatabases, serverUsers, serverTeams } from '@/config/appwrite.server';
import { Query } from 'node-appwrite';
import {
  DATABASE_ID,
  LEADS_COLLECTION_ID,
  TRACKING_COLLECTION_ID,
  USER_NOTIFICATIONS_COLLECTION_ID,
} from '@/config/appwrite.config';

// ============================================================================
// TYPES AND INTERFACES
// ============================================================================

export interface DeletionSummary {
  leads: number;
  trackingRecords: number;
  notifications: number;
  teams: number;
  errors: string[];
  warnings: string[];
  success: boolean;
}

export interface UserDeletionOptions {
  skipLeads?: boolean;
  skipTracking?: boolean;
  skipNotifications?: boolean;
  skipTeams?: boolean;
  dryRun?: boolean;
}

export interface UserInfo {
  $id: string;
  email: string;
  name?: string;
  status: boolean;
  registration: string;
  emailVerification: boolean;
  phoneVerification: boolean;
}

export interface TeamMembership {
  $id: string;
  teamId: string;
  userId: string;
  roles: string[];
  invited: string;
  joined: string;
  confirm: boolean;
}

// ============================================================================
// CONSTANTS AND CONFIGURATION
// ============================================================================

const ADMIN_TEAMS = ['INDIA_ADMIN', 'SRI_LANKA_ADMIN'] as const;
const BATCH_SIZE = 100; // Process documents in batches for better performance
const MAX_RETRIES = 3;
const RETRY_DELAY = 1000; // 1 second

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Sleep utility for retry delays
 */
function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Retry wrapper for async operations
 */
async function withRetry<T>(
  operation: () => Promise<T>,
  maxRetries: number = MAX_RETRIES,
  delay: number = RETRY_DELAY,
): Promise<T> {
  let lastError: Error;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));

      if (attempt === maxRetries) {
        throw lastError;
      }

      console.warn(`Attempt ${attempt} failed, retrying in ${delay}ms...`, lastError.message);
      await sleep(delay);
      delay *= 2; // Exponential backoff
    }
  }

  throw lastError!;
}

/**
 * Validate user ID format
 */
function validateUserId(userId: string): void {
  if (!userId || typeof userId !== 'string' || userId.trim().length === 0) {
    throw new Error('Invalid user ID: must be a non-empty string');
  }

  if (userId.length > 36) {
    throw new Error('Invalid user ID: must be 36 characters or less');
  }
}

/**
 * Check if a user is an admin based on team memberships
 */
async function checkUserIsAdmin(userId: string): Promise<boolean> {
  try {
    validateUserId(userId);

    const userTeams = await withRetry(() => serverUsers.listMemberships(userId));

    return userTeams.memberships.some((membership) =>
      ADMIN_TEAMS.includes(membership.teamId as any),
    );
  } catch (error) {
    console.error('Error checking if user is admin:', error);
    return false;
  }
}

/**
 * Get user information with validation
 */
async function getUserInfo(userId: string): Promise<UserInfo> {
  try {
    validateUserId(userId);

    const user = await withRetry(() => serverUsers.get(userId));

    if (!user.email) {
      throw new Error('User email is required for cascade deletion');
    }

    return {
      $id: user.$id,
      email: user.email,
      name: user.name,
      status: user.status,
      registration: user.registration,
      emailVerification: user.emailVerification,
      phoneVerification: user.phoneVerification,
    };
  } catch (error) {
    throw new Error(
      `Failed to get user info: ${error instanceof Error ? error.message : 'Unknown error'}`,
    );
  }
}

// ============================================================================
// CORE DELETION FUNCTIONS
// ============================================================================

/**
 * Delete documents in batches to avoid memory issues
 */
async function deleteDocumentsInBatches(
  collectionId: string,
  documents: any[],
  operationName: string,
): Promise<number> {
  if (documents.length === 0) {
    return 0;
  }

  let deletedCount = 0;
  const batches = [];

  // Split documents into batches
  for (let i = 0; i < documents.length; i += BATCH_SIZE) {
    batches.push(documents.slice(i, i + BATCH_SIZE));
  }

  console.log(
    `🗑️ Deleting ${documents.length} documents in ${batches.length} batches for ${operationName}`,
  );

  for (let batchIndex = 0; batchIndex < batches.length; batchIndex++) {
    const batch = batches[batchIndex];
    console.log(
      `📦 Processing batch ${batchIndex + 1}/${batches.length} (${batch.length} documents)`,
    );

    const deletePromises = batch.map((doc) =>
      withRetry(() => serverDatabases.deleteDocument(DATABASE_ID, collectionId, doc.$id))
        .then(() => {
          deletedCount++;
          return true;
        })
        .catch((error) => {
          console.error(`Failed to delete document ${doc.$id}:`, error);
          return false;
        }),
    );

    await Promise.all(deletePromises);
  }

  console.log(
    `✅ Successfully deleted ${deletedCount}/${documents.length} documents for ${operationName}`,
  );
  return deletedCount;
}

/**
 * Delete all leads associated with a specific user
 */
export async function deleteUserLeads(
  userId: string,
  options: UserDeletionOptions = {},
): Promise<number> {
  if (options.skipLeads) {
    console.log('⏭️ Skipping leads deletion as requested');
    return 0;
  }

  try {
    validateUserId(userId);

    const user = await getUserInfo(userId);
    const isAdmin = await checkUserIsAdmin(userId);

    let userLeads;
    let queryDescription: string;

    if (isAdmin) {
      // For admin users, find leads they created
      userLeads = await withRetry(() =>
        serverDatabases.listDocuments(DATABASE_ID, LEADS_COLLECTION_ID, [
          Query.equal('adminId', userId),
        ]),
      );
      queryDescription = `leads created by admin user ${userId}`;
    } else {
      // For customer users, find leads where their email is the customerEmail
      userLeads = await withRetry(() =>
        serverDatabases.listDocuments(DATABASE_ID, LEADS_COLLECTION_ID, [
          Query.equal('customerEmail', user.email),
        ]),
      );
      queryDescription = `leads associated with customer email ${user.email}`;
    }

    console.log(`🔍 Found ${userLeads.documents.length} ${queryDescription}`);

    if (options.dryRun) {
      console.log('🔍 DRY RUN: Would delete leads but skipping actual deletion');
      return userLeads.documents.length;
    }

    return await deleteDocumentsInBatches(LEADS_COLLECTION_ID, userLeads.documents, 'leads');
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes('Collection with the requested ID could not be found')
    ) {
      console.warn('⚠️ Leads collection not found, skipping leads deletion');
      return 0;
    }

    console.error('Error deleting user leads:', error);
    throw new Error(
      `Failed to delete user leads: ${error instanceof Error ? error.message : 'Unknown error'}`,
    );
  }
}

/**
 * Delete all tracking records owned by a specific user
 */
export async function deleteUserTrackingRecords(
  userId: string,
  options: UserDeletionOptions = {},
): Promise<number> {
  if (options.skipTracking) {
    console.log('⏭️ Skipping tracking records deletion as requested');
    return 0;
  }

  try {
    validateUserId(userId);

    const userTracking = await withRetry(() =>
      serverDatabases.listDocuments(DATABASE_ID, TRACKING_COLLECTION_ID, [
        Query.equal('userId', userId),
      ]),
    );

    console.log(
      `🔍 Found ${userTracking.documents.length} tracking records owned by user ${userId}`,
    );

    if (options.dryRun) {
      console.log('🔍 DRY RUN: Would delete tracking records but skipping actual deletion');
      return userTracking.documents.length;
    }

    return await deleteDocumentsInBatches(
      TRACKING_COLLECTION_ID,
      userTracking.documents,
      'tracking records',
    );
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes('Collection with the requested ID could not be found')
    ) {
      console.warn('⚠️ Tracking collection not found, skipping tracking records deletion');
      return 0;
    }

    console.error('Error deleting user tracking records:', error);
    throw new Error(
      `Failed to delete user tracking records: ${error instanceof Error ? error.message : 'Unknown error'}`,
    );
  }
}

/**
 * Delete all notifications for a specific user
 */
export async function deleteUserNotifications(
  userId: string,
  options: UserDeletionOptions = {},
): Promise<number> {
  if (options.skipNotifications) {
    console.log('⏭️ Skipping notifications deletion as requested');
    return 0;
  }

  try {
    validateUserId(userId);

    const userNotifications = await withRetry(() =>
      serverDatabases.listDocuments(DATABASE_ID, USER_NOTIFICATIONS_COLLECTION_ID, [
        Query.equal('userId', userId),
      ]),
    );

    console.log(`🔍 Found ${userNotifications.documents.length} notifications for user ${userId}`);

    if (options.dryRun) {
      console.log('🔍 DRY RUN: Would delete notifications but skipping actual deletion');
      return userNotifications.documents.length;
    }

    return await deleteDocumentsInBatches(
      USER_NOTIFICATIONS_COLLECTION_ID,
      userNotifications.documents,
      'notifications',
    );
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes('Collection with the requested ID could not be found')
    ) {
      console.warn('⚠️ Notifications collection not found, skipping notifications deletion');
      return 0;
    }

    console.error('Error deleting user notifications:', error);
    throw new Error(
      `Failed to delete user notifications: ${error instanceof Error ? error.message : 'Unknown error'}`,
    );
  }
}

/**
 * Remove user from all teams
 */
export async function removeUserFromTeams(
  userId: string,
  options: UserDeletionOptions = {},
): Promise<number> {
  if (options.skipTeams) {
    console.log('⏭️ Skipping team removal as requested');
    return 0;
  }

  try {
    validateUserId(userId);

    const userTeams = await withRetry(() => serverUsers.listMemberships(userId));

    console.log(`🔍 Found ${userTeams.memberships.length} team memberships for user ${userId}`);

    if (options.dryRun) {
      console.log('🔍 DRY RUN: Would remove user from teams but skipping actual removal');
      return userTeams.memberships.length;
    }

    let removedCount = 0;

    for (const membership of userTeams.memberships) {
      try {
        await withRetry(() => serverTeams.deleteMembership(membership.teamId, membership.$id));
        removedCount++;
        console.log(`✅ Removed user from team: ${membership.teamId}`);
      } catch (error) {
        console.error(`Failed to remove user from team ${membership.teamId}:`, error);
      }
    }

    console.log(
      `✅ Successfully removed user from ${removedCount}/${userTeams.memberships.length} teams`,
    );
    return removedCount;
  } catch (error) {
    console.error('Error removing user from teams:', error);
    throw new Error(
      `Failed to remove user from teams: ${error instanceof Error ? error.message : 'Unknown error'}`,
    );
  }
}

// ============================================================================
// MAIN CASCADE DELETION FUNCTION
// ============================================================================

/**
 * Perform cascade deletion for a user with comprehensive error handling
 */
export async function cascadeDeleteUser(
  userId: string,
  options: UserDeletionOptions = {},
): Promise<DeletionSummary> {
  const startTime = Date.now();
  const summary: DeletionSummary = {
    leads: 0,
    trackingRecords: 0,
    notifications: 0,
    teams: 0,
    errors: [],
    warnings: [],
    success: false,
  };

  console.log(`🗑️ Starting cascade deletion for user: ${userId}`);
  console.log(`⚙️ Options:`, options);

  try {
    // Validate user exists and get info
    const user = await getUserInfo(userId);
    console.log(`👤 User info: ${user.name || 'N/A'} (${user.email})`);

    // Step 1: Delete user leads
    try {
      console.log('📋 Step 1: Deleting user leads...');
      summary.leads = await deleteUserLeads(userId, options);
      console.log(`✅ Step 1 completed: Deleted ${summary.leads} leads`);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      summary.errors.push(`Leads deletion failed: ${errorMessage}`);
      console.error('❌ Step 1 failed: Error deleting user leads:', error);
    }

    // Step 2: Delete user tracking records
    try {
      console.log('📦 Step 2: Deleting user tracking records...');
      summary.trackingRecords = await deleteUserTrackingRecords(userId, options);
      console.log(`✅ Step 2 completed: Deleted ${summary.trackingRecords} tracking records`);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      summary.errors.push(`Tracking records deletion failed: ${errorMessage}`);
      console.error('❌ Step 2 failed: Error deleting user tracking records:', error);
    }

    // Step 3: Delete user notifications
    try {
      console.log('🔔 Step 3: Deleting user notifications...');
      summary.notifications = await deleteUserNotifications(userId, options);
      console.log(`✅ Step 3 completed: Deleted ${summary.notifications} notifications`);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      summary.errors.push(`Notifications deletion failed: ${errorMessage}`);
      console.error('❌ Step 3 failed: Error deleting user notifications:', error);
    }

    // Step 4: Remove user from teams
    try {
      console.log('👥 Step 4: Removing user from teams...');
      summary.teams = await removeUserFromTeams(userId, options);
      console.log(`✅ Step 4 completed: Removed from ${summary.teams} teams`);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      summary.errors.push(`Team removal failed: ${errorMessage}`);
      console.error('❌ Step 4 failed: Error removing user from teams:', error);
    }

    // Step 5: Delete the user account (only if not dry run)
    if (!options.dryRun) {
      try {
        console.log('👤 Step 5: Deleting user account...');
        await withRetry(() => serverUsers.delete(userId));
        console.log(`✅ Step 5 completed: User account deleted: ${userId}`);
        summary.success = true;
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        summary.errors.push(`User account deletion failed: ${errorMessage}`);
        console.error('❌ Step 5 failed: Error deleting user account:', error);
        throw new Error(`Failed to delete user account: ${errorMessage}`);
      }
    } else {
      console.log('🔍 DRY RUN: Would delete user account but skipping actual deletion');
      summary.success = true;
    }

    const duration = Date.now() - startTime;
    console.log(`🎉 Cascade deletion completed for user: ${userId} in ${duration}ms`);
    console.log(`📊 Summary:`, {
      leads: summary.leads,
      trackingRecords: summary.trackingRecords,
      notifications: summary.notifications,
      teams: summary.teams,
      errors: summary.errors.length,
      warnings: summary.warnings.length,
      success: summary.success,
    });

    return summary;
  } catch (error) {
    const duration = Date.now() - startTime;
    console.error(`💥 Cascade deletion failed for user: ${userId} after ${duration}ms`, error);

    summary.errors.push(
      `Cascade deletion failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
    );
    summary.success = false;

    return summary;
  }
}

// ============================================================================
// PREVIEW AND VALIDATION FUNCTIONS
// ============================================================================

/**
 * Get user deletion preview with comprehensive data analysis
 */
export async function getUserDeletionPreview(userId: string): Promise<DeletionSummary> {
  const summary: DeletionSummary = {
    leads: 0,
    trackingRecords: 0,
    notifications: 0,
    teams: 0,
    errors: [],
    warnings: [],
    success: true,
  };

  console.log(`🔍 Getting deletion preview for user: ${userId}`);

  try {
    // Get user details to check if they're an admin
    const user = await getUserInfo(userId);
    const isAdmin = await checkUserIsAdmin(userId);

    console.log(
      `👤 User: ${user.name || 'N/A'} (${user.email}) - ${isAdmin ? 'Admin' : 'Customer'}`,
    );

    // Count leads
    try {
      if (isAdmin) {
        const userLeads = await withRetry(() =>
          serverDatabases.listDocuments(DATABASE_ID, LEADS_COLLECTION_ID, [
            Query.equal('adminId', userId),
          ]),
        );
        summary.leads = userLeads.documents.length;
        console.log(`📋 Found ${summary.leads} leads created by admin`);
      } else {
        const userLeads = await withRetry(() =>
          serverDatabases.listDocuments(DATABASE_ID, LEADS_COLLECTION_ID, [
            Query.equal('customerEmail', user.email),
          ]),
        );
        summary.leads = userLeads.documents.length;
        console.log(`📋 Found ${summary.leads} leads associated with customer email`);
      }
    } catch (error) {
      if (
        error instanceof Error &&
        error.message.includes('Collection with the requested ID could not be found')
      ) {
        summary.warnings.push('Leads collection not found');
        console.warn('⚠️ Leads collection not found, skipping leads count');
      } else {
        summary.errors.push(
          `Failed to count leads: ${error instanceof Error ? error.message : 'Unknown error'}`,
        );
        console.error('❌ Error counting leads:', error);
      }
    }

    // Count tracking records
    try {
      const userTracking = await withRetry(() =>
        serverDatabases.listDocuments(DATABASE_ID, TRACKING_COLLECTION_ID, [
          Query.equal('userId', userId),
        ]),
      );
      summary.trackingRecords = userTracking.documents.length;
      console.log(`📦 Found ${summary.trackingRecords} tracking records`);
    } catch (error) {
      if (
        error instanceof Error &&
        error.message.includes('Collection with the requested ID could not be found')
      ) {
        summary.warnings.push('Tracking collection not found');
        console.warn('⚠️ Tracking collection not found, skipping tracking records count');
      } else {
        summary.errors.push(
          `Failed to count tracking records: ${error instanceof Error ? error.message : 'Unknown error'}`,
        );
        console.error('❌ Error counting tracking records:', error);
      }
    }

    // Count notifications
    try {
      const userNotifications = await withRetry(() =>
        serverDatabases.listDocuments(DATABASE_ID, USER_NOTIFICATIONS_COLLECTION_ID, [
          Query.equal('userId', userId),
        ]),
      );
      summary.notifications = userNotifications.documents.length;
      console.log(`🔔 Found ${summary.notifications} notifications`);
    } catch (error) {
      if (
        error instanceof Error &&
        error.message.includes('Collection with the requested ID could not be found')
      ) {
        summary.warnings.push('Notifications collection not found');
        console.warn('⚠️ Notifications collection not found, skipping notifications count');
      } else {
        summary.errors.push(
          `Failed to count notifications: ${error instanceof Error ? error.message : 'Unknown error'}`,
        );
        console.error('❌ Error counting notifications:', error);
      }
    }

    // Count team memberships
    try {
      const userTeams = await withRetry(() => serverUsers.listMemberships(userId));
      summary.teams = userTeams.memberships.length;
      console.log(`👥 Found ${summary.teams} team memberships`);

      // Log team details for better visibility
      if (userTeams.memberships.length > 0) {
        console.log('📋 Team memberships:');
        userTeams.memberships.forEach((membership) => {
          console.log(`   - ${membership.teamId} (${membership.roles.join(', ')})`);
        });
      }
    } catch (error) {
      summary.errors.push(
        `Failed to count team memberships: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
      console.error('❌ Error counting team memberships:', error);
    }

    console.log(`📊 Deletion preview completed:`, {
      leads: summary.leads,
      trackingRecords: summary.trackingRecords,
      notifications: summary.notifications,
      teams: summary.teams,
      warnings: summary.warnings.length,
      errors: summary.errors.length,
    });

    return summary;
  } catch (error) {
    console.error('💥 Error getting deletion preview:', error);
    summary.errors.push(
      `Preview failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
    );
    summary.success = false;
    return summary;
  }
}

/**
 * Validate if a user can be deleted (safety check)
 */
export async function validateUserDeletion(
  userId: string,
): Promise<{ canDelete: boolean; reasons: string[] }> {
  const reasons: string[] = [];

  try {
    validateUserId(userId);

    // Check if user exists
    const user = await getUserInfo(userId);

    // Check if user is currently active
    if (!user.status) {
      reasons.push('User account is already inactive');
    }

    // Check if user is an admin
    const isAdmin = await checkUserIsAdmin(userId);
    if (isAdmin) {
      reasons.push('User is an admin - consider deactivating instead of deleting');
    }

    // Check if user has recent activity (optional safety check)
    // This could be expanded to check for recent logins, etc.

    return {
      canDelete: reasons.length === 0,
      reasons,
    };
  } catch (error) {
    reasons.push(`Validation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    return {
      canDelete: false,
      reasons,
    };
  }
}
