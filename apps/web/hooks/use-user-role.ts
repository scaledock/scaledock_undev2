import { useUser } from "@clerk/nextjs";
import { UserRole } from "../lib/permissions";

/**
 * @warning STRICTLY FOR UI RENDERING ONLY!
 * This hook reads the user role from Clerk's frontend session metadata.
 * It MUST NEVER be used for security authorization, data filtering, or access control 
 * as frontend data can be stale or manipulated. True authorization must happen 
 * on the server via tRPC middleware or RLS policies.
 */
export function useUserRole(): { role: UserRole | null; isLoaded: boolean } {
  const { user, isLoaded } = useUser();
  
  if (!isLoaded || !user) {
    return { role: null, isLoaded };
  }

  // Fallback to team_member if no role is set
  const role = (user.publicMetadata?.role as UserRole) || 'team_member';
  
  return { role, isLoaded };
}
