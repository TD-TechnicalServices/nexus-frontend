const AUTH_SESSION_KEY = "nexus.session";
const AUTH_SESSION_SCOPE_KEY = "nexus.session.scope";
const AUTH_MESSAGE_KEY = "nexus.authMessage";
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? "https://nexus-backend.nexus-hub.workers.dev";
const REFRESH_ENDPOINT = `${API_BASE_URL}/api/auth/refresh-session`;
const AUTH_SESSION_EVENT = "nexus-auth-session-changed";
const AUTH_CHANNEL_NAME = "nexus.auth.channel";
const DEFAULT_REFRESH_GRACE_MS = 3 * 60 * 1000; // 3 minutes
const MIN_REFRESH_LEEWAY_MS = 15 * 1000;
const SESSION_REQUEST_DEBOUNCE_MS = 1000;
let unauthorizedLogoutTriggered = false;
let inMemorySession = null;
let sessionScope = "session";
let refreshPromise = null;
let authChannel = null;
let lastSessionRequestTime = 0;

const safeJsonStringify = (value) => {
  try {
    return JSON.stringify(value);
  } catch (error) {
    console.warn("Unable to serialize auth session", error);
    return null;
  }
};

const safeJsonParse = (value) => {
  if (!value) return null;
  try {
    return JSON.parse(value);
  } catch (error) {
    console.warn("Unable to parse stored auth session", error);
    return null;
  }
};

const persistSessionToStorage = (payload) => {
  if (typeof window === "undefined") return;
  if (!payload) {
    try {
      window.sessionStorage.removeItem(AUTH_SESSION_KEY);
    } catch (error) {
      console.warn("Unable to clear auth session from sessionStorage", error);
    }
    return;
  }

  try {
    window.sessionStorage.setItem(AUTH_SESSION_KEY, payload);
  } catch (error) {
    console.warn("Unable to persist auth session to sessionStorage", error);
  }
};

const dispatchSessionEvent = (session) => {
  if (typeof window === "undefined") return;
  try {
    window.dispatchEvent(
      new CustomEvent(AUTH_SESSION_EVENT, {
        detail: session ?? null,
      })
    );
  } catch (error) {
    console.warn("Unable to dispatch auth session event", error);
  }
};

const applySessionChange = (session, { scope = sessionScope, emitEvent = true } = {}) => {
  sessionScope = scope || "session";
  inMemorySession = session ?? null;

  if (session) {
    const serialized = safeJsonStringify(session);
    if (serialized) {
      persistSessionToStorage(serialized);
    }
  } else {
    persistSessionToStorage(null);
  }

  if (emitEvent) {
    dispatchSessionEvent(session ?? null);
  }
};

const broadcastSessionChange = (session, scope = sessionScope) => {
  const channel = ensureBroadcastChannel();
  if (!channel) return;
  const type = session ? "session:update" : "session:clear";
  channel.postMessage({
    type,
    payload: session ? { session, scope } : null,
  });
};

const respondWithCurrentSession = () => {
  if (!inMemorySession) return;
  const channel = ensureBroadcastChannel();
  if (!channel) return;
  try {
    channel.postMessage({
      type: "session:response",
      payload: {
        session: inMemorySession,
        scope: sessionScope,
      },
    });
  } catch (error) {
    console.warn("Unable to send session response", error);
  }
};

const ensureBroadcastChannel = () => {
  if (typeof window === "undefined") return null;
  if (!("BroadcastChannel" in window)) return null;
  if (authChannel) return authChannel;

  try {
    authChannel = new window.BroadcastChannel(AUTH_CHANNEL_NAME);
    authChannel.addEventListener("message", (event) => {
      if (!event?.data) return;
      const { type, payload } = event.data;
      switch (type) {
        case "session:update":
        case "session:response":
          if (payload?.session) {
            applySessionChange(payload.session, {
              scope: payload.scope ?? "session",
              emitEvent: true,
            });
          }
          break;
        case "session:clear":
          applySessionChange(null, { scope: "session", emitEvent: true });
          break;
        case "session:request":
          respondWithCurrentSession();
          break;
        default:
          break;
      }
    });
  } catch (error) {
    console.warn("Unable to establish auth broadcast channel", error);
    authChannel = null;
  }
  return authChannel;
};

if (typeof window !== "undefined") {
  ensureBroadcastChannel();
}

