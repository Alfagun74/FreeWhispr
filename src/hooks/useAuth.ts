/**
 * FreeWhispr has no accounts. This hook keeps the signed-out shape the
 * remaining renderer code expects, so components written for the upstream
 * account flow do not need to branch on authentication.
 *
 * There is no session fetch, no policy fetch and no credential refresh here:
 * the app never talks to an auth server.
 */
export function useAuth() {
  return {
    isSignedIn: false,
    isGracePeriodOnly: false,
    isLoaded: true,
    session: null,
    user: null,
    isOfflineAccount: false,
    refetch: async () => null,
  };
}
