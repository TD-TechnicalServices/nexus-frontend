import { authorizedFetch } from "./authSession.js";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "https://nexus-backend.nexus-hub.workers.dev";

/**
 * Save a startup or investor to the user's saved list
 * @param {string} savedEntityId - ID of the entity to save
 * @param {'startup' | 'investor'} savedEntityType - Type of entity to save
 * @returns {Promise<Object>} Response from the server
 */
export async function saveEntity(savedEntityId, savedEntityType) {
  if (!savedEntityId || !savedEntityType) {
    throw new Error("savedEntityId and savedEntityType are required");
  }

  if (savedEntityType !== 'startup' && savedEntityType !== 'investor') {
    throw new Error("savedEntityType must be either 'startup' or 'investor'");
  }

  const response = await authorizedFetch(`${API_BASE_URL}/api/save`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      saved_entity_id: savedEntityId,
      saved_entity_type: savedEntityType,
    }),
  });

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;
    try {
      const errorBody = await response.json();
      if (errorBody?.message) {
        message = errorBody.message;
      }
    } catch {
      // ignore JSON parse errors
    }
    throw new Error(message);
  }

  return response.json();
}

/**
 * Remove a saved startup or investor from the user's saved list
 * @param {string} savedEntityId - ID of the entity to remove
 * @param {'startup' | 'investor'} savedEntityType - Type of entity to remove
 * @returns {Promise<Object>} Response from the server
 */
export async function unsaveEntity(savedEntityId, savedEntityType) {
  if (!savedEntityId || !savedEntityType) {
    throw new Error("savedEntityId and savedEntityType are required");
  }

  if (savedEntityType !== 'startup' && savedEntityType !== 'investor') {
    throw new Error("savedEntityType must be either 'startup' or 'investor'");
  }

  const response = await authorizedFetch(`${API_BASE_URL}/api/save`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      saved_entity_id: savedEntityId,
      saved_entity_type: savedEntityType,
    }),
  });

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;
    try {
      const errorBody = await response.json();
      if (errorBody?.message) {
        message = errorBody.message;
      }
    } catch {
      // ignore JSON parse errors
    }
    throw new Error(message);
  }

  return response.json();
}

/**
 * Fetch the user's saved startups and investors
 * @returns {Promise<Object>} Response containing saved entities
 */
export async function fetchSavedEntities() {
  const response = await authorizedFetch(`${API_BASE_URL}/api/saved`, {
    method: "GET",
  });

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;
    try {
      const errorBody = await response.json();
      if (errorBody?.message) {
        message = errorBody.message;
      }
    } catch {
      // ignore JSON parse errors
    }
    throw new Error(message);
  }

  return response.json();
}
