import { useUser } from "@clerk/nextjs";
import { UserRole } from "../lib/permissions";

export function useUserRole(): { role: UserRole | null; isLoaded: boolean } {
  const { user, isLoaded } = useUser();
  
  if (!isLoaded || !user) {
    return { role: null, isLoaded };
  }

  // Fallback to team_member if no role is set
  const role = (user.publicMetadata?.role as UserRole) || 'team_member';
  
  return { role, isLoaded };
}
