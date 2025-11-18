import { useEffect } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { useFormData } from "../context/FormDataContext.jsx";
import { useInvestorFormData } from "../context/InvestorFormContext.jsx";
import { fetchStartupProfile } from "../services/startupApi.js";
import { fetchInvestorProfile } from "../services/investorApi.js";
import {
  EMPLOYEE_BANDS,
  SECTOR_LABELS,
  COLLAB_GOAL_LABELS,
} from "../services/onboardingMappings.js";
import {
  TECHNOLOGY_FOCUS_LOOKUP,
  TECHNOLOGY_GROUP_LOOKUP,
  TECHNOLOGY_ITEM_LOOKUP,
} from "../assets/data/technologyOptions.js";

const ALLOWED_TRUE_VALUES = new Set(["true", "1", "yes", "y"]);

const SECTOR_LABEL_TO_ID = buildInverseLookup(SECTOR_LABELS);
const COLLAB_LABEL_TO_KEY = buildInverseLookup(COLLAB_GOAL_LABELS);

const startupPrefillCache = new Map();
const investorPrefillCache = new Map();
const startupPrefillApplied = new Map();
const investorPrefillApplied = new Map();

function buildInverseLookup(map) {
  const result = {};
  Object.entries(map).forEach(([key, label]) => {
    const normalized = normalizeLabel(label);
    if (normalized) {
      result[normalized] = key;
    }
  });
  return result;
}

function normalizeLabel(value) {
  const trimmed = safeString(value);
  if (!trimmed) return "";
  return stripCode(trimmed).toLowerCase();
}

function safeString(value) {
  if (value === null || value === undefined) return "";
  if (typeof value === "string") return value.trim();
  return String(value ?? "").trim();
}

function toBoolean(value, fallback = false) {
  if (typeof value === "boolean") return value;
  if (typeof value === "number") return value !== 0;
  const normalized = safeString(value).toLowerCase();
  if (!normalized) return fallback;
  if (ALLOWED_TRUE_VALUES.has(normalized)) return true;
  if (normalized === "false" || normalized === "0" || normalized === "no" || normalized === "n") {
    return false;
  }
  return fallback;
}

function parseJson(value, fallback = null) {
  if (!value && value !== 0) return fallback;
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return fallback;
    try {
      return JSON.parse(trimmed);
    } catch {
      return fallback;
    }
  }
  if (Array.isArray(value) || typeof value === "object") {
    return value;
  }
  return fallback;
}

function normalizeStringArray(value) {
  if (!value && value !== 0) return [];
  if (Array.isArray(value)) {
    return value
      .map((entry) => safeString(entry))
      .filter(Boolean);
  }
  if (typeof value === "string") {
    if (!value.trim()) return [];
    const parsed = parseJson(value, null);
    if (Array.isArray(parsed)) {
      return parsed.map((entry) => safeString(entry)).filter(Boolean);
    }
    return value
      .split(",")
      .map((entry) => safeString(entry))
      .filter(Boolean);
  }
  return [safeString(value)].filter(Boolean);
}

function stripCode(label) {
  return label.replace(/\s*\([^)]*\)\s*$/, "");
}

const focusDetailOptionsCache = new Map();

function detailOptionsForItem(itemId) {
  if (!itemId) return [];
  if (focusDetailOptionsCache.has(itemId)) {
    return focusDetailOptionsCache.get(itemId);
  }
  const itemMeta = TECHNOLOGY_ITEM_LOOKUP[itemId];
  if (!itemMeta) return [];

  const options = [];

  if (Array.isArray(itemMeta.children) && itemMeta.children.length > 0) {
    itemMeta.children.forEach((child) => {
      const label = stripCode(child?.label ?? child?.id ?? "");
      const id = child?.id ?? slugFor(itemId, label);
      if (label && id) {
        options.push({ id, label });
      }
    });
  } else if (Array.isArray(itemMeta.details) && itemMeta.details.length > 0) {
    itemMeta.details.forEach((detail) => {
      const label = stripCode(detail?.label ?? detail?.id ?? detail ?? "");
      const idValue = detail?.id ?? slugFor(itemId, label);
      if (label && idValue) {
        options.push({ id: idValue, label });
      }
    });
  }

  focusDetailOptionsCache.set(itemId, options);
  return options;
}

