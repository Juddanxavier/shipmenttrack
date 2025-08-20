/**
 * Role checking utilities
 */

export interface Team {
  teamId: string;
  teamName: string;
  roles: string[];
  joined: string;
  confirm: boolean;
}

export interface UserData {
  authenticated: boolean;
  teams?: Team[];
  [key: string]: any;
}

/**
 * Check if user has admin role
 */
export function isAdmin(userData: UserData | null): boolean {
  return userData?.teams?.some((team) => team.roles && team.roles.includes('admin')) ?? false;
}

/**
 * Check if user has customer role
 */
export function isCustomer(userData: UserData | null): boolean {
  return userData?.teams?.some((team) => team.roles && team.roles.includes('customer')) ?? false;
}

/**
 * Get user's primary role
 */
export function getUserRole(userData: UserData | null): 'admin' | 'customer' | 'none' {
  if (isAdmin(userData)) return 'admin';
  if (isCustomer(userData)) return 'customer';
  return 'none';
}

/**
 * Check if user has specific role in specific team
 */
export function hasRoleInTeam(userData: UserData | null, teamName: string, role: string): boolean {
  return (
    userData?.teams?.some(
      (team) => team.teamName === teamName && team.roles && team.roles.includes(role),
    ) ?? false
  );
}

/**
 * Get all teams for user
 */
export function getUserTeams(userData: UserData | null): Team[] {
  return userData?.teams ?? [];
}

/**
 * Get all roles for user across all teams
 */
export function getUserRoles(userData: UserData | null): string[] {
  const roles = new Set<string>();
  userData?.teams?.forEach((team) => {
    team.roles?.forEach((role) => roles.add(role));
  });
  return Array.from(roles);
}

/**
 * Check if user is authenticated
 */
export function isAuthenticated(userData: UserData | null): boolean {
  return userData?.authenticated ?? false;
}

/**
 * Check if user needs onboarding
 */
export function needsOnboarding(userData: UserData | null): boolean {
  return userData?.needsOnboarding ?? false;
}
