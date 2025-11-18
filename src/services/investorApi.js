import {
  SECTOR_LABELS,
  COLLAB_GOAL_LABELS,
  EMPLOYEE_BANDS,
} from "./onboardingMappings.js";
import {
  buildTechnologyFocusPayload,
  buildTechnologyTaxonomyPayload,
  stringifyIfPresent,
} from "./technologyTransform.js";
import { authorizedFetch } from "./authSession.js";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "https://nexus-backend.nexus-hub.workers.dev";

function appendArray(formData, key, values) {
  values
    .filter((value) => value !== undefined && value !== null && value !== "")
    .forEach((value) => {
      formData.append(key, value);
    });
}

function mapSectorIds(ids) {
  return ids.map((id) => SECTOR_LABELS[id] ?? id);
}

function mapCollaborationGoals(keys) {
  return keys.map((key) => COLLAB_GOAL_LABELS[key] ?? key);
}

export async function submitInvestorOnboarding(payload) {
  const { basicInformation, technology, investment, team, collaborationGoals, verification } = payload;

  const formData = new FormData();

  formData.append("representative_first_name", basicInformation.firstName || "");
  formData.append("representative_last_name", basicInformation.lastName || "");
  formData.append("representative_email", basicInformation.email || "");

  if (basicInformation.logoFile) {
    formData.append("logo", basicInformation.logoFile);
  }

  formData.append("investor_type", basicInformation.investorType || "");
  formData.append("investor_name", basicInformation.investorName || "");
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

  appendArray(formData, "interested_stages", investment.stages);
  appendArray(formData, "investment_style", investment.styles);
  appendArray(formData, "interested_revenue_status", investment.revenueStatuses);
  formData.append("currently_investing", investment.currentlyInvesting ? "true" : "false");
  formData.append("funding_amount", investment.fundingAmount || "");
  formData.append("startups_funded_till_date", investment.startupsFunded || "");

  const preferredFoundersSelections = Array.isArray(team.preferredFounders)
    ? team.preferredFounders
    : [team.preferredFounders ?? ""].filter((value) => value !== null && value !== undefined && value !== "");
  appendArray(
    formData,
    "preferred_num_founders",
    preferredFoundersSelections.map((value) => String(value))
  );
  const preferredEmployeesSelections = Array.isArray(team.preferredEmployees)
    ? team.preferredEmployees
    : [team.preferredEmployees ?? ""].filter(
        (value) => value !== null && value !== undefined && value !== ""
      );
  const preferredEmployeesValues = preferredEmployeesSelections
    .map((value) => {
      if (typeof value === "number") {
        return EMPLOYEE_BANDS[value] ?? String(value);
      }
      const numeric = Number(value);
      if (Number.isFinite(numeric) && EMPLOYEE_BANDS[numeric]) {
        return EMPLOYEE_BANDS[numeric];
      }
      return String(value);
    })
    .filter((label) => label && label.trim() !== "");
  appendArray(formData, "preferred_num_employees", preferredEmployeesValues);

  appendArray(formData, "collaboration_goals", mapCollaborationGoals(collaborationGoals));

  if (verification.onePagerFile) {
    formData.append("one_pager", verification.onePagerFile);
  }

  formData.append("linkedin_verification_url", "");

  const response = await authorizedFetch(`${API_BASE_URL}/api/investor`, {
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

export async function fetchInvestorProfile() {
  const response = await authorizedFetch(`${API_BASE_URL}/api/investor`, {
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

export async function updateInvestorOverviewFields(payload) {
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

  const response = await authorizedFetch(`${API_BASE_URL}/api/investor`, {
    ...requestInit,
  });

  if (response.status === 404) {
    throw new Error("Investor data not found.");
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