function slugFor(base, label) {
  return `${base}::${safeString(label)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")}`;
}

function resolveCategoryId(entry) {
  if (!entry) return null;
  const candidates = [
    entry.id,
    entry.code,
    entry.categoryId,
  ];
  for (const id of candidates) {
    if (id && TECHNOLOGY_FOCUS_LOOKUP[id]) {
      return id;
    }
  }

  const labels = [
    entry.label,
    entry.title,
    entry.categoryLabel,
    entry.categoryTitle,
  ]
    .map(normalizeLabel)
    .filter(Boolean);

  if (!labels.length) return null;

  for (const category of Object.values(TECHNOLOGY_FOCUS_LOOKUP)) {
    const categoryLabel = normalizeLabel(category.title);
    if (labels.includes(categoryLabel)) {
      return category.id;
    }
  }

  return null;
}

function resolveGroupId(categoryId, entry) {
  if (!categoryId || !entry) return null;
  const directCandidates = [entry.id, entry.code];
  for (const id of directCandidates) {
    if (id && TECHNOLOGY_GROUP_LOOKUP[`${categoryId}:${id}`]) {
      return id;
    }
  }

  const normalized = normalizeLabel(entry.label);
  if (!normalized) return null;

  const categoryMeta = TECHNOLOGY_FOCUS_LOOKUP[categoryId];
  if (!categoryMeta) return null;

  const match = categoryMeta.groups.find(
    (group) => normalizeLabel(group.label) === normalized
  );

  return match?.id ?? null;
}

function resolveItemId(categoryId, groupId, entry) {
  if (!categoryId || !groupId || !entry) return null;
  const directCandidates = [entry.id, entry.code];
  for (const id of directCandidates) {
    if (id && TECHNOLOGY_ITEM_LOOKUP[id]) {
      return id;
    }
  }

  const normalized = normalizeLabel(entry.label);
  if (!normalized) return null;

  const categoryMeta = TECHNOLOGY_FOCUS_LOOKUP[categoryId];
  if (!categoryMeta) return null;

  const groupMeta = categoryMeta.groups.find(
    (group) => group.id === groupId
  );
  if (!groupMeta) return null;

  const match = (groupMeta.items || []).find(
    (item) => normalizeLabel(item.label) === normalized
  );

  return match?.id ?? null;
}

function resolveDetailId(itemId, entry) {
  if (!itemId || !entry) return null;
  if (typeof entry === "object" && entry.id) {
    return entry.id;
  }
  const normalized = normalizeLabel(
    typeof entry === "object" ? entry.label ?? entry.title ?? entry.name : entry
  );
  if (!normalized) return null;

  const options = detailOptionsForItem(itemId);
  const match = options.find(
    (option) => normalizeLabel(option.label) === normalized || option.id === entry
  );
  return match?.id ?? null;
}

function normalizeSectorIds(value) {
  return normalizeStringArray(value).map((entry) => {
    if (SECTOR_LABELS[entry]) return entry;
    const normalized = normalizeLabel(entry);
    return SECTOR_LABEL_TO_ID[normalized] ?? entry;
  });
}

function normalizeCollaborationGoals(value) {
  return normalizeStringArray(value).map((entry) => {
    if (COLLAB_GOAL_LABELS[entry]) return entry;
    const normalized = normalizeLabel(entry);
    return COLLAB_LABEL_TO_KEY[normalized] ?? entry;
  });
}

function parseFounders(value) {
  const parsed = parseJson(value, []);
  if (!Array.isArray(parsed)) return [];
  return parsed
    .map((founder) => ({
      name: safeString(founder?.name),
      role: safeString(founder?.role),
    }))
    .filter((entry) => entry.name || entry.role);
}

