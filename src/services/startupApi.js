import {
  SECTOR_LABELS,
  EMPLOYEE_BANDS,
  COLLAB_GOAL_LABELS,
} from "./onboardingMappings.js";
import {
  buildTechnologyFocusPayload,
  buildTechnologyTaxonomyPayload,
  stringifyIfPresent,
} from "./technologyTransform.js";
import { authorizedFetch } from "./authSession.js";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "https://nexus-backend.nexus-hub.workers.dev";

function appendArray(formData, key, values) {
  values.filter(Boolean).forEach((value) => {
    formData.append(key, value);
  });
}

function mapSectorIds(ids) {
  return ids.map((id) => SECTOR_LABELS[id] ?? id);
}

function mapCollaborationGoals(keys) {
  return keys.map((key) => COLLAB_GOAL_LABELS[key] ?? key);
}

function resolveEmployeeBand(index) {
  if (typeof index !== "number") return "";
  return EMPLOYEE_BANDS[index] ?? "";
}

export async function submitStartupOnboarding(payload) {
  const { basicInformation, technology, funding, team, collaborationGoals, verification } = payload;

  const formData = new FormData();

  formData.append("representative_first_name", basicInformation.firstName || "");
  formData.append("representative_last_name", basicInformation.lastName || "");
  formData.append("representative_email", basicInformation.email || "");

  if (basicInformation.logoFile) {
    formData.append("logo", basicInformation.logoFile);
  }

  formData.append("startup_name", basicInformation.startupName || "");
  formData.append("one_line_intro", basicInformation.intro || "");
  formData.append("profile_overview", basicInformation.profileOverview || "");
  formData.append("year_founded", basicInformation.yearFounded || "");
  formData.append("website_url", basicInformation.website || "");
  formData.append("headquarter_region", basicInformation.region || "");
  formData.append("headquarter_country", basicInformation.country || "");
  formData.append("headquarter_city", basicInformation.city || "");

  appendArray(formData, "technology_sectors", mapSectorIds(technology.sectors));

  const focusPayload = buildTechnologyFocusPayload(technology);
  const focusJson = stringifyIfPresent(focusPayload);
  if (focusJson) {
    formData.append("technology_focus_json", focusJson);
  }

  const taxonomyPayload = buildTechnologyTaxonomyPayload(technology);
  const taxonomyJson = stringifyIfPresent(taxonomyPayload);
  if (taxonomyJson) {
    formData.append("technology_taxonomy_json", taxonomyJson);
  }

  const stageSelections = Array.isArray(funding.currentStages)
    ? funding.currentStages
    : [funding.currentStages ?? funding.stage].filter(Boolean);
  appendArray(formData, "current_stage", stageSelections);
  appendArray(formData, "investment_style", funding.investmentStyles);
  formData.append("revenue_status", funding.revenueStatus || "");
  formData.append("currently_raising", funding.raising ? "true" : "false");
  formData.append("currently_seeking", funding.seekingRanges?.join(", ") ?? "");
  formData.append("funding_raised_till_date", funding.raisedRange || "");

  const investors = Array.isArray(funding.investorHistory)
    ? funding.investorHistory.filter((investor) => {
      const name = investor?.name?.trim();
      const type = investor?.type?.trim();
      return Boolean(name || type);
    })
    : [];

  const investorsPayload = investors.map((investor) => {
    const name = investor.name?.trim() || "";
    const investorType = investor.type?.trim() || "";
    return {
      name,
      investor_type: investorType,
      type: investorType,
    };
  });

  const investorHistoryJson = stringifyIfPresent(investorsPayload) ?? "[]";
  formData.append("investor_history", investorHistoryJson);

  const founders = Array.isArray(team.founders)
    ? team.founders.filter((founder) => {
        const name = founder?.name?.trim();
        const role = founder?.role?.trim();
        return Boolean(name || role);
      })
    : [];

  formData.append("number_of_founders", founders.length ? String(founders.length) : "");

  const foundersPayload = founders.map((founder) => ({
    name: founder.name?.trim() || "",
    role: founder.role?.trim() || "",
  }));

  const foundersJson = stringifyIfPresent(foundersPayload) ?? "[]";
  formData.append("founders_json", foundersJson);
  formData.append("key_advisors", team.keyAdvisors || "");
  formData.append("number_of_employees", resolveEmployeeBand(team.employeesBand) || "");

  appendArray(formData, "collaboration_goals", mapCollaborationGoals(collaborationGoals));

  if (verification.deckFile) {
    formData.append("pitch_deck", verification.deckFile);
  }

  formData.append("linkedin_verification_url", "");

  const response = await authorizedFetch(`${API_BASE_URL}/api/startup`, {
    method: "POST",
    body: formData,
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

  return response.json().catch(() => ({}));
}

export async function fetchStartupProfile() {
  const response = await authorizedFetch(`${API_BASE_URL}/api/startup`, {
    method: "GET",
  });

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;
    try {
      const errorBody = await response.json();
      if (errorBody?.message) {
        message = errorBody.message;
      }
    } catch {
      // ignore
    }
    throw new Error(message);
  }

  const text = await response.text();
  if (!text) return null;

  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

const parseJsonResponse = async (response) => {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
};

export async function updateStartupOverviewFields(payload) {
  const isFormData = payload instanceof FormData;
  const requestInit = {
    method: "POST",
    body: isFormData ? payload : JSON.stringify(payload),
  };

  if (!isFormData) {
    requestInit.headers = {
      "Content-Type": "application/json",
    };
  }

  const response = await authorizedFetch(`${API_BASE_URL}/api/startup`, {
    ...requestInit,
  });

  if (response.status === 404) {
    throw new Error("Startup data not found.");
  }

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;
    try {
      const errorBody = await response.json();
      if (errorBody?.error) message = errorBody.error;
      if (errorBody?.details) message = errorBody.details;
    } catch {
      // ignore
    }
    throw new Error(message);
  }

  return parseJsonResponse(response);
}

export async function updateStartupFounders(formData) {
  const body =
    formData instanceof FormData
      ? formData
      : (() => {
          const payload = new FormData();
          if (Array.isArray(formData)) {
            payload.append("founders_json", JSON.stringify(formData));
          }
          return payload;
        })();

  const response = await authorizedFetch(`${API_BASE_URL}/api/startup/founders`, {
    method: "PATCH",
    body,
  });

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;
    try {
      const errorBody = await response.json();
      if (errorBody?.error) message = errorBody.error;
      if (errorBody?.details) message = errorBody.details;
    } catch {
      // ignore
    }
    throw new Error(message);
  }

  return parseJsonResponse(response);
}