const decodeJwt = (token) => {
  if (!token) return null;
  if (typeof atob !== "function") return null;
  try {
    const [, payload] = token.split(".");
    if (!payload) return null;
    const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");
    const json = decodeURIComponent(
      atob(normalized)
        .split("")
        .map((char) => `%${char.charCodeAt(0).toString(16).padStart(2, "0")}`)
        .join("")
    );
    return JSON.parse(json);
  } catch (error) {
    console.warn("Unable to decode JWT", error);
    return null;
  }
};

export const storeSession = (session, { remember = true } = {}) => {
  if (typeof window === "undefined" || !session) return;

  const scope = remember ? "persistent" : "session";
  unauthorizedLogoutTriggered = false;
  applySessionChange(session, { scope, emitEvent: true });
  broadcastSessionChange(session, scope);
};

export const getStoredSession = () => {
  if (inMemorySession) return inMemorySession;
  if (typeof window === "undefined") return null;

  try {
    const rawSession = window.sessionStorage.getItem(AUTH_SESSION_KEY);
    const parsedSession = safeJsonParse(rawSession);
    if (parsedSession) {
      applySessionChange(parsedSession, { scope: "session", emitEvent: false });
      return parsedSession;
    }
  } catch (error) {
    console.warn("Unable to access sessionStorage auth session", error);
  }

  return null;
};

export const clearSession = () => {
  refreshPromise = null;
  applySessionChange(null, { scope: "session", emitEvent: true });
  broadcastSessionChange(null, "session");
};

export const extractSessionFromHash = (hash) => {
  if (!hash) return null;
  const fragment = hash.startsWith("#") ? hash.slice(1) : hash;
  if (!fragment) return null;

  const params = new URLSearchParams(fragment);
  const accessToken = params.get("access_token");
  if (!accessToken) return null;

  const refreshToken = params.get("refresh_token") || null;
  const tokenType = params.get("token_type") || "bearer";
  const expiresInRaw = params.get("expires_in");
  const expiresAtRaw = params.get("expires_at");

  const expiresIn = expiresInRaw ? Number(expiresInRaw) : null;
  const expiresAt = expiresAtRaw ? Number(expiresAtRaw) : null;

  const claim = decodeJwt(accessToken);
  const session = {
    access_token: accessToken,
    refresh_token: refreshToken,
    token_type: tokenType,
    expires_in: Number.isFinite(expiresIn) ? expiresIn : null,
    expires_at: Number.isFinite(expiresAt) ? expiresAt : null,
  };

  if (claim) {
    session.user = {
      id: claim.sub,
      aud: claim.aud,
      email: claim.email ?? claim.user_metadata?.email ?? null,
      user_metadata: claim.user_metadata ?? {},
      app_metadata: claim.app_metadata ?? {},
      role: claim.role ?? null,
    };
  }

  return {
    session,
    metadata: {
      type: params.get("type") || null,
    },
  };
};

const getExpiresAtMs = (session) => {
  if (!session) return null;
  if (typeof session.expires_at === "number" && Number.isFinite(session.expires_at)) {
    return session.expires_at * 1000;
  }
  if (typeof session.expires_in === "number" && Number.isFinite(session.expires_in)) {
    return Date.now() + session.expires_in * 1000;
  }
  const claim = decodeJwt(session.access_token);
  if (claim?.exp) {
    return claim.exp * 1000;
  }
  return null;
};

const shouldRefreshSession = (session, graceMs = DEFAULT_REFRESH_GRACE_MS) => {
  if (!session?.refresh_token) return false;
  const expiresAt = getExpiresAtMs(session);
  if (!expiresAt) return false;
  const timeUntilExpiry = expiresAt - Date.now();
  if (timeUntilExpiry <= MIN_REFRESH_LEEWAY_MS) {
    return true;
  }
  return timeUntilExpiry <= graceMs;
};

export const ensureActiveSession = async ({ graceMs = DEFAULT_REFRESH_GRACE_MS } = {}) => {
  const current = getStoredSession();
  if (!current) return null;
  if (!shouldRefreshSession(current, graceMs)) {
    return current;
  }

  try {
    return await refreshSession();
  } catch (error) {
    console.warn("Unable to refresh expiring session", error);
    return null;
  }
};