function parseInvestorHistory(value) {
  const parsed = parseJson(value, []);
  if (!Array.isArray(parsed)) return [];
  return parsed
    .map((investor) => ({
      name: safeString(investor?.name),
      type:
        safeString(investor?.type) ||
        safeString(investor?.investor_type) ||
        safeString(investor?.category),
    }))
    .filter((entry) => entry.name || entry.type);
}

function resolveEmployeesBandIndex(value) {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value === "number" && Number.isFinite(value)) {
    if (value >= 0 && value < EMPLOYEE_BANDS.length) {
      return value;
    }
  }
  const normalized = normalizeLabel(value);
  if (!normalized) return null;
  const index = EMPLOYEE_BANDS.findIndex(
    (label) => normalizeLabel(label) === normalized
  );
  return index >= 0 ? index : null;
}

function parseTechnologySelections(profile) {
  const focusResult = {
    focus: [],
    focusGroups: {},
    focusItems: {},
    focusDetails: {},
  };

  const rawTaxonomy =
    profile?.technology_taxonomy_json ??
    profile?.technology_taxonomy ??
    null;
  const taxonomy = parseJson(rawTaxonomy, []);

  const rawFocus =
    profile?.technology_focus_json ??
    profile?.technology_focus ??
    null;
  const focus = parseJson(rawFocus, []);

  const applyCategory = (categoryEntry) => {
    const categoryId = resolveCategoryId(categoryEntry);
    if (!categoryId) return;
    if (!focusResult.focus.includes(categoryId)) {
      focusResult.focus.push(categoryId);
    }

    const groups = Array.isArray(categoryEntry?.groups)
      ? categoryEntry.groups
      : [];

    if (!focusResult.focusGroups[categoryId]) {
      focusResult.focusGroups[categoryId] = [];
    }
    if (!focusResult.focusItems[categoryId]) {
      focusResult.focusItems[categoryId] = {};
    }
    if (!focusResult.focusDetails[categoryId]) {
      focusResult.focusDetails[categoryId] = {};
    }

    groups.forEach((groupEntry) => {
      const groupId = resolveGroupId(categoryId, groupEntry);
      if (!groupId) return;
      const groupList = focusResult.focusGroups[categoryId];
      if (!groupList.includes(groupId)) {
        groupList.push(groupId);
      }

      if (!focusResult.focusItems[categoryId][groupId]) {
        focusResult.focusItems[categoryId][groupId] = [];
      }
      if (!focusResult.focusDetails[categoryId][groupId]) {
        focusResult.focusDetails[categoryId][groupId] = {};
      }

      const items = Array.isArray(groupEntry?.items)
        ? groupEntry.items
        : [];

      items.forEach((itemEntry) => {
        const itemId = resolveItemId(categoryId, groupId, itemEntry);
        if (!itemId) return;
        const itemList = focusResult.focusItems[categoryId][groupId];
        if (!itemList.includes(itemId)) {
          itemList.push(itemId);
        }

        const details = Array.isArray(itemEntry?.details)
          ? itemEntry.details
          : [];
        if (!details.length) return;

        const resolvedDetails = details
          .map((detail) => resolveDetailId(itemId, detail))
          .filter(Boolean);

        if (resolvedDetails.length) {
          focusResult.focusDetails[categoryId][groupId][itemId] =
            resolvedDetails;
        }
      });
    });
  };

  if (Array.isArray(taxonomy) && taxonomy.length > 0) {
    taxonomy.forEach(applyCategory);
  }

  if (
    focusResult.focus.length === 0 &&
    Array.isArray(focus) &&
    focus.length > 0
  ) {
    focus.forEach((categoryEntry) => {
      const categoryId = resolveCategoryId(categoryEntry);
      if (categoryId && !focusResult.focus.includes(categoryId)) {
        focusResult.focus.push(categoryId);
      }
    });
  }

  return focusResult;
}

