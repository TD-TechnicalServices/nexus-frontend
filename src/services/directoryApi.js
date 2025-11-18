import { logoutAfterUnauthorized } from "./authSession.js";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? "https://nexus-backend.nexus-hub.workers.dev";

const buildQuery = (params = {}) => {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null) return;
    search.set(key, String(value));
  });
  const query = search.toString();
  return query ? `?${query}` : "";
};

const handleDirectoryResponse = async (response) => {
  if (!response.ok) {
    let message = `Directory request failed with status ${response.status}`;
    try {
      const body = await response.json();
      if (body?.error) message = body.error;
      if (body?.details) message = body.details;
      if (body?.message) message = body.message;
    } catch {
      // ignore parse errors
    }
    throw new Error(message);
  }

  try {
    return await response.json();
  } catch {
    return {};
  }
};

export async function fetchDirectoryStartups({ limit = 24, offset = 0 } = {}) {
  const query = buildQuery({ limit, offset });
  const response = await fetch(`${API_BASE_URL}/api/directory/startups${query}`, {
    method: "GET",
  });
  logoutAfterUnauthorized(response);
  const data = await handleDirectoryResponse(response);
  return {
    startups: Array.isArray(data?.startups) ? data.startups : [],
    count: typeof data?.count === "number" ? data.count : 0,
  };
}

export async function fetchDirectoryInvestors({ limit = 24, offset = 0 } = {}) {
  const query = buildQuery({ limit, offset });
  const response = await fetch(`${API_BASE_URL}/api/directory/investors${query}`, {
    method: "GET",
  });
  logoutAfterUnauthorized(response);
  const data = await handleDirectoryResponse(response);
  return {
    investors: Array.isArray(data?.investors) ? data.investors : [],
    count: typeof data?.count === "number" ? data.count : 0,
  };
}