export const refreshSession = async () => {
  if (refreshPromise) {
    return refreshPromise;
  }

  const current = getStoredSession();
  if (!current?.refresh_token) {
    clearSession();
    return null;
  }

  refreshPromise = (async () => {
    try {
      const response = await fetch(REFRESH_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken: current.refresh_token }),
      });

      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        const error = new Error(
          payload?.error || payload?.message || `Refresh failed with status ${response.status}`
        );
        error.status = response.status;
        throw error;
      }

      if (!payload?.session) {
        throw new Error("Refresh response did not include a session.");
      }

      const nextSession = {
        ...payload.session,
        ...(payload.user ? { user: payload.user } : {}),
      };
      if (payload.onboardingStatus) {
        nextSession.onboardingStatus = payload.onboardingStatus;
      }

      storeSession(nextSession, { remember: sessionScope === "persistent" });
      return nextSession;
    } catch (error) {
      console.warn("Failed to refresh auth session", error);
      clearSession();
      throw error;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
};

export const pushAuthMessage = (message) => {
  if (typeof window === "undefined" || !message) return;
  try {
    window.sessionStorage.setItem(AUTH_MESSAGE_KEY, message);
  } catch (error) {
    console.warn("Unable to persist auth message", error);
  }
};

export const popAuthMessage = () => {
  if (typeof window === "undefined") return null;
  try {
    const message = window.sessionStorage.getItem(AUTH_MESSAGE_KEY);
    if (message) {
      window.sessionStorage.removeItem(AUTH_MESSAGE_KEY);
    }
    return message;
  } catch (error) {
    console.warn("Unable to read auth message", error);
    return null;
  }
};

export { AUTH_SESSION_KEY, AUTH_SESSION_SCOPE_KEY, AUTH_MESSAGE_KEY, AUTH_SESSION_EVENT };

export const requestSessionFromPeers = () => {
  if (typeof window === "undefined") return;
  const now = Date.now();
  if (now - lastSessionRequestTime < SESSION_REQUEST_DEBOUNCE_MS) {
    return;
  }
  lastSessionRequestTime = now;
  const channel = ensureBroadcastChannel();
  if (!channel) return;
  try {
    channel.postMessage({ type: "session:request" });
  } catch (error) {
    console.warn("Unable to broadcast session request", error);
  }
};

const determineLoginPath = () => {
  if (typeof window === "undefined") return "/login";
  return window.location.pathname.startsWith("/admin") ? "/admin/login" : "/login";
};

export const logoutAfterUnauthorized = (responseOrStatus, { message } = {}) => {
  const status =
    typeof responseOrStatus === "number"
      ? responseOrStatus
      : responseOrStatus?.status ?? null;

  if (status !== 401 || unauthorizedLogoutTriggered) {
    return;
  }

  unauthorizedLogoutTriggered = true;
  clearSession();

  const finalMessage =
    message || "Your session has expired. Please log in to continue.";
  pushAuthMessage(finalMessage);

  if (typeof window === "undefined") {
    return;
  }

  const targetPath = determineLoginPath();
  if (window.location.pathname === targetPath) {
    window.location.reload();
  } else {
    window.location.replace(targetPath);
  }
};

const normalizeAccessToken = (token) => {
  if (!token) return null;
  const raw = String(token).trim();
  if (!raw) return null;
  if (raw.toLowerCase().startsWith("bearer ")) {
    return raw.slice("bearer ".length).trim();
  }
  return raw;
};

const buildAuthHeaderValue = (token) => {
  const normalizedToken = normalizeAccessToken(token);
  if (!normalizedToken) return null;
  return `Bearer ${normalizedToken}`;
};

const withAuthorization = (init = {}, token) => {
  const headerValue = buildAuthHeaderValue(token);
  const headers = new Headers(init.headers || {});
  if (!headerValue) {
    return { ...init, headers };
  }
  headers.set("Authorization", headerValue);
  return { ...init, headers };
};

export const authorizedFetch = async (input, init = {}, { retryOnUnauthorized = true } = {}) => {
  let session = await ensureActiveSession();
  if (!session?.access_token) {
    throw new Error("Not authenticated");
  }

  let response = await fetch(input, withAuthorization(init, session.access_token));
  if (response.status !== 401 || !retryOnUnauthorized) {
    return response;
  }

  try {
    session = await refreshSession();
  } catch (error) {
    logoutAfterUnauthorized(401);
    return response;
  }

  if (!session?.access_token) {
    logoutAfterUnauthorized(401);
    return response;
  }

  response = await fetch(input, withAuthorization(init, session.access_token));
  if (response.status === 401) {
    logoutAfterUnauthorized(response);
  }
  return response;
};
