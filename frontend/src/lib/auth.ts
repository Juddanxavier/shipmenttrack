/**
 * Authentication utilities for server-side operations
 */

/**
 * Get user information from Appwrite session cookie
 * @param cookie - The session cookie string
 * @returns User object from Appwrite
 * @throws Error if unauthorized
 */
export async function getUserFromCookie(cookie: string) {
  const ENDPOINT = process.env.APPWRITE_ENDPOINT ?? process.env.NEXT_PUBLIC_APPWRITE_URL;
  const PROJECT_ID = process.env.APPWRITE_PROJECT_ID ?? process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID;

  if (!ENDPOINT || !PROJECT_ID) {
    throw new Error('Appwrite configuration missing');
  }

  const accRes = await fetch(ENDPOINT + '/account', {
    headers: { 'X-Appwrite-Project': PROJECT_ID, cookie },
    cache: 'no-store',
  });

  if (!accRes.ok) {
    throw new Error('Unauthorized');
  }

  return await accRes.json();
}

/**
 * Validate user authentication from request
 * @param req - NextRequest object
 * @returns User object if authenticated
 * @throws Error if not authenticated
 */
export async function validateAuth(req: Request) {
  const cookie = req.headers.get('cookie') ?? '';

  if (!cookie) {
    throw new Error('No session cookie found');
  }

  return await getUserFromCookie(cookie);
}

/**
 * Check if user has admin role
 * @param user - User object from Appwrite
 * @returns boolean indicating if user is admin
 */
export function isAdmin(user: any): boolean {
  return user?.labels?.includes('admin') ?? user?.roles?.includes('admin') ?? false;
}

/**
 * Check if user has customer role
 * @param user - User object from Appwrite
 * @returns boolean indicating if user is customer
 */
export function isCustomer(user: any): boolean {
  return user?.labels?.includes('customer') ?? user?.roles?.includes('customer') ?? false;
}

/**
 * Check if user is admin by checking team memberships
 * @param userId - User ID to check
 * @returns Promise<boolean> indicating if user is admin
 */
export async function checkUserIsAdmin(userId: string): Promise<boolean> {
  try {
    const { serverTeams } = await import('@/config/appwrite.server');
    const teamsResponse = await serverTeams.list();
    console.log('🔍 Total teams found:', teamsResponse.total);

    for (const team of teamsResponse.teams) {
      const isAdminInTeam = await checkUserAdminInTeam(team.$id, userId, team.name);
      if (isAdminInTeam) {
        return true;
      }
    }

    return false;
  } catch (error) {
    console.error('❌ Error checking admin status:', error);
    return false;
  }
}

/**
 * Check if user from cookie is admin
 * @param cookie - Session cookie string
 * @returns Promise<boolean> indicating if user is admin
 */
export async function checkUserIsAdminFromCookie(cookie: string): Promise<boolean> {
  try {
    const user = await getUserFromCookie(cookie);
    return await checkUserIsAdmin(user.$id);
  } catch (error) {
    console.error('❌ Error checking admin status from cookie:', error);
    return false;
  }
}

/**
 * Helper function to check if user is admin in a specific team
 * @param teamId - Team ID to check
 * @param userId - User ID to check
 * @param teamName - Team name for logging
 * @returns Promise<boolean> indicating if user is admin in the team
 */
async function checkUserAdminInTeam(
  teamId: string,
  userId: string,
  teamName: string,
): Promise<boolean> {
  try {
    const { serverTeams } = await import('@/config/appwrite.server');
    const membershipsResponse = await serverTeams.listMemberships(teamId);
    const userMembership = membershipsResponse.memberships.find(
      (membership: any) => membership.userId === userId,
    );

    if (!userMembership) {
      return false;
    }

    console.log(`🔍 User is member of team: ${teamName} with roles:`, userMembership.roles);
    return Array.isArray(userMembership.roles) && userMembership.roles.includes('admin');
  } catch (teamError) {
    console.error(`❌ Error checking team ${teamId}:`, teamError);
    return false;
  }
}
