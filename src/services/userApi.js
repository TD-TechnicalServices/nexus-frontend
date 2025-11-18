import { authorizedFetch, logoutAfterUnauthorized } from "./authSession.js";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "https://nexus-backend.nexus-hub.workers.dev";

const handleResponse = async (response) => {
  logoutAfterUnauthorized(response);
  if (!response.ok) {
    let message = 'Request failed with status ' + response.status;
    try {
      const body = await response.json();
      if (body?.error) message = body.error;
      if (body?.details) message = body.details;
      if (body?.message && response.status >= 500) message = body.message;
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

export async function updateUserMetadata(metadata = {}) {
  const response = await authorizedFetch(API_BASE_URL + "/api/user/metadata", {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(metadata),
  });
  return handleResponse(response);
}
