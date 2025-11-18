import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  AUTH_SESSION_EVENT,
  clearSession,
  getStoredSession,
  storeSession as persistSession,
  refreshSession as requestSessionRefresh,
  requestSessionFromPeers,
} from "../services/authSession.js";

const REFRESH_MARGIN_MS = 3 * 60 * 1000;
const MIN_REFRESH_DELAY_MS = 15 * 1000;

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [session, setSession] = useState(() => getStoredSession());
  const refreshTimerRef = useRef(null);
  const requestedSessionSyncRef = useRef(false);

  const clearRefreshTimer = useCallback(() => {
    if (refreshTimerRef.current) {
      clearTimeout(refreshTimerRef.current);
      refreshTimerRef.current = null;
    }
  }, []);

  const computeExpirationMs = useCallback((currentSession) => {
    if (!currentSession) return null;
    if (typeof currentSession.expires_at === "number") {
      return currentSession.expires_at * 1000;
    }
    if (typeof currentSession.expires_in === "number") {
      return Date.now() + currentSession.expires_in * 1000;
    }
    return null;
  }, []);

  const signIn = useCallback((nextSession, options = {}) => {
    if (!nextSession) return;
    persistSession(nextSession, options);
    setSession(nextSession);
  }, []);

  const signOut = useCallback(() => {
    clearRefreshTimer();
    clearSession();
    setSession(null);
  }, [clearRefreshTimer]);

  const triggerRefresh = useCallback(async () => {
    try {
      const nextSession = await requestSessionRefresh();
      if (nextSession) {
        setSession(nextSession);
        return;
      }
    } catch (error) {
      console.error("Failed to refresh auth session", error);
    }
    signOut();
  }, [signOut]);

  const scheduleRefresh = useCallback(
    (nextSession) => {
      if (typeof window === "undefined") return;
      clearRefreshTimer();
      if (!nextSession?.refresh_token) return;
      const expiresAt = computeExpirationMs(nextSession);
      if (!expiresAt) return;
      const timeUntilExpiry = expiresAt - Date.now();
      if (timeUntilExpiry <= 0) {
        triggerRefresh();
        return;
      }
      if (timeUntilExpiry <= REFRESH_MARGIN_MS) {
        triggerRefresh();
        return;
      }
      const delay = Math.max(timeUntilExpiry - REFRESH_MARGIN_MS, MIN_REFRESH_DELAY_MS);
      refreshTimerRef.current = window.setTimeout(triggerRefresh, delay);
    },
    [clearRefreshTimer, computeExpirationMs, triggerRefresh]
  );

  useEffect(() => {
    scheduleRefresh(session);
    return () => clearRefreshTimer();
  }, [session, scheduleRefresh, clearRefreshTimer]);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;

    const handleSessionChange = (event) => {
      if (event?.detail !== undefined) {
        setSession(event.detail);
        return;
      }
      setSession(getStoredSession());
    };

    window.addEventListener(AUTH_SESSION_EVENT, handleSessionChange);
    return () => window.removeEventListener(AUTH_SESSION_EVENT, handleSessionChange);
  }, []);

  useEffect(() => {
    if (session) {
      requestedSessionSyncRef.current = false;
      return;
    }
    if (requestedSessionSyncRef.current) return;
    requestedSessionSyncRef.current = true;
    requestSessionFromPeers();
  }, [session]);

  const value = useMemo(() => ({
    session,
    user: session?.user ?? null,
    onboardingStatus: session?.onboardingStatus ?? null,
    isAuthenticated: Boolean(session?.access_token),
    signIn,
    signOut,
  }), [session, signIn, signOut]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