function mapStartupProfileToFormState(profile) {
  const technologySelections = parseTechnologySelections(profile);
  const founders = parseFounders(profile?.founders ?? profile?.founders_json);
  const investorHistory = parseInvestorHistory(
    profile?.investor_history ?? profile?.investor_history
  );
  const employeesBand = resolveEmployeesBandIndex(
    profile?.number_of_employees
  );

  return {
    basicInformation: {
      firstName: safeString(profile?.representative_first_name),
      lastName: safeString(profile?.representative_last_name),
      email: safeString(profile?.representative_email),
      startupName: safeString(profile?.startup_name),
      intro: safeString(profile?.one_line_intro),
      profileOverview: safeString(profile?.profile_overview),
      logoUrl: safeString(profile?.logo_url),
      logoFile: null,
      yearFounded: safeString(profile?.year_founded),
      website: safeString(profile?.website_url),
      region: safeString(profile?.headquarter_region),
      country: safeString(profile?.headquarter_country),
      city: safeString(profile?.headquarter_city),
    },
    technology: {
      sectors: normalizeSectorIds(profile?.technology_sectors),
      focus: technologySelections.focus,
      focusGroups: technologySelections.focusGroups,
      focusItems: technologySelections.focusItems,
      focusDetails: technologySelections.focusDetails,
      modalities: normalizeStringArray(profile?.technology_modalities),
      tags: normalizeStringArray(profile?.technology_tags),
      trl: normalizeStringArray(profile?.technology_trl),
    },
    funding: {
      currentStages: normalizeStringArray(profile?.current_stage),
      investmentStyles: normalizeStringArray(profile?.investment_style),
      revenueStatus: safeString(profile?.revenue_status),
      raising: toBoolean(profile?.currently_raising, true),
      seekingRanges: normalizeStringArray(profile?.currently_seeking),
      raisedRange: safeString(profile?.funding_raised_till_date),
      investorHistory,
    },
    team: {
      founders: founders.length
        ? founders
        : [
            {
              name: "",
              role: "",
            },
          ],
      keyAdvisors: safeString(profile?.key_advisors),
      employeesBand,
    },
    collaborationGoals: normalizeCollaborationGoals(
      profile?.collaboration_goals
    ),
    verification: {
      deckFile: null,
      deckUrl: safeString(profile?.pitch_deck_url),
    },
  };
}

function mapInvestorProfileToFormState(profile) {
  const technologySelections = parseTechnologySelections(profile);
  const preferredEmployees = normalizeStringArray(
    profile?.preferred_num_employees
  )
    .map((entry) => resolveEmployeesBandIndex(entry))
    .filter((entry) => entry !== null);

  const preferredFounders = normalizeStringArray(
    profile?.preferred_num_founders
  );

  return {
    basicInformation: {
      firstName: safeString(profile?.representative_first_name),
      lastName: safeString(profile?.representative_last_name),
      email: safeString(profile?.representative_email),
      investorType: safeString(profile?.investor_type) || "Individual",
      investorName: safeString(profile?.investor_name),
      intro: safeString(profile?.one_line_intro),
      profileOverview: safeString(profile?.profile_overview),
      yearFounded: safeString(profile?.year_founded),
      website: safeString(profile?.website_url),
      region: safeString(profile?.headquarter_region),
      country: safeString(profile?.headquarter_country),
      city: safeString(profile?.headquarter_city),
      logoUrl: safeString(profile?.logo_url),
      logoFile: null,
    },
    technology: {
      sectors: normalizeSectorIds(profile?.technology_sectors),
      focus: technologySelections.focus,
      focusGroups: technologySelections.focusGroups,
      focusItems: technologySelections.focusItems,
      focusDetails: technologySelections.focusDetails,
      modalities: normalizeStringArray(profile?.technology_modalities),
      tags: normalizeStringArray(profile?.technology_tags),
      trl: normalizeStringArray(profile?.technology_trl),
    },
    investment: {
      stages: normalizeStringArray(profile?.interested_stages),
      styles: normalizeStringArray(profile?.investment_style),
      revenueStatuses: normalizeStringArray(profile?.interested_revenue_status),
      currentlyInvesting: toBoolean(profile?.currently_investing, true),
      fundingAmount: safeString(profile?.funding_amount),
      startupsFunded: safeString(profile?.startups_funded_till_date),
    },
    team: {
      preferredFounders: preferredFounders.length ? preferredFounders : [],
      preferredEmployees: preferredEmployees.length
        ? preferredEmployees
        : [],
    },
    collaborationGoals: normalizeCollaborationGoals(
      profile?.collaboration_goals
    ),
    verification: {
      onePagerFile: null,
      onePagerUrl: safeString(profile?.one_pager_url),
    },
  };
}

