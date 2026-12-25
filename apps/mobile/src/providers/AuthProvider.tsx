import {
  createAuthSession,
  type AuthError,
  type AuthSession,
  type AuthSessionState,
  type AuthUser,
} from "@moingaymotdoan/core/auth";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createWorkosMobileAuthAdapter } from "../adapters/workos-auth";

export type AuthContextValue = {
  initialized: boolean;
  loading: boolean;
  configured: boolean;
  user: AuthUser | null;
  error: AuthError | null;
  redirectReturnTo: string | null;
  signIn: (returnTo?: string) => Promise<void>;
  signUp: (returnTo?: string) => Promise<void>;
  signOut: () => Promise<void>;
  getAccessToken: (forceRefresh?: boolean) => Promise<string | null>;
  clearRedirectReturnTo: () => void;
};

const FALLBACK_AUTH: AuthContextValue = {
  initialized: false,
  loading: false,
  configured: false,
  user: null,
  error: null,
  redirectReturnTo: null,
  signIn: async () => {},
  signUp: async () => {},
  signOut: async () => {},
  getAccessToken: async () => null,
  clearRedirectReturnTo: () => {},
};

const AuthContext = createContext<AuthContextValue>(FALLBACK_AUTH);

export function AuthProvider({
  session: injectedSession,
  children,
}: {
  session?: AuthSession;
  children: ReactNode;
}) {
  const ownedSessionRef = useRef<AuthSession | null>(null);
  if (!injectedSession && !ownedSessionRef.current) {
    ownedSessionRef.current = createAuthSession(createWorkosMobileAuthAdapter(), {
      defaultReturnTo: () => "/history",
    });
  }
  const session = injectedSession ?? ownedSessionRef.current!;

  const [state, setState] = useState<AuthSessionState>(() => session.getState());

  useEffect(() => {
    const unsubscribe = session.subscribe(setState);
    setState(session.getState());
    void session.boot();
    return () => {
      unsubscribe();
      if (!injectedSession) {
        session.dispose();
        ownedSessionRef.current = null;
      }
    };
  }, [session, injectedSession]);

  const signIn = useCallback((returnTo?: string) => session.signIn(returnTo), [session]);
  const signUp = useCallback((returnTo?: string) => session.signUp(returnTo), [session]);
  const signOut = useCallback(() => session.signOut(), [session]);
  const getAccessToken = useCallback(
    (forceRefresh?: boolean) => session.getAccessToken(forceRefresh),
    [session],
  );
  const clearRedirectReturnTo = useCallback(() => session.clearRedirectReturnTo(), [session]);

  const value = useMemo<AuthContextValue>(
    () => ({
      initialized: state.initialized,
      loading: state.loading,
      configured: state.configured,
      user: state.user,
      error: state.error,
      redirectReturnTo: state.redirectReturnTo,
      signIn,
      signUp,
      signOut,
      getAccessToken,
      clearRedirectReturnTo,
    }),
    [state, signIn, signUp, signOut, getAccessToken, clearRedirectReturnTo],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  return useContext(AuthContext);
}
