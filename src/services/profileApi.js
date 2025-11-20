import { authorizedFetch, logoutAfterUnauthorized } from "./authSession.js";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "https://nexus-backend.nexus-hub.workers.dev";

const createEmptyProfile = () => ({
  overview: {
    summary: "",
    coreFocusAreas: [],
    stage: "",
    geography: "",
    fundingAsk: "",
    technologyUseCases: [],
    commercializationPathway: "",
    valueToQuantum: "",
  },
  technology: {
    overview: "",
    coreCapabilities: [],
    readiness: "",
    differentiation: "",
    commercialApplications: [],
  },
  funding: {
    raisedCapital: "",
    currentRound: "",
    useOfProceeds: [],
    structurePreference: "",
    futureOutlook: "",
  },
  mandate: {
    valuationOwnership: "",
    investmentReadiness: "",
    currentFundingActivity: "",
    marketPosition: "",
    financialOverview: "",
    capitalization: "",
    performanceMilestones: "",
    exitStrategy: "",
  },
  team_members: [],
});

const mergeProfile = (incoming) => {
  const base = createEmptyProfile();
  if (!incoming) return base;
  return {
    ...base,
    ...incoming,
    overview: { ...base.overview, ...(incoming.overview ?? {}) },
    technology: { ...base.technology, ...(incoming.technology ?? {}) },
    funding: { ...base.funding, ...(incoming.funding ?? {}) },
    mandate: { ...base.mandate, ...(incoming.mandate ?? {}) },
    team_members: Array.isArray(incoming.team_members) ? incoming.team_members : [],
  };
};

const handleResponse = async (response) => {
  logoutAfterUnauthorized(response);
  if (response.status === 404) {
    return mergeProfile(null);
  }

  if (!response.ok) {
    let message = 'Request failed with status ' + response.status;
    try {
      const body = await response.json();
      if (body?.error) message = body.error;
      if (body?.details) message = body.details;
    } catch {
      // ignore
    }
    throw new Error(message);
  }

  try {
    const data = await response.json();
    return mergeProfile(data);
  } catch {
    return mergeProfile(null);
  }
};

export async function fetchProfile() {
  const response = await authorizedFetch(API_BASE_URL + "/api/profile", {
    method: "GET",
  });
  return handleResponse(response);
}

export async function saveProfile(profile, teamImages = []) {
  const formData = new FormData();
  formData.append("profile_json", JSON.stringify(profile));

  (teamImages || []).forEach((file) => {
    if (file) {
      formData.append("team_images", file);
    }
  });

  const response = await authorizedFetch(API_BASE_URL + "/api/profile", {
    method: "POST",
    body: formData,
  });
  logoutAfterUnauthorized(response);

  if (!response.ok) {
    let message = 'Request failed with status ' + response.status;
    try {
      const body = await response.json();
      if (body?.error) message = body.error;
      if (body?.details) message = body.details;
    } catch {
      // ignore
    }
    throw new Error(message);
  }

  return fetchProfile();
}

export { createEmptyProfile };

export async function uploadAvatarImage(file) {
  const formData = new FormData();
  formData.append("avatar", file);

  const response = await authorizedFetch(`${API_BASE_URL}/api/profile/avatar`, {
    method: "POST",
    body: formData,
  });
  logoutAfterUnauthorized(response);

  if (!response.ok) {
    let message = `Avatar upload failed with status ${response.status}`;
    try {
      const body = await response.json();
      if (body?.error) message = body.error;
      if (body?.details) message = body.details;
    } catch {
      // ignore
    }
    throw new Error(message);
  }

  return response.json().catch(() => ({}));
}
