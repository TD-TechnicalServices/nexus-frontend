import { authorizedFetch, getStoredSession } from "./authSession.js";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "https://nexus-backend.nexus-hub.workers.dev";

const buildQueryString = (params = {}) => {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") return;
    searchParams.set(key, String(value));
  });

  const query = searchParams.toString();
  return query ? `?${query}` : "";
};

export async function fetchAdminUsers(
  { page = 1, limit = 10, search = "", role = "", user_type = "", status } = {},
  { signal } = {}
) {
  const queryString = buildQueryString({ page, limit, search, role, user_type, status });
  const response = await authorizedFetch(`${API_BASE_URL}/api/users${queryString}`, {
    method: "GET",
    signal,
  });

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;
    try {
      const body = await response.json();
      if (body?.error) message = body.error;
      if (body?.details) message = body.details;
    } catch {
      // ignore parse errors
    }
    throw new Error(message);
  }

  return response.json();
}

export async function inviteAdminUser(emailToInvite) {
  const response = await authorizedFetch(`${API_BASE_URL}/api/superadmin/invite-admin`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ emailToInvite }),
  });

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;
    try {
      const body = await response.json();
      if (body?.error) message = body.error;
      if (body?.details) message = body.details;
    } catch {
      // ignore parse errors
    }
    throw new Error(message);
  }

  return response.json();
}

export async function fetchPendingStartups({ signal } = {}) {
  const response = await authorizedFetch(`${API_BASE_URL}/api/users/pending/startups`, {
    method: "GET",
    signal,
  });

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;
    try {
      const body = await response.json();
      if (body?.error) message = body.error;
      if (body?.details) message = body.details;
    } catch {
      // ignore parse errors
    }
    throw new Error(message);
  }

  return response.json();
}

export async function fetchPendingInvestors({ signal } = {}) {
  const response = await authorizedFetch(`${API_BASE_URL}/api/users/pending/investors`, {
    method: "GET",
    signal,
  });

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;
    try {
      const body = await response.json();
      if (body?.error) message = body.error;
      if (body?.details) message = body.details;
    } catch {
      // ignore parse errors
    }
    throw new Error(message);
  }

  return response.json();
}

export async function updateUserStatus(userId, status) {
  const response = await authorizedFetch(`${API_BASE_URL}/api/users/${encodeURIComponent(userId)}/status`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ status }),
  });

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;
    try {
      const body = await response.json();
      if (body?.error) message = body.error;
      if (body?.details) message = body.details;
    } catch {
      // ignore parse errors
    }
    throw new Error(message);
  }

  return response.json();
}

const coerceUserName = (value) => {
  if (!value && value !== 0) return "";
  const resolved = typeof value === "string" ? value : String(value);
  return resolved.trim();
};

const handleProfileFetch = async (path, { signal } = {}) => {
  const session = getStoredSession();
  let response;

  if (session?.access_token) {
    try {
      response = await authorizedFetch(`${API_BASE_URL}${path}`, {
        method: "GET",
        signal,
      });
    } catch (error) {
      const isAuthError = error instanceof Error && error.message === "Not authenticated";
      if (!isAuthError) {
        throw error;
      }
    }
  }

  if (!response) {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method: "GET",
      signal,
    });
  }

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;
    try {
      const body = await response.json();
      if (body?.error) message = body.error;
      if (body?.details) message = body.details;
    } catch {
      // ignore parse errors
    }
    throw new Error(message);
  }

  try {
    return await response.json();
  } catch {
    return null;
  }
};

export async function fetchStartupByUsername(userName, options = {}) {
  const safeUserName = coerceUserName(userName);
  if (!safeUserName) {
    throw new Error("A username is required to load the startup profile.");
  }
  return handleProfileFetch(`/api/user/startup/${encodeURIComponent(safeUserName)}`, options);
}

export async function fetchInvestorByUsername(userName, options = {}) {
  const safeUserName = coerceUserName(userName);
  if (!safeUserName) {
    throw new Error("A username is required to load the investor profile.");
  }
  return handleProfileFetch(`/api/user/investor/${encodeURIComponent(safeUserName)}`, options);
}