export function useStartupFormPrefill({ enabled = false, sessionKey = "default" } = {}) {
  const { isAuthenticated } = useAuth();
  const { setBasicInformation, setTechnology, setFunding, setTeam, setCollaborationGoals, setVerification } =
    useFormData();

  useEffect(() => {
    if (!enabled || !isAuthenticated) return undefined;

    const key = sessionKey || "default";
    if (startupPrefillApplied.get(key)) return undefined;

    let cacheEntry = startupPrefillCache.get(key);
    if (!cacheEntry) {
      cacheEntry = { promise: null };
      startupPrefillCache.set(key, cacheEntry);
    }

    if (!cacheEntry.promise) {
      cacheEntry.promise = fetchStartupProfile().catch((error) => {
        cacheEntry.error = error;
        return null;
      });
    }

    let cancelled = false;

    cacheEntry.promise.then((profile) => {
      if (cancelled) return;
      startupPrefillApplied.set(key, true);
      if (!profile) return;
      const mapped = mapStartupProfileToFormState(profile);
      setBasicInformation(mapped.basicInformation);
      setTechnology(mapped.technology);
      setFunding(mapped.funding);
      setTeam(mapped.team);
      setCollaborationGoals(mapped.collaborationGoals);
      setVerification(mapped.verification);
    });

    return () => {
      cancelled = true;
    };
  }, [
    enabled,
    isAuthenticated,
    sessionKey,
    setBasicInformation,
    setTechnology,
    setFunding,
    setTeam,
    setCollaborationGoals,
    setVerification,
  ]);
}

export function useInvestorFormPrefill({ enabled = false, sessionKey = "default" } = {}) {
  const { isAuthenticated } = useAuth();
  const {
    setBasicInformation,
    setTechnology,
    setInvestment,
    setTeam,
    setCollaborationGoals,
    setVerification,
  } = useInvestorFormData();

  useEffect(() => {
    if (!enabled || !isAuthenticated) return undefined;

    const key = sessionKey || "default";
    if (investorPrefillApplied.get(key)) return undefined;

    let cacheEntry = investorPrefillCache.get(key);
    if (!cacheEntry) {
      cacheEntry = { promise: null };
      investorPrefillCache.set(key, cacheEntry);
    }

    if (!cacheEntry.promise) {
      cacheEntry.promise = fetchInvestorProfile().catch((error) => {
        cacheEntry.error = error;
        return null;
      });
    }

    let cancelled = false;

    cacheEntry.promise.then((profile) => {
      if (cancelled) return;
      investorPrefillApplied.set(key, true);
      if (!profile) return;
      const mapped = mapInvestorProfileToFormState(profile);
      setBasicInformation(mapped.basicInformation);
      setTechnology(mapped.technology);
      setInvestment(mapped.investment);
      setTeam(mapped.team);
      setCollaborationGoals(mapped.collaborationGoals);
      setVerification({
        onePagerFile: mapped.verification.onePagerFile,
        onePagerUrl: mapped.verification.onePagerUrl,
      });
    });

    return () => {
      cancelled = true;
    };
  }, [
    enabled,
    isAuthenticated,
    sessionKey,
    setBasicInformation,
    setTechnology,
    setInvestment,
    setTeam,
    setCollaborationGoals,
    setVerification,
  ]);
}
