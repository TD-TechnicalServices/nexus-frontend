import { authorizedFetch, getStoredSession } from "./authSession.js";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "https://nexus-backend.nexus-hub.workers.dev";

/**
 * Fetch matches for a startup user
 * @returns {Promise<Object>} The matches response containing match data
 */
export async function fetchStartupMatches() {
  const response = await authorizedFetch(`${API_BASE_URL}/api/startup/matches`, {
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

/**
 * Fetch matches for an investor user
 * @returns {Promise<Object>} The matches response containing match data
 */
export async function fetchInvestorMatches() {
  const response = await authorizedFetch(`${API_BASE_URL}/api/investor/matches`, {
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

/**
 * Determine user type and fetch appropriate matches
 * @returns {Promise<Object>} The matches response
 */
export async function fetchMatches() {
  const session = getStoredSession();
  const userType = session?.user?.user_metadata?.user_type; // assuming user type is stored in metadata

  if (!session) {
    throw new Error("Not authenticated");
  }

  if (userType === "startup") {
    return await fetchStartupMatches();
  } else if (userType === "investor") {
    return await fetchInvestorMatches();
  } else {
    // If we can't determine the user type from metadata, we may need to fetch user profile first
    // For now, we'll need to determine user type by checking if startup or investor profile exists
    try {
      // Try to fetch startup profile
      const startupResponse = await authorizedFetch(`${API_BASE_URL}/api/startup`, {
        method: "GET",
      });

      if (startupResponse.ok) {
        return await fetchStartupMatches();
      } else {
        // If startup profile doesn't exist, try investor
        const investorResponse = await authorizedFetch(`${API_BASE_URL}/api/investor`, {
          method: "GET",
        });

        if (investorResponse.ok) {
          return await fetchInvestorMatches();
        } else {
          throw new Error("Unable to determine user type for matches");
        }
      }
    } catch (error) {
      throw new Error(`Failed to determine user type: ${error.message}`);
    }
  }
}
