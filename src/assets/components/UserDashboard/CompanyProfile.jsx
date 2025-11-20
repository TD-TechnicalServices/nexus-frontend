import { useState, useRef, useEffect, useMemo } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import profileLockImage from "../../../AdminPannel/images/Profile Lock 4.png";
import dashboard from "../../../assets/components/UserDashboard/images/dashboard.png";
import nexusLogo from "../../../assets/Logo/Nexus-Circle-Logo.png";
import { useAuth } from "../../../context/AuthContext.jsx";
import Appli from "../../../assets/components/UserDashboard/images/Technology Sector.png";
import gollab from "../../../assets/components/UserDashboard/images/Collaboration Goals.png";
import current from "../../../assets/components/UserDashboard/images/Purple Arrow.png";
import inve from "../../../assets/components/UserDashboard/images/Funding Investors.png";


import {
  fetchStartupProfile,
  updateStartupOverviewFields,
  updateStartupFounders,
} from "../../../services/startupApi.js";
import {
  fetchInvestorProfile,
  updateInvestorOverviewFields,
} from "../../../services/investorApi.js";
import { REVENUE_LABELS } from "../../../services/onboardingMappings.js";
import { updateUserMetadata } from "../../../services/userApi.js";
import { uploadAvatarImage } from "../../../services/profileApi.js";
import { refreshSession } from "../../../services/authSession.js";
import { fetchInvestorByUsername, fetchStartupByUsername } from "../../../services/adminUsersApi.js";

const OVERVIEW_PREVIEW_LIMIT = 220;

const founderImage =
  "https://cdn-icons-png.flaticon.com/512/3237/3237472.png";

const stripCode = (label) => label?.replace(/\s*\([^)]*\)\s*$/, "") ?? "";

const dataUrlToFile = (dataUrl, fallbackName = "avatar.png") => {
  if (typeof dataUrl !== "string" || !dataUrl.startsWith("data:")) {
    return null;
  }
  const [header, base64] = dataUrl.split(",");
  if (!base64) return null;
  let mimeType = "image/png";
  const match = header.match(/data:(.*);base64/);
  if (match && match[1]) {
    mimeType = match[1];
  }
  try {
    const binary = atob(base64);
    const buffer = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      buffer[i] = binary.charCodeAt(i);
    }
    return new File([buffer], fallbackName, { type: mimeType });
  } catch (error) {
    console.error("Unable to convert data URL to file", error);
    return null;
  }
};

const STATUS_KEYS = [
  "status",
  "approval_status",
  "approvalStatus",
  "user_status",
  "userStatus",
  "profile_status",
  "profileStatus",
  "application_status",
  "applicationStatus",
  "review_status",
  "reviewStatus",
  "verification_status",
  "verificationStatus",
];

const extractApprovalStatus = (source) => {
  if (!source || typeof source !== "object") return "";
  for (const key of STATUS_KEYS) {
    if (Object.prototype.hasOwnProperty.call(source, key)) {
      const value = source[key];
      if (value !== undefined && value !== null) {
        const label = String(value).trim();
        if (label) return label;
      }
    }
  }
  return "";
};

const parseJsonArray = (value, fallback = []) => {
  if (!value && value !== 0) return Array.isArray(fallback) ? [...fallback] : [];
  if (Array.isArray(value)) return value;
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : [...fallback];
    } catch {
      return Array.isArray(fallback) ? [...fallback] : [];
    }
  }
  return Array.isArray(fallback) ? [...fallback] : [];
};

const normalizeAdminProfilePayload = (payload) => {
  if (!payload || typeof payload !== "object") return payload;

  const toSnakeCase = (key) => {
    if (!key) return key;
    if (key.includes("_")) return key.toLowerCase();
    return key
      .replace(/([a-z0-9])([A-Z])/g, "$1_$2")
      .replace(/([A-Z])([A-Z][a-z])/g, "$1_$2")
      .toLowerCase();
  };

  const transform = (value) => {
    if (Array.isArray(value)) {
      return value.map(transform);
    }
    if (value && typeof value === "object") {
      return Object.entries(value).reduce((acc, [key, nestedValue]) => {
        const snakeKey = toSnakeCase(key);
        acc[snakeKey] = transform(nestedValue);
        return acc;
      }, {});
    }
    return value;
  };

  return transform(payload);
};

export default function CompanyProfile() {
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams();
  const [activeTab, setActiveTab] = useState("Overview");
  const { user, isAuthenticated, session, signIn } = useAuth();
  const [profileType, setProfileType] = useState(null);
  const [profileData, setProfileData] = useState(null);
  const [status, setStatus] = useState({ loading: true, error: null });
  const [editState, setEditState] = useState({ field: null, value: "" });
  const [saveStatus, setSaveStatus] = useState({ saving: false, error: null });
  const [profileEditor, setProfileEditor] = useState({
    isOpen: false,
    firstName: "",
    lastName: "",
    userName: "",
    avatarPreview: "",
    avatarData: null,
    avatarFile: null,
    overview: "",
  });
  const [profileEditorStatus, setProfileEditorStatus] = useState({ saving: false, error: null });
  const [foundersEditor, setFoundersEditor] = useState({
    isOpen: false,
    drafts: [],
    files: [],
    previews: [],
    saving: false,
    error: null,
    initialCount: 0,
  });
  const tabsRef = useRef(null);
  const avatarInputRef = useRef(null);
  const [isOverviewExpanded, setOverviewExpanded] = useState(false);

  const routeProfileTypeRaw = String(
    location.state?.profileType || params.userType || ""
  ).toLowerCase();
  const adminPreviewType = routeProfileTypeRaw.includes("investor")
    ? "investor"
    : routeProfileTypeRaw.includes("startup") || routeProfileTypeRaw.includes("founder")
      ? "startup"
      : routeProfileTypeRaw || "";
  const adminPreviewUserName = (() => {
    const raw = params.userName;
    if (!raw) return "";
    if (typeof raw !== "string") return "";
    try {
      return decodeURIComponent(raw).trim();
    } catch {
      return raw.trim();
    }
  })();
  const isAdminPreview = Boolean(adminPreviewUserName);
  const canEdit = !isAdminPreview;

  useEffect(() => {
    if (!isAuthenticated && !isAdminPreview) {
      setStatus({ loading: false, error: "You must be signed in to view your profile." });
      setProfileType(null);
      setProfileData(null);
      return;
    }

    let cancelled = false;
    const controller = new AbortController();

    const resolveProfile = async () => {
      setStatus({ loading: true, error: null });

      if (isAdminPreview) {
        const targetType = adminPreviewType === "investor" ? "investor" : "startup";
        try {
          const response =
            targetType === "investor"
              ? await fetchInvestorByUsername(adminPreviewUserName, { signal: controller.signal })
              : await fetchStartupByUsername(adminPreviewUserName, { signal: controller.signal });
          if (cancelled) return;

          const payload =
            targetType === "investor"
              ? response?.investor ?? response
              : response?.startup ?? response;

          if (!payload) {
            setProfileType(targetType);
            setProfileData(null);
            setStatus({ loading: false, error: "Profile not found." });
            return;
          }

          const normalizedPayload = normalizeAdminProfilePayload(payload);

          setProfileType(targetType);
          setProfileData(normalizedPayload);
          setStatus({ loading: false, error: null });
        } catch (error) {
          if (cancelled || error?.name === "AbortError") return;
          setProfileType(targetType);
          setProfileData(null);
          setStatus({
            loading: false,
            error:
              error instanceof Error && error.message
                ? error.message
                : "Unable to load profile.",
          });
        }
        return;
      }

      if (!isAuthenticated) {
        setStatus({ loading: false, error: "You must be signed in to view your profile." });
        setProfileType(null);
        setProfileData(null);
        return;
      }

      const rawType =
        user?.user_metadata?.user_type ||
        user?.user_metadata?.userType ||
        user?.user_metadata?.type ||
        "";
      const normalizedType = String(rawType).toLowerCase();

      const attempts = [];
      const enqueue = (type, loader) => {
        if (!attempts.find((entry) => entry.type === type)) {
          attempts.push({ type, loader });
        }
      };

      if (normalizedType.includes("investor")) {
        enqueue("investor", fetchInvestorProfile);
      }
      if (normalizedType.includes("startup") || normalizedType.includes("founder")) {
        enqueue("startup", fetchStartupProfile);
      }
      if (!attempts.length) {
        enqueue("startup", fetchStartupProfile);
        enqueue("investor", fetchInvestorProfile);
      }

      let lastError = null;

      for (const attempt of attempts) {
        try {
          const result = await attempt.loader();
          if (cancelled) return;
          if (result) {
            setProfileType(attempt.type);
            setProfileData(result);
            setStatus({ loading: false, error: null });
            return;
          }
        } catch (error) {
          if (cancelled) return;
          lastError = error;
          if (error instanceof Error && error.message === "Not authenticated") {
            setStatus({ loading: false, error: "You must be signed in to view your profile." });
            setProfileType(null);
            setProfileData(null);
            return;
          }
        }
      }

      if (!cancelled) {
        setProfileType(null);
        setProfileData(null);
        setStatus({
          loading: false,
          error:
            (lastError instanceof Error && lastError.message) ||
            "We couldn't find any profile data yet. Complete onboarding to populate your dashboard.",
        });
      }
    };

    resolveProfile();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [adminPreviewType, adminPreviewUserName, isAdminPreview, isAuthenticated, user]);

  useEffect(() => {
    if (tabsRef.current) {
      tabsRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [activeTab]);

  const display = useMemo(() => {
    const coerceLabel = (value) => {
      if (value === null || value === undefined) return "";
      return String(value).trim();
    };

    const routeStatusValue = coerceLabel(
      (location?.state &&
        (
          location.state.status ??
          location.state.approvalStatus ??
          location.state.profileStatus ??
          location.state.applicationStatus ??
          location.state.reviewStatus ??
          location.state.verificationStatus
        )) ||
      ""
    );

    const userMeta = user?.user_metadata ?? {};

    const parseInvestorHistory = (value) => {
      const entries = parseJsonArray(value, []);
      if (!entries.length) return [];
      return entries
        .map((entry) => {
          const name =
            coerceLabel(entry?.name) ||
            coerceLabel(entry?.investor_name);
          const type =
            coerceLabel(entry?.investor_type) ||
            coerceLabel(entry?.type) ||
            coerceLabel(entry?.category);
          return { name, type };
        })
        .filter((entry) => entry.name || entry.type);
    };

    const uniqueList = (values) => {
      const list = Array.isArray(values)
        ? values
        : values === undefined || values === null || values === ""
          ? []
          : [values];
      const set = new Set();
      list.forEach((value) => {
        const label = coerceLabel(value);
        if (label) set.add(label);
      });
      return Array.from(set);
    };

    const resolveRevenueLabel = (value) => {
      const raw = coerceLabel(value);
      if (!raw) return "";
      const lower = raw.toLowerCase();
      const upper = raw.toUpperCase();
      const direct =
        REVENUE_LABELS[raw] ??
        REVENUE_LABELS[lower] ??
        REVENUE_LABELS[upper];
      if (direct) return coerceLabel(direct);
      const cleaned = raw.replace(/[_-]+/g, " ");
      return cleaned
        .split(" ")
        .filter(Boolean)
        .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1).toLowerCase())
        .join(" ");
    };

    const resolveRevenueList = (value) => {
      const guessArray = parseJsonArray(value, []);
      const values =
        guessArray.length || Array.isArray(value)
          ? guessArray
          : value
            ? [value]
            : [];
      const labels = [];
      const seen = new Set();
      values.forEach((entry) => {
        const label = resolveRevenueLabel(entry);
        if (label && !seen.has(label)) {
          seen.add(label);
          labels.push(label);
        }
      });
      return labels;
    };

    const buildFocusLists = (focus, taxonomy) => {
      const limited = [];
      const limitedSeen = new Set();
      const full = [];
      const fullSeen = new Set();
      const tierSets = [new Set(), new Set(), new Set(), new Set()];
      const tierLists = [[], [], [], []];

      const pushToTier = (label, tier) => {
        if (tier < 0 || tier > 3) return;
        const bucket = tierSets[tier];
        if (!bucket.has(label)) {
          bucket.add(label);
          tierLists[tier].push(label);
        }
      };

      const pushLabel = (raw, tier = 0) => {
        const normalized = stripCode(coerceLabel(raw));
        if (!normalized) return;
        if (!fullSeen.has(normalized)) {
          fullSeen.add(normalized);
          full.push(normalized);
        }
        if (tier <= 2 && !limitedSeen.has(normalized)) {
          limitedSeen.add(normalized);
          limited.push(normalized);
        }
        pushToTier(normalized, tier);
      };

      const pushHierarchyString = (value) => {
        const parts = String(value)
          .split("›")
          .map((part) => stripCode(part))
          .map((part) => part.trim())
          .filter(Boolean);
        parts.forEach((label, idx) => pushLabel(label, idx));
      };

      const focusArray = parseJsonArray(focus, []);
      const taxonomyArray = parseJsonArray(taxonomy, []);

      if (taxonomyArray.length) {
        taxonomyArray.forEach((category) => {
          const categoryLabel =
            category?.label ||
            category?.title ||
            category?.categoryLabel ||
            category?.name ||
            category?.id;
          pushLabel(categoryLabel, 0);

          const groups = parseJsonArray(category?.groups, []);
          groups.forEach((group) => {
            const groupLabel =
              group?.label || group?.groupLabel || group?.name || group?.id;
            pushLabel(groupLabel, 1);

            const items = parseJsonArray(group?.items, []);
            items.forEach((item) => {
              const itemLabel =
                item?.label || item?.itemLabel || item?.name || item?.id;
              pushLabel(itemLabel, 2);

              const details = parseJsonArray(item?.details, []);
              details.forEach((detail) => {
                if (typeof detail === "string") {
                  pushLabel(detail, 3);
                } else {
                  pushLabel(detail?.label || detail?.name || detail?.id, 3);
                }
              });
            });
          });
        });
      }

      const includeFocusFallback = limited.length === 0;
      if (includeFocusFallback || focusArray.length) {
        const traverseNode = (node, tier = 0) => {
          const label =
            node?.label || node?.title || node?.name || node?.id;
          if (label) {
            pushLabel(label, tier);
          }
          const children = parseJsonArray(node?.children, []);
          children.forEach((child) => traverseNode(child, tier + 1));
        };

        focusArray.forEach((item) => {
          if (typeof item === "string") {
            pushHierarchyString(item);
            return;
          }

          traverseNode(item, 0);
        });
      }

      return {
        limited,
        full,
        tiers: {
          tier1: tierLists[0],
          tier2: tierLists[1],
          tier3: tierLists[2],
          tier4: tierLists[3],
        },
      };
    };

    const base = {
      hasProfile: Boolean(profileData),
      type: profileType,
      name: "",
      contactName: "",
      handle: "",
      avatarUrl: "",
      headline: "",
      overview: "",
      website: "",
      yearFounded: "",
      region: "",
      country: "",
      city: "",
      location: "",
      employeesLabel: "",
      stageLabel: "",
      techSectors: [],
      techFocus: [],
      techFocusFull: [],
      techFocusTiers: {
        tier1: [],
        tier2: [],
        tier3: [],
        tier4: [],
      },
      technologyUseCases: "",
      technologyDifferentiation: "",
      focusAreas: [],
      collaborationGoals: [],
      logoUrl: "",
      founders: [],
      foundersCount: "",
      profileOverview: "",
      cardOverview: "",
      commercializationPathway: "",
      valueProposition: "",
      approvalStatus: "",
      funding: {
        stage: "",
        investmentStyles: [],
        revenueStatus: "",
        currentlySeeking: "",
        fundingRaised: "",
        currentlyRaising: "",
        interestedStages: [],
        interestedRevenueStatuses: [],
        fundingAmount: "",
        startupsFunded: "",
        currentlyInvesting: "",
        investorHistory: [],
      },
    };

    const profileStatus = extractApprovalStatus(profileData);
    if (profileStatus) {
      base.approvalStatus = profileStatus;
    } else if (routeStatusValue) {
      base.approvalStatus = routeStatusValue;
    }

    if (!profileData) {
      const firstName = coerceLabel(userMeta.first_name);
      const lastName = coerceLabel(userMeta.last_name);
      const combinedName = [firstName, lastName].filter(Boolean).join(" ");
      const handle = coerceLabel(userMeta.user_name);
      base.contactName = combinedName || coerceLabel(userMeta.organization) || handle || coerceLabel(user?.email);
      base.name = coerceLabel(userMeta.organization) || base.contactName;
      base.handle = handle;
      base.avatarUrl = coerceLabel(userMeta.avatar_url);
      base.profileOverview = "";
      base.cardOverview = coerceLabel(userMeta.bio ?? "");
      if (!base.approvalStatus) {
        base.approvalStatus = extractApprovalStatus(userMeta) || routeStatusValue;
      }
      return base;
    }

    const sectors = uniqueList(profileData.technology_sectors);
    const focusLists = buildFocusLists(
      profileData.technology_focus,
      profileData.technology_taxonomy
    );
    const techFocusLimited = focusLists.limited;
    const techFocusFull = focusLists.full;
    const techFocusTiers = focusLists.tiers;

    if (profileType === "investor") {
      base.name = coerceLabel(profileData.investor_name) || base.name;
      base.headline = coerceLabel(profileData.one_line_intro);
      base.overview =
        coerceLabel(profileData.profile_overview) || base.headline;
      base.website = coerceLabel(profileData.website_url);
      base.yearFounded = profileData.year_founded
        ? String(profileData.year_founded)
        : "";
      base.region = coerceLabel(profileData.headquarter_region);
      base.country = coerceLabel(profileData.headquarter_country);
      base.city = coerceLabel(profileData.headquarter_city);
      base.location =
        [base.city, base.country].filter(Boolean).join(", ") || base.region;
      base.employeesLabel = Array.isArray(profileData.preferred_num_employees)
        ? profileData.preferred_num_employees.join(", ")
        : coerceLabel(profileData.preferred_num_employees);
      const investorCurrentStages = uniqueList(profileData.current_stage);
      const investorInterestedStages = uniqueList(
        profileData.interested_stages
      );
      const investorStageSummary = investorCurrentStages.length
        ? investorCurrentStages
        : investorInterestedStages;
      base.stageLabel =
        coerceLabel(profileData.investor_type) ||
        (investorStageSummary.length
          ? investorStageSummary.join(", ")
          : "");
      base.techSectors = sectors;
      base.techFocus = techFocusLimited;
      base.techFocusFull = techFocusFull;
      base.techFocusTiers = techFocusTiers;
      base.technologyDifferentiation = coerceLabel(
        profileData.technology_differentiation
      );
      base.technologyUseCases = coerceLabel(
        profileData.technology_use_cases
      );
      base.focusAreas = techFocusLimited.length ? techFocusLimited : sectors;
      base.collaborationGoals = uniqueList(profileData.collaboration_goals);
      base.logoUrl = coerceLabel(profileData.logo_url);
      base.commercializationPathway = coerceLabel(
        profileData.commercialization_pathway
      );
      base.valueProposition = coerceLabel(profileData.value_proposition);
      base.funding.currentStages = investorStageSummary;
      base.funding.interestedStages = investorInterestedStages;
      base.funding.investmentStyles = uniqueList(profileData.investment_style);
      const revenueList = resolveRevenueList(
        profileData.interested_revenue_status
      );
      base.funding.revenueStatus = revenueList.join(", ");
      base.funding.interestedRevenueStatuses = revenueList;
      const investorFundingAmount = coerceLabel(profileData.funding_amount);
      base.funding.currentlySeeking = investorFundingAmount;
      base.funding.fundingAmount = investorFundingAmount;
      base.funding.fundingRaised = coerceLabel(
        profileData.startups_funded_till_date
      );
      base.funding.investorHistory = parseInvestorHistory(
        profileData.investor_history_json ?? profileData.investor_history
      );
      base.funding.currentlyInvesting =
        typeof profileData.currently_investing === "boolean"
          ? profileData.currently_investing
            ? "Yes"
            : "No"
          : "";
    } else {
      base.name = coerceLabel(profileData.startup_name) || base.name;
      base.headline = coerceLabel(profileData.one_line_intro);
      base.overview =
        coerceLabel(profileData.profile_overview) || base.headline;
      base.website = coerceLabel(profileData.website_url);
      base.yearFounded = profileData.year_founded
        ? String(profileData.year_founded)
        : "";
      base.region = coerceLabel(profileData.headquarter_region);
      base.country = coerceLabel(profileData.headquarter_country);
      base.city = coerceLabel(profileData.headquarter_city);
      base.location =
        [base.city, base.country].filter(Boolean).join(", ") || base.region;
      base.employeesLabel = coerceLabel(profileData.number_of_employees);
      const startupCurrentStages = uniqueList(profileData.current_stage);
      base.stageLabel = startupCurrentStages.length
        ? startupCurrentStages.join(", ")
        : "";
      base.techSectors = sectors;
      base.techFocus = techFocusLimited;
      base.techFocusFull = techFocusFull;
      base.techFocusTiers = techFocusTiers;
      base.technologyDifferentiation = coerceLabel(
        profileData.technology_differentiation
      );
      base.technologyUseCases = coerceLabel(
        profileData.technology_use_cases
      );
      base.focusAreas = techFocusLimited.length ? techFocusLimited : sectors;
      base.collaborationGoals = uniqueList(profileData.collaboration_goals);
      base.logoUrl = coerceLabel(profileData.logo_url);
      base.commercializationPathway = coerceLabel(
        profileData.commercialization_pathway
      );
      base.valueProposition = coerceLabel(profileData.value_proposition);
      base.funding.currentStages = startupCurrentStages;
      base.funding.interestedStages = startupCurrentStages;
      base.funding.investmentStyles = uniqueList(profileData.investment_style);
      const revenueList = resolveRevenueList(profileData.revenue_status);
      base.funding.revenueStatus = revenueList.join(", ");
      base.funding.interestedRevenueStatuses = revenueList;
      const startupCurrentlySeeking = coerceLabel(
        profileData.currently_seeking
      );
      base.funding.currentlySeeking = startupCurrentlySeeking;
      const startupFundingAmount = coerceLabel(profileData.funding_amount);
      if (startupFundingAmount) {
        base.funding.fundingAmount = startupFundingAmount;
      }
      base.funding.fundingRaised = coerceLabel(
        profileData.funding_raised_till_date
      );
      base.funding.investorHistory = parseInvestorHistory(
        profileData.investor_history_json ?? profileData.investor_history
      );
      base.funding.currentlyRaising =
        typeof profileData.currently_raising === "boolean"
          ? profileData.currently_raising
            ? "Yes"
            : "No"
          : "";
      base.founders = Array.isArray(profileData.founders)
        ? profileData.founders
          .map((founder) => {
            const name = coerceLabel(founder?.name);
            const role = coerceLabel(founder?.role);
            const imageUrl = coerceLabel(founder?.image_url);
            if (!name && !role && !imageUrl) return null;
            return {
              name: name || "Unnamed",
              role,
              imageUrl,
            };
          })
          .filter(Boolean)
        : [];
      base.foundersCount = profileData.number_of_founders
        ? String(profileData.number_of_founders)
        : base.founders.length
          ? String(base.founders.length)
          : "";
    }

    if (!base.approvalStatus) {
      base.approvalStatus =
        extractApprovalStatus(profileData) ||
        extractApprovalStatus(profileData?.user) ||
        extractApprovalStatus(profileData?.auth) ||
        extractApprovalStatus(userMeta) ||
        routeStatusValue;
    }

    if (!isAdminPreview) {
      const firstName = coerceLabel(userMeta.first_name);
      const lastName = coerceLabel(userMeta.last_name);
      const combinedName = [firstName, lastName].filter(Boolean).join(" ");
      base.contactName =
        combinedName ||
        coerceLabel(userMeta.organization) ||
        coerceLabel(userMeta.user_name) ||
        coerceLabel(user?.email) ||
        base.contactName ||
        base.name;
      base.name = coerceLabel(userMeta.organization) || base.name || base.contactName;
      base.handle = coerceLabel(userMeta.user_name) || base.handle;
      const avatarMeta = coerceLabel(userMeta.avatar_url);
      if (avatarMeta) {
        base.avatarUrl = avatarMeta;
      }
      const metaOverview = coerceLabel(userMeta.bio ?? "");
      base.profileOverview = coerceLabel(profileData.profile_overview) || base.overview;
      base.cardOverview = metaOverview || base.profileOverview || base.overview || base.headline;
      if (!base.approvalStatus) {
        base.approvalStatus = extractApprovalStatus(userMeta) || routeStatusValue;
      }
    } else {
      const adminUser = (profileData.user && typeof profileData.user === "object" ? profileData.user : {}) ||
        (profileData.auth && typeof profileData.auth === "object" ? profileData.auth : {});
      const adminFirst = coerceLabel(
        profileData.representative_first_name ??
        profileData.first_name ??
        adminUser.first_name
      );
      const adminLast = coerceLabel(
        profileData.representative_last_name ??
        profileData.last_name ??
        adminUser.last_name
      );
      const adminCombined = [adminFirst, adminLast].filter(Boolean).join(" ");
      const adminOrg = coerceLabel(
        profileData.organization ??
        profileData.startup_name ??
        profileData.investor_name ??
        adminUser.organization
      );
      const adminHandle = coerceLabel(
        profileData.user_name ??
        profileData.username ??
        adminUser.user_name ??
        adminUser.username
      );
      const adminEmail = coerceLabel(profileData.email ?? adminUser.email);
      base.contactName =
        adminCombined ||
        adminOrg ||
        base.contactName ||
        base.name ||
        adminHandle ||
        adminEmail;
      base.name = base.name || adminOrg || base.contactName;
      base.handle = adminHandle || base.handle;
      const adminAvatar = coerceLabel(
        profileData.avatar_url ??
        profileData.logo_url ??
        adminUser.avatar_url
      );
      if (adminAvatar) {
        base.avatarUrl = adminAvatar;
      }
      const adminOverview =
        coerceLabel(profileData.profile_overview) ||
        coerceLabel(profileData.one_line_intro) ||
        base.overview ||
        base.headline;
      base.profileOverview = adminOverview || base.profileOverview || base.overview;
      base.cardOverview = adminOverview || base.cardOverview || base.profileOverview;
      if (!base.approvalStatus) {
        base.approvalStatus =
          extractApprovalStatus(profileData.user) ||
          extractApprovalStatus(profileData.auth) ||
          extractApprovalStatus(adminUser) ||
          routeStatusValue;
      }
    }

    if (!base.location) {
      base.location = base.city || base.country || base.region || "";
    }
    if (!base.focusAreas.length) {
      base.focusAreas = base.techSectors;
    }
    if (!base.techFocusFull.length && base.techFocus.length) {
      base.techFocusFull = [...base.techFocus];
    }
    if (!base.techFocusTiers.tier1.length && base.techFocus.length) {
      base.techFocusTiers = {
        tier1: [...base.techFocus],
        tier2: [],
        tier3: [],
        tier4: [],
      };
    }
    if (!base.cardOverview) {
      base.cardOverview = base.profileOverview || base.overview || base.headline || "";
    }

    if (!base.approvalStatus) {
      base.approvalStatus = extractApprovalStatus(userMeta) || routeStatusValue;
    }

    return base;
  }, [profileData, profileType, user, isAdminPreview, location]);

  const revokePreviewUrls = (urls = []) => {
    urls.forEach((url) => {
      if (url) {
        try {
          URL.revokeObjectURL(url);
        } catch {
          // ignore revoke errors
        }
      }
    });
  };

  const openFoundersEditor = () => {
    if (!canEdit) return;
    const existingFounders = Array.isArray(display.founders) ? display.founders : [];
    const draftsSource = existingFounders.length
      ? existingFounders
      : [{ name: "", role: "", imageUrl: "" }];
    const drafts = draftsSource.map((founder) => ({
      name: founder?.name || "",
      role: founder?.role || "",
      imageUrl: founder?.imageUrl || "",
    }));

    setFoundersEditor((prev) => {
      revokePreviewUrls(prev.previews);
      return {
        isOpen: true,
        drafts,
        files: Array(drafts.length).fill(null),
        previews: Array(drafts.length).fill(null),
        saving: false,
        error: null,
        initialCount: existingFounders.length,
      };
    });
  };

  const closeFoundersEditor = () => {
    setFoundersEditor((prev) => {
      revokePreviewUrls(prev.previews);
      return {
        isOpen: false,
        drafts: [],
        files: [],
        previews: [],
        saving: false,
        error: null,
        initialCount: 0,
      };
    });
  };

  const updateFounderDraft = (index, key, value) => {
    setFoundersEditor((prev) => {
      if (!prev.drafts[index]) return prev;
      const drafts = prev.drafts.map((draft, idx) =>
        idx === index ? { ...draft, [key]: value } : draft
      );
      return { ...prev, drafts };
    });
  };

  const updateFounderFile = (index, file) => {
    setFoundersEditor((prev) => {
      if (index < 0) return prev;
      const files = [...prev.files];
      const previews = [...prev.previews];

      if (previews[index]) {
        try {
          URL.revokeObjectURL(previews[index]);
        } catch {
          // ignore revoke errors
        }
      }

      files[index] = file || null;
      previews[index] = file ? URL.createObjectURL(file) : null;

      return { ...prev, files, previews };
    });
  };

  const addFounderDraft = () => {
    setFoundersEditor((prev) => {
      const drafts = [...prev.drafts, { name: "", role: "", imageUrl: "" }];
      const files = [...prev.files, null];
      const previews = [...prev.previews, null];
      return { ...prev, drafts, files, previews };
    });
  };

  const removeFounderDraft = (index) => {
    setFoundersEditor((prev) => {
      if (index < prev.initialCount) {
        return prev;
      }
      const drafts = prev.drafts.slice();
      const files = prev.files.slice();
      const previews = prev.previews.slice();
      const [removedPreview] = previews.splice(index, 1);
      if (removedPreview) {
        try {
          URL.revokeObjectURL(removedPreview);
        } catch {
          // ignore revoke errors
        }
      }
      drafts.splice(index, 1);
      files.splice(index, 1);

      if (!drafts.length) {
        drafts.push({ name: "", role: "", imageUrl: "" });
        files.push(null);
        previews.push(null);
      }

      return {
        ...prev,
        drafts,
        files,
        previews,
      };
    });
  };

  const saveFounderEdits = async () => {
    if (foundersEditor.saving) return;

    const existingDrafts = foundersEditor.drafts.slice(0, foundersEditor.initialCount);
    const newDrafts = foundersEditor.drafts.slice(foundersEditor.initialCount);

    const payload = [];
    const fileIndexMap = [];

    let validationError = null;

    existingDrafts.forEach((draft, idx) => {
      const name = (draft.name || "").trim();
      const role = (draft.role || "").trim();
      if (!name) {
        validationError = "Please provide a name for each existing founder.";
      }
      payload.push({ name, role });
      fileIndexMap.push(idx);
    });

    if (validationError) {
      setFoundersEditor((prev) => ({ ...prev, error: validationError }));
      return;
    }

    newDrafts.forEach((draft, idx) => {
      const absoluteIndex = foundersEditor.initialCount + idx;
      const name = (draft.name || "").trim();
      const role = (draft.role || "").trim();
      const hasFile = Boolean(foundersEditor.files[absoluteIndex]);
      if (!name && !role && !hasFile) {
        return;
      }
      if (!name) {
        validationError = "Please provide a name for each founder.";
        return;
      }
      payload.push({ name, role });
      fileIndexMap.push(absoluteIndex);
    });

    if (validationError) {
      setFoundersEditor((prev) => ({ ...prev, error: validationError }));
      return;
    }

    if (!payload.length) {
      setFoundersEditor((prev) => ({
        ...prev,
        error: "Add at least one founder before saving.",
      }));
      return;
    }

    setFoundersEditor((prev) => ({ ...prev, saving: true, error: null }));

    const formData = new FormData();
    formData.append("founders_json", JSON.stringify(payload));

    fileIndexMap.forEach((sourceIndex, idx) => {
      const file = foundersEditor.files[sourceIndex];
      if (file instanceof File) {
        formData.append(`founder_${idx}_image`, file);
      }
    });

    try {
      const response = await updateStartupFounders(formData);
      const updatedRow = Array.isArray(response?.data) ? response.data[0] : null;
      if (updatedRow && updatedRow.founders) {
        setProfileData((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            founders: updatedRow.founders,
            number_of_founders:
              updatedRow.number_of_founders ??
              (Array.isArray(updatedRow.founders) ? updatedRow.founders.length : prev.number_of_founders),
          };
        });
      } else {
        setProfileData((prev) => {
          if (!prev) return prev;
          const existing = Array.isArray(prev.founders) ? [...prev.founders] : [];
          const nextFounders = payload.map((entry, idx) => {
            const source = existing[idx] ?? {};
            return {
              ...source,
              name: entry.name,
              role: entry.role,
            };
          });
          return {
            ...prev,
            founders: nextFounders,
            number_of_founders: nextFounders.length,
          };
        });
      }

      setFoundersEditor((prev) => {
        revokePreviewUrls(prev.previews);
        return {
          isOpen: false,
          drafts: [],
          files: [],
          previews: [],
          saving: false,
          error: null,
          initialCount: 0,
        };
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to update founders.";
      setFoundersEditor((prev) => ({ ...prev, saving: false, error: message }));
    }
  };

  const renderTechnology = () => {
    const sectorChips = display.techSectors.length
      ? display.techSectors
      : [];
    const focusChips = display.techFocusFull.length
      ? display.techFocusFull
      : display.techFocus.length
        ? display.techFocus
        : [];
    const focusTiers = display.techFocusTiers || {};
    const tier1 = (focusTiers.tier1 && focusTiers.tier1.length) ? focusTiers.tier1 : focusChips;
    const tier2 = focusTiers.tier2 || [];
    const tier3 = focusTiers.tier3 || [];
    const tier4 = focusTiers.tier4 || [];

    const renderChipRow = (values, fallbackValues = []) => {
      const list = values && values.length ? values : fallbackValues;
      if (!list.length) {
        return [<div key="empty" className="tech-chip-empty" />];
      }
      return list.map((value, index) => (
        <div key={`${value}-${index}`} className="tech-chip">
          {value}
        </div>
      ));
    };

    return (
      <div className="left-stack">
        <div className="tech-block">

          {/* Orignal code with backend add already */}

          {/* <div className="tech-group">
            <h5 className="tech-title">Technology Focus</h5>
            <div className="tech-row">
              {sectorChips.map((sector, index) =>
                sector ? (
                  <div key={`sector-${sector}-${index}`} className="tech-chip">
                    {sector}
                  </div>
                ) : (
                  <div key={`sector-empty-${index}`} className="tech-chip-empty" />
                )
              )}
            </div>
          </div> */}


          {/* {Add new section} */}
          <div className="tech-group">
            <h5 className="tech-title">Technology Focus</h5>
            <div className="tech-row">
              {renderChipRow(tier1, sectorChips)}
            </div>
          </div>

          <div className="tech-group">
            <h5 className="tech-title">Primary Classification</h5>
            <div className="tech-row">
              {renderChipRow(tier2)}
            </div>
          </div>

          <div className="tech-group">
            <h5 className="tech-title">Secondary Classification</h5>
            <div className="tech-row">
              {renderChipRow(tier3)}
            </div>
          </div>

          <div className="tech-group">
            <h5 className="tech-title">Technical Deep Dive</h5>
            <div className="tech-row">
              {renderChipRow(tier4)}
            </div>
          </div>

          {/* {Add new section} */}
          <div className="block">
            <div className="block-head">
              <h5>Technology Differentiation</h5>
              {canEdit && (
                <button
                  className="icon-btn"
                  aria-label="edit"
                  type="button"
                  onClick={() => startEditing("technologyDifferentiation")}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M12 20h9" />
                    <path d="M16.5 3.5l4 4L7 21H3v-4z" />
                  </svg>
                </button>
              )}
            </div>
            <div className="block-body">
              {editState.field === "technologyDifferentiation" ? (
                <div style={{ display: "grid", gap: "12px" }}>
                  <textarea
                    className="obf-input team-textarea"
                    style={{ background: "#000", border: "2px solid #292828ff", color: "#fff" }}
                    rows={4}
                    value={editState.value}
                    onChange={onDraftChange}
                    disabled={saveStatus.saving}
                  />
                  {saveStatus.error && (
                    <p style={{ color: "#ff8e8e", marginTop: "8px" }}>{saveStatus.error}</p>
                  )}
                  <div
                    style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}
                  >
                    <button
                      type="button"
                      className="obf-btn obf-btn-primary"
                      onClick={saveEditing}
                      disabled={saveStatus.saving}
                    >
                      {saveStatus.saving ? "Saving…" : "Save"}
                    </button>
                    <button
                      type="button"
                      className="obf-btn obf-btn-ghost"
                      onClick={cancelEditing}
                      disabled={saveStatus.saving}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <p style={{ color: "#A7ACB7", }}>
                  {display.technologyDifferentiation ||
                    "Describe your technology."}
                </p>
              )}
            </div>
          </div>




        </div>
      </div>
    );
  };

  const renderFunding = () => {
    const funding = display.funding;
    const stageSelections = Array.isArray(funding.currentStages)
      ? funding.currentStages
      : [funding.stage].filter(Boolean);
    const investmentStylesRaw = Array.isArray(funding.investmentStyles)
      ? funding.investmentStyles
      : [];
    const revenueValue = funding.revenueStatus;
    const raisedValue = funding.fundingRaised || funding.startupsFunded;
    const currentStageLabel =
      stageSelections.length ? stageSelections.join(", ") : "Not provided";
    const investmentAmountLabel =
      profileType === "investor"
        ? funding.fundingAmount ||
        funding.currentlySeeking ||
        "Not provided"
        : funding.currentlySeeking || "Not provided";
    const investorPreferenceLabels = investmentStylesRaw.filter(Boolean);
    const revenueLabelValue = revenueValue || "Not provided";
    const raisedLabelValue = raisedValue || "Not provided";

    return (
      <div className="left-stack">
        {/* Add new section */}
        <div className="funding-section">
          {/* Current Funding Status */}
          <div className="funding-card">
            <h3 className="funding-title">Current Funding Status</h3>
            <p className="funding-sub">Active fundraising and investment details</p>

            <div style={{ marginTop: "10px" }} className="funding-grid">
              <img style={{ width: "18px", height: "18px", }} src={current} />

              <div>
                <h5 style={{ marginLeft: "-176px", marginTop: "-6px" }} className="funding-label">Current Stage</h5>
                <div
                  style={{ minWidth: "100px", textAlign: "center", color: "#6b26d9", marginLeft: "-176px", }}
                  className="tech-chip purple"
                >
                  {currentStageLabel}
                </div>
              </div>
              <div >
                <img style={{ width: "18px", height: "18px", marginLeft: "-30px" }} src={inve} />

                <h5 style={{ marginRight: "230px", marginTop: "-30px" }} className="funding-label">Investment Amount</h5>

                <div
                  style={{ minWidth: "120px", fontSize: "20px", color: "#6b26d9", fontWeight: "700" }}
                  className="tech-purple"
                >
                  {investmentAmountLabel}
                </div>
              </div>
            </div>

            <div className="funding-group">
              <h5 className="funding-label">Investor Type Preference</h5>
              <div className="tech-row">
                {investorPreferenceLabels.length ? (
                  investorPreferenceLabels.map((style, index) => (
                    <div key={`investor-pref-${style}-${index}`} className="tech-chip">
                      {style}
                    </div>
                  ))
                ) : (
                  <div className="tech-chip">Not provided</div>
                )}
              </div>
            </div>

            <div className="funding-group">
              <h5 className="funding-label">Startup Revenue Status</h5>
              <div className="tech-chip">
                {revenueLabelValue}
              </div>
            </div>
          </div>

          {/* Previous Funding */}
          <div className="funding-card">
            <h3 className="funding-title">Previous Funding</h3>
            <p className="funding-sub">Historical funding rounds and investors</p>

            <div className="funding-group">
              <h5 className="funding-label">Investment Till Date</h5>
              <div
                style={{ minWidth: "120px", textAlign: "left", color: "#ffffff", fontSize: "20px", fontWeight: "700" }}
                className="tech-purple"
              >
                {raisedLabelValue}
              </div>
            </div>

            <div className="funding-group">
              <h5 className="funding-label">All Investments</h5>
              <div className="investor-list">
                {(display.funding.investorHistory || []).length
                  ? display.funding.investorHistory.map((investor, index) => (
                    <div key={`investor-${investor.name || index}-${index}`} className="investor-item">
                      <span className="investor-icon">
                        <svg xmlns="http://www.w3.org/2000/svg" width="26" height="25" viewBox="0 0 26 25" fill="none">
                          <path d="M8.6248 20.2558L13.224 17.3512L17.8232 20.294L16.6186 14.7906L20.6703 11.1216L15.3411 10.6247L13.224 5.42702L11.1069 10.5865L5.77769 11.0834L9.82935 14.7906L8.6248 20.2558ZM13.224 20.9437L7.16475 24.7656C6.89707 24.9439 6.61722 25.0204 6.32521 24.9949C6.0332 24.9694 5.77769 24.8675 5.55868 24.6891C5.33967 24.5108 5.16933 24.2881 5.04766 24.0211C4.92599 23.7541 4.90165 23.4544 4.97466 23.1222L6.58072 15.8989L1.21501 11.0451C0.971665 10.8158 0.819819 10.5544 0.759469 10.2609C0.69912 9.96738 0.717128 9.681 0.813492 9.40175C0.909855 9.1225 1.05586 8.89319 1.25151 8.71381C1.44716 8.53444 1.71483 8.41979 2.05454 8.36985L9.13582 7.72013L11.8734 0.917244C11.9951 0.611496 12.1839 0.382185 12.4399 0.229311C12.6959 0.0764367 12.9573 0 13.224 0C13.4907 0 13.752 0.0764367 14.008 0.229311C14.264 0.382185 14.4529 0.611496 14.5745 0.917244L17.3122 7.72013L24.3934 8.36985C24.7341 8.42081 25.0018 8.53546 25.1965 8.71381C25.3911 8.89217 25.5371 9.12148 25.6345 9.40175C25.7318 9.68202 25.7503 9.96891 25.69 10.2624C25.6296 10.5559 25.4773 10.8168 25.233 11.0451L19.8673 15.8989L21.4733 23.1222C21.5463 23.4534 21.522 23.753 21.4003 24.0211C21.2786 24.2891 21.1083 24.5118 20.8893 24.6891C20.6703 24.8665 20.4148 24.9684 20.1228 24.9949C19.8308 25.0214 19.5509 24.9449 19.2832 24.7656L13.224 20.9437Z" fill="#5DACFF" />
                        </svg>
                      </span>
                      <div className="investor-details">
                        <div className="investor-name">{investor.name || "Unnamed Investor"}</div>
                        {investor.type && <div className="investor-tag">{investor.type}</div>}
                      </div>
                    </div>
                  ))
                  : (
                    <div className="investor-item">
                      <span className="investor-icon">
                        <svg xmlns="http://www.w3.org/2000/svg" width="26" height="25" viewBox="0 0 26 25" fill="none">
                          <path d="M8.6248 20.2558L13.224 17.3512L17.8232 20.294L16.6186 14.7906L20.6703 11.1216L15.3411 10.6247L13.224 5.42702L11.1069 10.5865L5.77769 11.0834L9.82935 14.7906L8.6248 20.2558ZM13.224 20.9437L7.16475 24.7656C6.89707 24.9439 6.61722 25.0204 6.32521 24.9949C6.0332 24.9694 5.77769 24.8675 5.55868 24.6891C5.33967 24.5108 5.16933 24.2881 5.04766 24.0211C4.92599 23.7541 4.90165 23.4544 4.97466 23.1222L6.58072 15.8989L1.21501 11.0451C0.971665 10.8158 0.819819 10.5544 0.759469 10.2609C0.69912 9.96738 0.717128 9.681 0.813492 9.40175C0.909855 9.1225 1.05586 8.89319 1.25151 8.71381C1.44716 8.53444 1.71483 8.41979 2.05454 8.36985L9.13582 7.72013L11.8734 0.917244C11.9951 0.611496 12.1839 0.382185 12.4399 0.229311C12.6959 0.0764367 12.9573 0 13.224 0C13.4907 0 13.752 0.0764367 14.008 0.229311C14.264 0.382185 14.4529 0.611496 14.5745 0.917244L17.3122 7.72013L24.3934 8.36985C24.7341 8.42081 25.0018 8.53546 25.1965 8.71381C25.3911 8.89217 25.5371 9.12148 25.6345 9.40175C25.7318 9.68202 25.7503 9.96891 25.69 10.2624C25.6296 10.5559 25.4773 10.8168 25.233 11.0451L19.8673 15.8989L21.4733 23.1222C21.5463 23.4534 21.522 23.753 21.4003 24.0211C21.2786 24.2891 21.1083 24.5118 20.8893 24.6891C20.6703 24.8665 20.4148 24.9684 20.1228 24.9949C19.8308 25.0214 19.5509 24.9449 19.2832 24.7656L13.224 20.9437Z" fill="#5DACFF" />
                        </svg>
                      </span>
                      <div className="investor-details">
                        <div className="investor-name">No investors added yet</div>
                      </div>
                    </div>
                  )}
              </div>
            </div>
          </div>
        </div>

        <style>

          {`

.funding-section {
  display: flex;
  flex-direction: column;
  gap: 24px;
  margin: 40px 0;
  font-family: "Poppins", sans-serif;
  
}

.funding-card {
    background: transparent;
  border: 0;
  border-radius: 0;
  padding: 0;
  box-shadow: none;
  margin: 0;
}

.funding-title {
  color: #ffffff;
  font-size: 16px;
  font-weight: 700;
  margin: 0 0 4px 0;
}

.funding-sub {
  color: #9ea0aa;
  font-size: 13px;
  margin: 0 0 18px 0;
}

.funding-grid {
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  margin-bottom: 18px;
  gap: 30px;
}

.funding-group {
  margin-top: 18px;
}

.funding-label {
  font-size: 16px;
  font-weight: 700;
  color: #ffffff;
  margin-bottom: 10px;
}

.tech-row {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.tech-chip {
  border: 1px solid rgba(255, 255, 255, 0.25);
  border-radius: 999px;
  padding: 4px 12px;
  background: transparent;
  color: #ffffff;
  font-size: 12px;
  font-weight: 600;
  display: inline-block;
  white-space: nowrap;
 
  
}

.tech-chip.purple {
  background: rgba(138, 92, 255, 0.15);
  border-color: rgba(138, 92, 255, 0.5);
  color: #bda8ff;
}

.investor-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.investor-item {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  color: #ffffff;
  font-weight: 500;
  border-radius: 10px;
  padding: 12px 16px;
}

.investor-icon {
  color: #8a5cff;
  font-size: 18px;
}

.investor-details {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.investor-name {
  font-weight: 600;
  font-size: 14px;
}

.investor-tag {
  display: inline-block;
  background: rgba(138, 92, 255, 0.15);
  color: #c6b6ff;
  border-radius: 999px;
  padding: 4px 10px;
  font-size: 12px;
  font-weight: 600;
}

/* ---------- Responsive ---------- */
@media (max-width: 900px) {
  .funding-card {
    padding: 22px 20px;
  }

  .funding-grid {
    flex-direction: column;
    gap: 16px;
  }

  .tech-chip {
    font-size: 12.5px;
    padding: 6px 14px;
  }

  .investor-item {
    font-size: 13.5px;
  }
}

@media (max-width: 600px) {
  .funding-title {
    font-size: 16px;
  }
  .funding-sub {
    font-size: 12px;
  }
  .funding-label {
    font-size: 13px;
  }
}

`}</style>

      </div>
    );
  };

  const renderOverview = () => {
    const overviewText =
      display.overview ||
      "Add an overview to share your mission, customers, and unique value proposition.";
    const websiteHref =
      display.website && display.website.startsWith("http")
        ? display.website
        : display.website
          ? `https://${display.website}`
          : null;
    const websiteLabel = display.website || "Not provided";
    const yearFoundedLabel = display.yearFounded || "Not provided";
    const regionLabel = display.region || "Not provided";
    const countryLabel = display.country || "Not provided";
    const cityLabel = display.city || "Not provided";
    const collaboration = display.collaborationGoals.length
      ? display.collaborationGoals
      : [];
    const applicationSectors = display.techSectors.length
      ? display.techSectors
      : [];

    return (
      <div className="left-stack">
        <div className="block">
          <div className="block-head">
            <h5 style={{ fontSize: "24px", }}>Company Profile</h5>
          </div>
          <div className="block-body">
            <p style={{ color: "#94a3b8" }}>{overviewText}</p>

            <div className="link-grid">
              <div className="link-cell">
                <span className="link-label">Website</span>
                {websiteHref ? (
                  <a style={{ Fontweight: "300px" }} href={websiteHref} target="_blank" rel="noreferrer">
                    {websiteLabel}
                  </a>
                ) : (
                  <span style={{ color: "#A7ACB7" }} className="muted">
                    {websiteLabel}
                  </span>
                )}
              </div>
              <div className="link-cell">
                <span className="link-label">Year Founded</span>
                <span style={{ color: "#A7ACB7", fontWeight: "300px" }} className="muted">
                  {yearFoundedLabel}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="block">
          <div className="block-head">
            <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 32 29" fill="none"><path fill-rule="evenodd" clip-rule="evenodd" d="M16 2.71875C8.8203 2.71875 3 7.9934 3 14.5C3 21.0066 8.8203 26.2812 16 26.2812C23.1797 26.2812 29 21.0066 29 14.5C29 7.9934 23.1797 2.71875 16 2.71875ZM11.3958 5.44384C7.62022 7.02295 5 10.4842 5 14.5C5 20.0056 9.92487 24.4688 16 24.4688C21.7521 24.4688 26.473 20.4676 26.9588 15.3689L26.3443 14.812C26.1163 14.6053 25.9265 14.3668 25.7823 14.1054L24.3422 11.4952C24.1739 11.1901 23.7252 11.1241 23.459 11.3653C23.1757 11.622 22.7612 11.7194 22.376 11.6197L20.6788 11.1802C20.0342 11.0133 19.3653 11.3635 19.2027 11.9528C19.0812 12.3934 19.2784 12.8557 19.6953 13.1076L20.4776 13.5802C21.2652 14.0561 21.3756 15.0659 20.7062 15.6725L20.4394 15.9143C20.1581 16.1693 20 16.515 20 16.8756V17.372C20 17.8647 19.8523 18.3482 19.5725 18.7707L17.8197 21.4182C17.3112 22.1863 16.3953 22.6562 15.4069 22.6562C14.6299 22.6562 14 22.0854 14 21.3813V19.9657C14 18.854 13.2532 17.8543 12.1142 17.4414L11.242 17.1252C9.93303 16.6507 9.16524 15.4142 9.39701 14.154L9.40639 14.1029C9.46827 13.7665 9.59945 13.4436 9.7931 13.1511L9.91231 12.971C10.5646 11.9858 11.8299 11.4785 13.0731 11.7039L14.6436 11.9885C15.4098 12.1274 16.1654 11.7099 16.3801 11.029L16.658 10.1473C16.8563 9.51829 16.5322 8.85051 15.8866 8.55796L15 8.15625L14.8787 8.2662C14.3161 8.77606 13.553 9.0625 12.7574 9.0625H12.5162C12.1857 9.0625 11.868 9.18218 11.6343 9.39395C11.2563 9.73648 10.6776 9.82263 10.1995 9.606C9.55247 9.31282 9.31781 8.58253 9.68998 8.02039L11.3958 5.44384Z" fill="#60A5FA"></path></svg>
            <h5 style={{ marginRight: "675px", fontWeight: "300px" }}>Headquarter</h5>
            {/* <h5>Headquarter</h5> */}
          </div>
          <div className="block-body">
            <div className="geo-grid">
              <div className="geo-cell">
                {/* <span className="link-label">Region</span> */}
                <span
                  style={{
                    // width: "150px", lineHeight: "1.15",
                    // borderRadius: "22.519px",
                    // border: "2px solid rgb(41, 40, 40)",
                    // textAlign: "center",
                    // color:"#60A5FA",
                    // fontSize:"12px",
                    padding: "4px 12px",
                    width: "160px", lineHeight: "1.15",
                    borderRadius: "22.519px",
                    border: "2px solid rgb(41, 40, 40)",
                    textAlign: "center",
                    color: "#60A5FA", fontSize: "12px",
                  }}
                  className="chip"
                >
                  {regionLabel}
                </span>
              </div>
              <div className="geo-cell">
                {/* <span className="link-label">Country</span> */}
                <span
                  style={{
                    width: "160px", lineHeight: "1.15",
                    padding: "4px 12px",
                    borderRadius: "22.519px",
                    border: "2px solid rgb(41, 40, 40)",
                    textAlign: "center",
                    color: "#60A5FA", fontSize: "12px",
                  }}
                  className="chip"
                >
                  {countryLabel}
                </span>
              </div>
              <div className="geo-cell">
                {/* <span style={{marginLeft:"17px"}} className="link-label">City</span> */}
                <span
                  style={{
                    width: "160px", lineHeight: "1.15",
                    padding: "4px 12px",
                    borderRadius: "22.519px",
                    border: "2px solid rgb(41, 40, 40)",
                    textAlign: "center",
                    color: "#60A5FA", fontSize: "12px",
                  }}
                  className="chip"
                >
                  {cityLabel}
                </span>
              </div>
            </div>
          </div>
        </div>

        <style>{`/* Headquarter chips only */
.geo-grid {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.geo-cell {
  display: flex;
}

.geo-grid .chip {
  /* shrink to fit content */
  width: auto !important;
  max-width: 220px;
  white-space: nowrap;

  /* keep the pill look */
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 4px 10px;          /* slightly tighter than before */
  border-radius: 22.519px;
  border: 2px solid rgb(41, 40, 40);

  /* keep your blue styling here so inline styles are not needed */
  font-size: 12px;
  line-height: 1.15;
  color: #60A5FA;
}

/* optional, smaller pills on very small screens */
@media (max-width: 520px) {
  .geo-grid { gap: 8px; }
  .geo-grid .chip { padding: 3px 8px; font-size: 11.5px; }
}
`}</style>

        {/* {Add  new section} */}
        <div className="block">
          <div className="block-head">
            <img style={{ width: "18px", height: "18px" }} src={Appli} />
            <h5 style={{ marginRight: "635px", fontWeight: "300px" }} >Application Sector</h5>
          </div>
          <div className="block-body">
            {applicationSectors.length ? (
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "8px",


                }}
              >
                {applicationSectors.map((sector, index) => (
                  <div
                    key={`application-${sector}-${index}`}
                    className="chip"
                    style={{
                      width: "auto",
                      padding: "4px 12px",
                      borderRadius: "22.519px",
                      border: "2px solid rgb(41, 40, 40)",
                      textAlign: "center",
                      color: "#6B26D9", fontSize: "12px",
                      padding: "4px 12px",
                    }}
                  >
                    {sector}
                  </div>
                ))}
              </div>
            ) : (
              <span
                style={{
                  width: "160px", lineHeight: "1.15",
                  borderRadius: "22.519px",
                  border: "2px solid rgb(41, 40, 40)",
                  textAlign: "center",
                  color: "#A7ACB7",
                  padding: "4px 12px",
                }}
                className="chip"
              >
                Not provided
              </span>
            )}
          </div>
        </div>

        <div className="block">
          <div className="block-head">
            <img style={{ width: "18px", height: "18px" }} src={gollab} />
            <h5 style={{ marginRight: "625px", fontWeight: "300px" }}> Collaboration Goals</h5>
          </div>
          <div className="block-body">
            {collaboration.length ? (
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "8px",
                }}
              >
                {collaboration.map((goal, index) => (
                  <div
                    key={`collab-${goal}-${index}`}
                    className="chip"
                    style={{
                      width: "auto",
                      borderRadius: "22.519px",
                      border: "2px solid rgb(41, 40, 40)",
                      textAlign: "center",
                      color: "#4ADE80", fontSize: "12px",
                      padding: "4px 12px",
                    }}
                  >
                    {goal}
                  </div>
                ))}
              </div>
            ) : (
              <span
                style={{
                  width: "160px", lineHeight: "1.15",
                  borderRadius: "22.519px",
                  border: "2px solid rgb(41, 40, 40)",
                  textAlign: "center",
                  color: "#A7ACB7",
                  padding: "4px 12px",
                }}
                className="chip"
              >
                {cityLabel}
              </span>
            )}
          </div>
        </div>

        <div className="block">
          <div className="block-head">
            <h5>Technology & Use Cases</h5>
            {canEdit && (
              <button
                className="icon-btn"
                aria-label="edit"
                type="button"
                onClick={() => startEditing("technologyUseCases")}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 20h9" />
                  <path d="M16.5 3.5l4 4L7 21H3v-4z" />
                </svg>
              </button>
            )}
          </div>
          <div className="block-body">
            {editState.field === "technologyUseCases" ? (
              <div style={{ display: "grid", gap: "12px" }}>
                <textarea
                  className="obf-input team-textarea"
                  style={{ background: "#000", border: "2px solid #292828ff", color: "#fff" }}
                  rows={4}
                  value={editState.value}
                  onChange={onDraftChange}
                  disabled={saveStatus.saving}
                />
                {saveStatus.error && (
                  <p style={{ color: "#ff8e8e", marginTop: "8px" }}>{saveStatus.error}</p>
                )}
                <div
                  style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}
                >
                  <button
                    type="button"
                    className="obf-btn obf-btn-primary"
                    onClick={saveEditing}
                    disabled={saveStatus.saving}
                  >
                    {saveStatus.saving ? "Saving…" : "Save"}
                  </button>
                  <button
                    type="button"
                    className="obf-btn obf-btn-ghost"
                    onClick={cancelEditing}
                    disabled={saveStatus.saving}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <p style={{ color: "#94a3b8" }}>
                {display.technologyUseCases ||
                  "In what ways is your technology applied across various use cases?"}
              </p>
            )}
          </div>
        </div>

        <div className="block">
          <div className="block-head">
            <h5>Commercialization Pathway</h5>
            {canEdit && (
              <button
                className="icon-btn"
                aria-label="edit"
                type="button"
                onClick={() => startEditing("commercializationPathway")}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 20h9" />
                  <path d="M16.5 3.5l4 4L7 21H3v-4z" />
                </svg>
              </button>
            )}
          </div>
          <div className="block-body">
            {editState.field === "commercializationPathway" ? (
              <div style={{ display: "grid", gap: "12px" }}>
                <textarea
                  className="obf-input team-textarea"
                  style={{ background: "#000", border: "2px solid #292828ff", color: "#fff", fontFamily: "poppins, sans-serif" }}
                  rows={4}
                  value={editState.value}
                  onChange={onDraftChange}
                  disabled={saveStatus.saving}
                />
                {saveStatus.error && (
                  <p style={{ color: "#ff8e8e", marginTop: "8px" }}>{saveStatus.error}</p>
                )}
                <div
                  style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}
                >
                  <button
                    type="button"
                    className="obf-btn obf-btn-primary"
                    onClick={saveEditing}
                    disabled={saveStatus.saving}
                  >
                    {saveStatus.saving ? "Saving…" : "Save"}
                  </button>
                  <button
                    type="button"
                    className="obf-btn obf-btn-ghost"
                    onClick={cancelEditing}
                    disabled={saveStatus.saving}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <p style={{ color: "#94a3b8" }}>
                {display.commercializationPathway ||
                  "How does your idea move from concept to market?"}
              </p>
            )}
          </div>
        </div>

        <div className="block">
          <div className="block-head">
            <h5>Value Proposition</h5>
            {canEdit && (
              <button
                className="icon-btn"
                aria-label="edit"
                type="button"
                onClick={() => startEditing("valueProposition")}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 20h9" />
                  <path d="M16.5 3.5l4 4L7 21H3v-4z" />
                </svg>
              </button>
            )}
          </div>
          <div className="block-body">
            {editState.field === "valueProposition" ? (
              <div style={{ display: "grid", gap: "12px" }}>
                <textarea
                  className="obf-input team-textarea"
                  style={{ background: "#000", border: "2px solid #292828ff", color: "#fff" }}
                  rows={4}
                  value={editState.value}
                  onChange={onDraftChange}
                  disabled={saveStatus.saving}
                />
                {saveStatus.error && (
                  <p style={{ color: "#ff8e8e", marginTop: "8px" }}>{saveStatus.error}</p>
                )}
                <div
                  style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}
                >
                  <button
                    type="button"
                    className="obf-btn obf-btn-primary"
                    onClick={saveEditing}
                    disabled={saveStatus.saving}
                  >
                    {saveStatus.saving ? "Saving…" : "Save"}
                  </button>
                  <button
                    type="button"
                    className="obf-btn obf-btn-ghost"
                    onClick={cancelEditing}
                    disabled={saveStatus.saving}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <p style={{ color: "#94a3b8" }}>
                {display.valueProposition ||
                  "How does your technology create value for its users?"}
              </p>
            )}
          </div>
        </div>
      </div>
    );
  };

  const renderContent = () => {
    if (activeTab === "Overview") return renderOverview();
    if (activeTab === "Technology") return renderTechnology();
    if (activeTab === "Funding") return renderFunding();
    // Team
    const founders = Array.isArray(display.founders) ? display.founders : [];
    const isEditingFounders = foundersEditor.isOpen;

    const formatRole = (role, index) => {
      const trimmed = typeof role === "string" ? role.trim() : "";
      if (trimmed) {
        return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
      }
      return index === 0 ? "Founder" : "Co-Founder";
    };
    const renderAvatar = (altText, src) => (
      <div style={{ position: "absolute" }} className="team-avatar">
        <img src={src || founderImage} alt={altText} className="company-logo" />
      </div>
    );

    const renderFoundersEditorContent = () => (
      <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
        {foundersEditor.error && (
          <p style={{ color: "#ff8e8e", margin: 0 }}>{foundersEditor.error}</p>
        )}
        {foundersEditor.drafts.map((founder, index) => {
          const previewSrc =
            foundersEditor.previews[index] ||
            founder.imageUrl ||
            founderImage;
          const isExisting = index < foundersEditor.initialCount;
          const canRemove =
            index >= foundersEditor.initialCount &&
            (foundersEditor.initialCount === 0
              ? foundersEditor.drafts.length > 1
              : foundersEditor.drafts.length > foundersEditor.initialCount);
          return (
            <div
              key={`founder-edit-${index}`}
              style={{
                display: "grid",
                gap: "16px",
                padding: "16px",
                border: "1px solid #1f1f24",
                borderRadius: "12px",
                background: "#10121a",
              }}
            >
              <div style={{ display: "flex", flexWrap: "wrap", gap: "16px" }}>
                <div style={{ flex: "1 1 220px", minWidth: "220px" }}>
                  <label style={{ display: "block", color: "#A7ACB7", fontSize: "12px", marginBottom: "6px" }}>
                    Full Name
                  </label>
                  <input
                    className="obf-input"
                    placeholder="Founder name"
                    value={founder.name}
                    onChange={(event) =>
                      updateFounderDraft(index, "name", event.target.value)
                    }
                    disabled={foundersEditor.saving}
                  />
                </div>
                <div style={{ flex: "1 1 220px", minWidth: "220px" }}>
                  <label style={{ display: "block", color: "#A7ACB7", fontSize: "12px", marginBottom: "6px" }}>
                    Role / Title
                  </label>
                  <input
                    className="obf-input"
                    placeholder="Role"
                    value={founder.role}
                    onChange={(event) =>
                      updateFounderDraft(index, "role", event.target.value)
                    }
                    disabled={foundersEditor.saving}
                  />
                </div>
                <div style={{ flex: "1 1 200px", minWidth: "200px" }}>
                  <label style={{ display: "block", color: "#A7ACB7", fontSize: "12px", marginBottom: "6px" }}>
                    Founder Photo
                  </label>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "12px",
                      flexWrap: "wrap",
                    }}
                  >
                    <div
                      style={{
                        width: "68px",
                        height: "68px",
                        borderRadius: "50%",
                        overflow: "hidden",
                        background: "#191b23",
                        border: "1px solid #2a2d35",
                        flexShrink: 0,
                      }}
                    >
                      <img
                        src={previewSrc}
                        alt={`${founder.name || `Founder ${index + 1}`} preview`}
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                      />
                    </div>
                    <label
                      style={{
                        cursor: foundersEditor.saving ? "not-allowed" : "pointer",
                        color: "#6b26d9",
                        fontSize: "13px",
                        fontWeight: 600,
                      }}
                    >
                      Upload
                      <input
                        type="file"
                        accept="image/*"
                        style={{ display: "none" }}
                        onChange={(event) =>
                          updateFounderFile(
                            index,
                            event.target.files && event.target.files[0]
                              ? event.target.files[0]
                              : null
                          )
                        }
                        disabled={foundersEditor.saving}
                      />
                    </label>
                    {isExisting && (
                      <span style={{ color: "#555b69", fontSize: "12px" }}>
                        Existing photo keeps unless replaced.
                      </span>
                    )}
                  </div>
                </div>
              </div>
              {canRemove && (
                <div>
                  <button
                    type="button"
                    className="obf-btn obf-btn-ghost"
                    style={{ color: "#ff8e8e" }}
                    onClick={() => removeFounderDraft(index)}
                    disabled={foundersEditor.saving}
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>
          );
        })}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "12px",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <button
            type="button"
            className="obf-btn obf-btn-ghost"
            onClick={addFounderDraft}
            disabled={foundersEditor.saving}
          >
            + Add Founder
          </button>
          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
            <button
              type="button"
              className="obf-btn obf-btn-ghost"
              onClick={closeFoundersEditor}
              disabled={foundersEditor.saving}
            >
              Cancel
            </button>
            <button
              type="button"
              className="obf-btn obf-btn-primary"
              onClick={saveFounderEdits}
              disabled={foundersEditor.saving}
            >
              {foundersEditor.saving ? "Saving…" : "Save Founders"}
            </button>
          </div>
        </div>
      </div>
    );

    return (
      <div className="left-stack">
        <div className="block">
          <div className="block-head">
            <h5>Team & Advisors</h5>
            {canEdit && !isEditingFounders && (
              <button
                className="icon-btn"
                aria-label="edit founders"
                type="button"
                onClick={openFoundersEditor}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 20h9" />
                  <path d="M16.5 3.5l4 4L7 21H3v-4z" />
                </svg>
              </button>
            )}
          </div>

          <div className="block-body team-section">
            <p className="team-subtitle">Founders</p>

            {isEditingFounders ? (
              renderFoundersEditorContent()
            ) : founders.length === 0 ? (
              <div style={{ marginTop: "-10px" }} className="team-card">
                {renderAvatar("Founders placeholder", "")}
                <div className="team-info">
                  <div style={{ marginLeft: "85px" }} className="team-header">
                    <div>
                      <h4 style={{ marginTop: "10px", fontSize: "18px" }} className="team-name">Add your founding team</h4>
                      <p style={{ marginTop: "-20px", fontSize: "14px", fontFamily: "Poppins", color: "#6b26d9" }} className="team-role">
                        Founder
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              founders.map((founder, index) => {
                const name = founder?.name || `Founder ${index + 1}`;
                const roleLabel = formatRole(founder?.role, index);
                return (
                  <div key={`${name}-${index}`} style={{ marginTop: "-10px" }} className="team-card">
                    {renderAvatar(`${name} avatar`, founder?.imageUrl)}
                    <div className="team-info">
                      <div style={{ marginLeft: "85px" }} className="team-header">
                        <div>
                          <h4 style={{ marginTop: "10px", fontSize: "18px" }} className="team-name">{name}</h4>
                          <p style={{ marginTop: "-20px", fontSize: "14px", fontFamily: "Poppins", color: "#6b26d9" }} className="team-role">
                            {roleLabel}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    );
  };

  const locationLabel = display.location || "Not provided";
  const employeesLabel = display.employeesLabel || "Not provided";
  const displayStageSelections = Array.isArray(display.funding.currentStages)
    ? display.funding.currentStages
    : Array.isArray(display.funding.interestedStages)
      ? display.funding.interestedStages
      : [display.funding.stage].filter(Boolean);
  const stageLabel =
    display.stageLabel ||
    (displayStageSelections.length ? displayStageSelections.join(", ") : "") ||
    "Not provided";
  const currentlySeekingLabel =
    display.funding.currentlySeeking ||
    (Array.isArray(display.funding.seekingRanges) && display.funding.seekingRanges.length
      ? display.funding.seekingRanges.join(", ")
      : "") ||
    display.funding.fundingAmount ||
    "Not provided";
  const formatStatusLabel = (value) => {
    const trimmed = (value || "").trim();
    if (!trimmed) return "";
    return trimmed.charAt(0).toUpperCase() + trimmed.slice(1).toLowerCase();
  };
  const normalizedApprovalStatus = (display.approvalStatus || "").toLowerCase();
  const isApprovedStatus = ["approved", "active", "verified", "accepted"].includes(normalizedApprovalStatus);
  const isRejectedStatus = ["rejected", "declined"].includes(normalizedApprovalStatus);
  const approvalStatusLabel =
    formatStatusLabel(display.approvalStatus) ||
    (isApprovedStatus ? "Approved" : isRejectedStatus ? "Rejected" : "");
  const approvalIcon = isApprovedStatus
    ? (
      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 13 13" fill="none">
        <path d="M11.6849 7.22265C11.7585 6.85046 12.2285 6.50802 12.2285 6.11426C12.2285 5.7205 11.7585 5.37806 11.6849 5.00587C11.609 4.62239 11.9108 4.12661 11.7645 3.77382C11.6156 3.41483 11.0503 3.27832 10.8366 2.95922C10.6214 2.63773 10.7103 2.06344 10.4377 1.79081C10.1651 1.51819 9.59079 1.60713 9.26929 1.39189C8.9502 1.17827 8.81368 0.612872 8.45469 0.463981C8.10191 0.317728 7.60613 0.619487 7.22265 0.543609C6.85046 0.469969 6.50802 0 6.11426 0C5.7205 0 5.37806 0.469983 5.00587 0.543609C4.62239 0.619487 4.12662 0.317742 3.77382 0.463981C3.41483 0.612886 3.27832 1.17827 2.95922 1.39189C2.63775 1.60714 2.06344 1.51819 1.79081 1.79081C1.51819 2.06343 1.60713 2.63773 1.39189 2.95922C1.17827 3.27832 0.612872 3.41483 0.463981 3.77382C0.317728 4.12661 0.619487 4.62239 0.543609 5.00587C0.469969 5.37805 0 5.7205 0 6.11426C0 6.50802 0.469983 6.85046 0.543609 7.22265C0.619487 7.60613 0.317742 8.10189 0.463981 8.45469C0.612886 8.81368 1.17827 8.9502 1.39189 9.26929C1.60714 9.59079 1.51819 10.1651 1.79081 10.4377C2.06343 10.7103 2.63773 10.6214 2.95922 10.8366C3.27832 11.0503 3.41483 11.6156 3.77382 11.7645C4.12661 11.9108 4.62239 11.609 5.00587 11.6849C5.37805 11.7585 5.7205 12.2285 6.11426 12.2285C6.50802 12.2285 6.85046 11.7585 7.22265 11.6849C7.60613 11.609 8.10189 11.9108 8.45469 11.7645C8.81368 11.6156 8.9502 11.0503 9.26929 10.8366C9.59077 10.6214 10.1651 10.7103 10.4377 10.4377C10.7103 10.1651 10.6214 9.59079 10.8366 9.26929C11.0503 8.9502 11.6156 8.81368 11.7645 8.45469C11.9108 8.10189 11.609 7.60612 11.6849 7.22265ZM6.11426 10.6243C3.62344 10.6243 1.60422 8.60508 1.60422 6.11426C1.60422 3.62344 3.62344 1.60422 6.11426 1.60422C8.60508 1.60422 10.6243 3.62344 10.6243 6.11426C10.6243 8.60508 8.60508 10.6243 6.11426 10.6243Z" fill="#00BFFF" />
        <path d="M5.60132 8.25566C5.44458 8.25566 5.28783 8.19586 5.16824 8.07627L3.71553 6.62356C3.47633 6.38438 3.47633 5.99658 3.71553 5.75738C3.95471 5.51818 4.34253 5.51818 4.58171 5.75738L5.60132 6.77699L7.64717 4.73116C7.88635 4.49196 8.27417 4.49196 8.51335 4.73116C8.75254 4.97034 8.75254 5.35814 8.51335 5.59734L6.03442 8.07627C5.91483 8.19586 5.75807 8.25566 5.60132 8.25566Z" fill="#00BFFF" />
      </svg>
    )
    : isRejectedStatus
      ? (
        <svg
          width="18"
          height="18"
          viewBox="0 0 20 20"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="m6.17 6.17 7.66 7.66M13.83 6.17l-7.66 7.66"
            stroke="#ff5c5c"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <circle
            cx="10"
            cy="10"
            r="8.333"
            stroke="#ff5c5c"
            strokeWidth="1.4"
          />
        </svg>
      )
      : null;
  const approvalIndicator = approvalIcon ? (
    <span
      className="company-status-icon"
      style={{
        marginLeft: "5px", marginTop: "-15px",
        display: "inline-flex",
        alignItems: "center",
        verticalAlign: "middle",
      }}
      title={approvalStatusLabel ? `Status: ${approvalStatusLabel}` : undefined}
      aria-label={approvalStatusLabel ? `Profile status ${approvalStatusLabel}` : undefined}
    >
      {approvalIcon}
    </span>
  ) : null;
  const summaryDescription =
    display.headline ||
    display.overview ||
    "Add a short description to tell others about your focus.";
  const logoSrc = display.logoUrl || nexusLogo;
  const profileAvatarBase = display.avatarUrl || founderImage;
  const profileAvatar = profileEditor.isOpen
    ? (profileEditor.avatarPreview || profileAvatarBase)
    : profileAvatarBase;
  const profileName =
    display.contactName || display.name || "Complete your profile";
  const profileHandleRaw = display.handle || "";
  const profileHandle = profileHandleRaw
    ? profileHandleRaw.startsWith("@")
      ? profileHandleRaw
      : `@${profileHandleRaw}`
    : "";
  const profileBio = display.cardOverview || "";
  const trimmedProfileBio = profileBio.trim();
  const shouldTruncateBio = trimmedProfileBio.length > OVERVIEW_PREVIEW_LIMIT;
  const displayProfileBio = useMemo(() => {
    if (!shouldTruncateBio || isOverviewExpanded) {
      return trimmedProfileBio;
    }
    const slice = trimmedProfileBio.slice(0, OVERVIEW_PREVIEW_LIMIT);
    const boundary = slice.lastIndexOf(" ");
    const safeSlice =
      boundary > OVERVIEW_PREVIEW_LIMIT * 0.6 ? slice.slice(0, boundary) : slice;
    return `${safeSlice.trim()}...`;
  }, [trimmedProfileBio, shouldTruncateBio, isOverviewExpanded]);
  const showStatusMessage =
    status.loading || (status.error && !display.hasProfile);
  const statusMessage = status.loading ? "Loading profile…" : status.error;

  useEffect(() => {
    setOverviewExpanded(false);
  }, [trimmedProfileBio, profileEditor.isOpen]);

  useEffect(() => {
    return () => {
      revokePreviewUrls(foundersEditor.previews);
    };
  }, [foundersEditor.previews]);

  const buildStartupFormData = (source, overrides = {}) => {
    const data = { ...(source || {}), ...overrides };
    const formData = new FormData();

    const append = (key, value) => {
      if (value === undefined || value === null) return;
      formData.append(key, String(value));
    };

    const appendArray = (key, values) => {
      let list = values;
      if (!Array.isArray(list)) {
        if (typeof list === "string") {
          list = [list];
        } else {
          return;
        }
      }
      list.forEach((value) => {
        if (value !== undefined && value !== null) {
          formData.append(key, String(value));
        }
      });
    };

    const normalizeJson = (value, fallback) => {
      if (value === undefined || value === null) return fallback;
      if (typeof value === "string") {
        try {
          return JSON.parse(value);
        } catch {
          return fallback;
        }
      }
      return value;
    };

    const appendJson = (key, value) => {
      if (value === undefined || value === null) return;
      try {
        formData.append(key, JSON.stringify(value));
      } catch {
        formData.append(key, JSON.stringify(null));
      }
    };

    append("representative_first_name", data.representative_first_name ?? "");
    append("representative_last_name", data.representative_last_name ?? "");
    append("representative_email", data.representative_email ?? "");
    append("startup_name", data.startup_name ?? "");
    append("one_line_intro", data.one_line_intro ?? "");
    append("profile_overview", data.profile_overview ?? "");
    append("technology_differentiation", data.technology_differentiation ?? "");
    append("technology_use_cases", data.technology_use_cases ?? "");
    append("commercialization_pathway", data.commercialization_pathway ?? "");
    append("value_proposition", data.value_proposition ?? "");
    append("year_founded", data.year_founded ?? "");
    append("website_url", data.website_url ?? "");
    append("headquarter_region", data.headquarter_region ?? "");
    append("headquarter_country", data.headquarter_country ?? "");
    append("headquarter_city", data.headquarter_city ?? "");

    appendArray("technology_sectors", data.technology_sectors ?? []);
    appendJson(
      "technology_focus_json",
      normalizeJson(data.technology_focus, [])
    );
    appendJson(
      "technology_taxonomy_json",
      normalizeJson(data.technology_taxonomy, [])
    );

    const currentStageValues = Array.isArray(data.current_stage)
      ? data.current_stage
      : Array.isArray(data.current_stages)
        ? data.current_stages
        : Array.isArray(data.currentStages)
          ? data.currentStages
          : [data.current_stage ?? data.current_stages ?? data.currentStages].filter(
            (value) => value !== undefined && value !== null && String(value).trim() !== ""
          );
    appendArray("current_stage", currentStageValues);
    appendArray("investment_style", data.investment_style ?? []);
    append("revenue_status", data.revenue_status ?? "");
    append(
      "currently_raising",
      (typeof data.currently_raising === "boolean"
        ? data.currently_raising
        : String(data.currently_raising || "").toLowerCase() === "true")
        ? "true"
        : "false"
    );
    append("currently_seeking", data.currently_seeking ?? "");
    append("funding_raised_till_date", data.funding_raised_till_date ?? "");

    append("number_of_founders", data.number_of_founders ?? "");
    appendJson("founders_json", normalizeJson(data.founders, []));
    append("key_advisors", data.key_advisors ?? "");
    append("number_of_employees", data.number_of_employees ?? "");
    appendArray("collaboration_goals", data.collaboration_goals ?? []);
    append("linkedin_verification_url", data.linkedin_verification_url ?? "");

    return formData;
  };

  const buildInvestorFormData = (source, overrides = {}) => {
    const data = { ...(source || {}), ...overrides };
    const formData = new FormData();

    const append = (key, value) => {
      if (value === undefined || value === null) return;
      formData.append(key, String(value));
    };

    const appendArray = (key, values) => {
      let list = values;
      if (!Array.isArray(list)) {
        if (typeof list === "string") {
          list = [list];
        } else {
          return;
        }
      }
      list.forEach((value) => {
        if (value !== undefined && value !== null) {
          formData.append(key, String(value));
        }
      });
    };

    const normalizeJson = (value, fallback) => {
      if (value === undefined || value === null) return fallback;
      if (typeof value === "string") {
        try {
          return JSON.parse(value);
        } catch {
          return fallback;
        }
      }
      return value;
    };

    const appendJson = (key, value) => {
      if (value === undefined || value === null) return;
      try {
        formData.append(key, JSON.stringify(value));
      } catch {
        formData.append(key, JSON.stringify(null));
      }
    };

    append("representative_first_name", data.representative_first_name ?? "");
    append("representative_last_name", data.representative_last_name ?? "");
    append("representative_email", data.representative_email ?? "");
    append("investor_type", data.investor_type ?? "");
    append("investor_name", data.investor_name ?? "");
    append("one_line_intro", data.one_line_intro ?? "");
    append("profile_overview", data.profile_overview ?? "");
    append("technology_differentiation", data.technology_differentiation ?? "");
    append("technology_use_cases", data.technology_use_cases ?? "");
    append("commercialization_pathway", data.commercialization_pathway ?? "");
    append("value_proposition", data.value_proposition ?? "");
    append("year_founded", data.year_founded ?? "");
    append("website_url", data.website_url ?? "");
    append("headquarter_region", data.headquarter_region ?? "");
    append("headquarter_country", data.headquarter_country ?? "");
    append("headquarter_city", data.headquarter_city ?? "");

    appendArray("technology_sectors", data.technology_sectors ?? []);
    appendJson(
      "technology_focus_json",
      normalizeJson(data.technology_focus, [])
    );
    appendJson(
      "technology_taxonomy_json",
      normalizeJson(data.technology_taxonomy, [])
    );

    appendArray("interested_stages", data.interested_stages ?? []);
    appendArray("investment_style", data.investment_style ?? []);
    appendArray("interested_revenue_status", data.interested_revenue_status ?? []);
    append(
      "currently_investing",
      (typeof data.currently_investing === "boolean"
        ? data.currently_investing
        : String(data.currently_investing || "").toLowerCase() === "true")
        ? "true"
        : "false"
    );
    append("funding_amount", data.funding_amount ?? "");
    append("startups_funded_till_date", data.startups_funded_till_date ?? "");

    appendArray(
      "preferred_num_founders",
      Array.isArray(data.preferred_num_founders)
        ? data.preferred_num_founders
        : [data.preferred_num_founders].filter(
          (value) =>
            value !== undefined &&
            value !== null &&
            String(value).trim() !== ""
        )
    );
    appendArray("preferred_num_employees", data.preferred_num_employees ?? []);
    appendArray("collaboration_goals", data.collaboration_goals ?? []);
    append("linkedin_verification_url", data.linkedin_verification_url ?? "");

    return formData;
  };

  const startEditing = (field) => {
    if (!canEdit || !field) return;
    const currentValue =
      field === "commercializationPathway"
        ? display.commercializationPathway
        : field === "technologyDifferentiation"
          ? display.technologyDifferentiation
          : field === "technologyUseCases"
            ? display.technologyUseCases
            : display.valueProposition;
    setEditState({ field, value: currentValue });
    setSaveStatus({ saving: false, error: null });
  };

  const cancelEditing = () => {
    setEditState({ field: null, value: "" });
    setSaveStatus({ saving: false, error: null });
  };

  const onDraftChange = (event) => {
    const { value } = event.target;
    setEditState((prev) => ({ ...prev, value }));
  };

  const attachExistingFile = async (formData, fieldName, url) => {
    if (!url || !formData || formData.has(fieldName)) return;
    try {
      const response = await fetch(url);
      if (!response.ok) return;
      const blob = await response.blob();
      const urlPath = url.split("?")[0];
      const parts = urlPath.split("/");
      const lastPart = parts[parts.length - 1] || fieldName;
      const fileName = lastPart.includes(".") ? lastPart : `${fieldName}`;
      const file = new File([blob], fileName, { type: blob.type || "application/octet-stream" });
      formData.append(fieldName, file);
    } catch {
      // ignore fetch issues for existing assets
    }
  };

  const persistProfileOverrides = async (overrides = {}) => {
    if (!profileData) return;
    const effectiveType = profileType || "startup";
    const mergedData = { ...(profileData || {}), ...overrides };

    if (effectiveType === "investor") {
      const formData = buildInvestorFormData(profileData, overrides);
      await attachExistingFile(formData, "logo", profileData?.logo_url);
      await attachExistingFile(formData, "one_pager", profileData?.one_pager_url);
      await updateInvestorOverviewFields(formData);
    } else {
      const formData = buildStartupFormData(profileData, overrides);
      await attachExistingFile(formData, "logo", profileData?.logo_url);
      await attachExistingFile(formData, "pitch_deck", profileData?.pitch_deck_url);
      await updateStartupOverviewFields(formData);
    }

    setProfileData(mergedData);
  };

  const saveEditing = async () => {
    if (!canEdit || !editState.field) return;
    if (!profileData) return;
    const trimmedValue = editState.value.trim();
    let payloadKey = null;
    if (editState.field === "commercializationPathway") {
      payloadKey = "commercialization_pathway";
    } else if (editState.field === "technologyDifferentiation") {
      payloadKey = "technology_differentiation";
    } else if (editState.field === "valueProposition") {
      payloadKey = "value_proposition";
    } else if (editState.field === "technologyUseCases") {
      payloadKey = "technology_use_cases";
    }
    if (!payloadKey) return;
    const overrides = { [payloadKey]: trimmedValue };

    setSaveStatus({ saving: true, error: null });
    try {
      await persistProfileOverrides(overrides);
      setEditState({ field: null, value: "" });
      setSaveStatus({ saving: false, error: null });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to save changes.";
      setSaveStatus({ saving: false, error: message });
    }
  };

  const openProfileEditor = () => {
    if (!canEdit) return;
    const userMeta = user?.user_metadata ?? {};
    const baseAvatar = display.avatarUrl || founderImage;
    setProfileEditor({
      isOpen: true,
      firstName: userMeta.first_name ?? "",
      lastName: userMeta.last_name ?? "",
      userName: userMeta.user_name ?? "",
      avatarPreview: baseAvatar,
      avatarData: null,
      avatarFile: null,
      overview: userMeta.bio ?? display.cardOverview ?? "",
    });
    if (avatarInputRef.current) {
      avatarInputRef.current.value = "";
    }
    setProfileEditorStatus({ saving: false, error: null });
  };

  const cancelProfileEditor = () => {
    if (avatarInputRef.current) {
      avatarInputRef.current.value = "";
    }
    setProfileEditor({
      isOpen: false,
      firstName: "",
      lastName: "",
      userName: "",
      avatarPreview: "",
      avatarData: null,
      avatarFile: null,
      overview: "",
    });
    setProfileEditorStatus({ saving: false, error: null });
  };

  const onProfileEditorChange = (field) => (event) => {
    const { value } = event.target;
    setProfileEditor((prev) => ({ ...prev, [field]: value }));
  };

  const onAvatarFileChange = (event) => {
    const input = event.target;
    const file = input.files?.[0];
    if (!file) {
      input.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      if (!result) return;
      setProfileEditor((prev) => ({
        ...prev,
        avatarPreview: result,
        avatarData: result,
        avatarFile: file,
      }));
    };
    reader.readAsDataURL(file);
    input.value = "";
  };

  const saveProfileEditor = async () => {
    if (!canEdit || !profileEditor.isOpen || profileEditorStatus.saving) return;

    const userMeta = session?.user?.user_metadata ?? {};
    const trimmedFirst = profileEditor.firstName.trim();
    const trimmedLast = profileEditor.lastName.trim();
    const trimmedHandle = profileEditor.userName.trim();
    const overviewValue = profileEditor.overview.trim();

    const metadataUpdates = {};
    if (trimmedFirst !== (userMeta.first_name ?? "")) {
      metadataUpdates.first_name = trimmedFirst;
    }
    if (trimmedLast !== (userMeta.last_name ?? "")) {
      metadataUpdates.last_name = trimmedLast;
    }
    if (trimmedHandle !== (userMeta.user_name ?? "")) {
      metadataUpdates.user_name = trimmedHandle;
    }
    let avatarFile = profileEditor.avatarFile;
    if (!avatarFile && typeof profileEditor.avatarPreview === "string" &&
      profileEditor.avatarPreview.startsWith("data:")) {
      const fallbackName = `avatar-${session?.user?.id ?? "user"}.png`;
      avatarFile = dataUrlToFile(profileEditor.avatarPreview, fallbackName);
    }

    if (avatarFile) {
      try {
        const uploadResult = await uploadAvatarImage(avatarFile);
        if (uploadResult?.avatarUrl) {
          metadataUpdates.avatar_url = uploadResult.avatarUrl;
        }
      } catch (error) {
        setProfileEditorStatus({
          saving: false,
          error: error instanceof Error ? error.message : "Failed to upload avatar.",
        });
        return;
      }
    }

    const currentBio = userMeta.bio ?? "";
    const overviewChanged = overviewValue !== currentBio;
    if (overviewChanged) {
      metadataUpdates.bio = overviewValue;
    }

    if (!Object.keys(metadataUpdates).length) {
      cancelProfileEditor();
      return;
    }

    setProfileEditorStatus({ saving: true, error: null });
    try {
      if (Object.keys(metadataUpdates).length) {
        const response = await updateUserMetadata(metadataUpdates);
        if (session) {
          const updatedUser = response?.user
            ? response.user
            : {
              ...(session.user || {}),
              user_metadata: {
                ...(session.user?.user_metadata ?? {}),
                ...metadataUpdates,
              },
            };
          const nextSession = {
            ...session,
            user: updatedUser,
          };
          signIn(nextSession, { remember: Boolean(session?.refresh_token) });
        }
        try {
          await refreshSession();
        } catch (error) {
          // ignore refresh errors
        }
      }

      cancelProfileEditor();
      setProfileEditorStatus({ saving: false, error: null });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to save profile.";
      setProfileEditorStatus({ saving: false, error: message });
    } finally {
      if (avatarInputRef.current) {
        avatarInputRef.current.value = "";
      }
    }
  };

  // Add the new code Investor name call
  const headerName =
    profileType === "investor"
      ? (profileData?.investor_name?.trim() ||
        profileData?.investorName?.trim() ||
        display.name ||
        "Add your organization")
      : (display.name || "Add your organization");

  const hand = () => {
    navigate('/userdashboard');
  };




  return (
    <div className="company-profile-wrap">
      {showStatusMessage && (
        <div
          style={{
            marginBottom: "16px",
            color: status.loading ? "#A7ACB7" : "#ff8e8e",
          }}
        >
          {statusMessage}
        </div>
      )}
      {/* top row */}
      {!isAdminPreview && (
        <div className="top-section">
          <div className="company-card">
            <div className="company-header">
              <img src={logoSrc} alt={`${headerName} logo`} className="company-logo" />
              <div className="company-info">
                <h2 className="company-name">{headerName} {approvalIndicator}
                </h2>

                <div className="company-meta">
                  {/* Location */}
                  <span className="meta-item">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 32 29" fill="none">
                      <path fill-rule="evenodd" clip-rule="evenodd" d="M16 2.71875C8.8203 2.71875 3 7.9934 3 14.5C3 21.0066 8.8203 26.2812 16 26.2812C23.1797 26.2812 29 21.0066 29 14.5C29 7.9934 23.1797 2.71875 16 2.71875ZM11.3958 5.44384C7.62022 7.02295 5 10.4842 5 14.5C5 20.0056 9.92487 24.4688 16 24.4688C21.7521 24.4688 26.473 20.4676 26.9588 15.3689L26.3443 14.812C26.1163 14.6053 25.9265 14.3668 25.7823 14.1054L24.3422 11.4952C24.1739 11.1901 23.7252 11.1241 23.459 11.3653C23.1757 11.622 22.7612 11.7194 22.376 11.6197L20.6788 11.1802C20.0342 11.0133 19.3653 11.3635 19.2027 11.9528C19.0812 12.3934 19.2784 12.8557 19.6953 13.1076L20.4776 13.5802C21.2652 14.0561 21.3756 15.0659 20.7062 15.6725L20.4394 15.9143C20.1581 16.1693 20 16.515 20 16.8756V17.372C20 17.8647 19.8523 18.3482 19.5725 18.7707L17.8197 21.4182C17.3112 22.1863 16.3953 22.6562 15.4069 22.6562C14.6299 22.6562 14 22.0854 14 21.3813V19.9657C14 18.854 13.2532 17.8543 12.1142 17.4414L11.242 17.1252C9.93303 16.6507 9.16524 15.4142 9.39701 14.154L9.40639 14.1029C9.46827 13.7665 9.59945 13.4436 9.7931 13.1511L9.91231 12.971C10.5646 11.9858 11.8299 11.4785 13.0731 11.7039L14.6436 11.9885C15.4098 12.1274 16.1654 11.7099 16.3801 11.029L16.658 10.1473C16.8563 9.51829 16.5322 8.85051 15.8866 8.55796L15 8.15625L14.8787 8.2662C14.3161 8.77606 13.553 9.0625 12.7574 9.0625H12.5162C12.1857 9.0625 11.868 9.18218 11.6343 9.39395C11.2563 9.73648 10.6776 9.82263 10.1995 9.606C9.55247 9.31282 9.31781 8.58253 9.68998 8.02039L11.3958 5.44384Z" fill="#6B2BD8" />
                    </svg>
                    {locationLabel}
                  </span>

                  {/* Employees */}
                  <span className="meta-item">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 31 28" fill="none">
                      <path fill-rule="evenodd" clip-rule="evenodd" d="M10.6563 7.875C10.6563 5.45875 12.8249 3.5 15.5 3.5C18.1751 3.5 20.3438 5.45875 20.3438 7.875C20.3438 10.2912 18.1751 12.25 15.5 12.25C12.8249 12.25 10.6563 10.2912 10.6563 7.875Z" fill="#6B2BD8" />
                      <path fill-rule="evenodd" clip-rule="evenodd" d="M20.3438 11.375C20.3438 9.442 22.0786 7.875 24.2188 7.875C26.3589 7.875 28.0938 9.442 28.0938 11.375C28.0938 13.308 26.3589 14.875 24.2188 14.875C22.0786 14.875 20.3438 13.308 20.3438 11.375Z" fill="#6B2BD8" />
                      <path fill-rule="evenodd" clip-rule="evenodd" d="M2.90625 11.375C2.90625 9.442 4.64115 7.875 6.78125 7.875C8.92135 7.875 10.6563 9.442 10.6563 11.375C10.6563 13.308 8.92135 14.875 6.78125 14.875C4.64115 14.875 2.90625 13.308 2.90625 11.375Z" fill="#6B2BD8" />
                      <path fill-rule="evenodd" clip-rule="evenodd" d="M8.15024 17.6371C9.69762 15.4518 12.4108 14 15.5 14C18.5896 14 21.3031 15.4522 22.8503 17.6379C23.92 19.149 24.3828 20.9711 24.1658 22.7476C24.1318 23.0252 23.9532 23.2715 23.685 23.4105C21.273 24.6606 18.4774 25.375 15.5 25.375C12.5226 25.375 9.72701 24.6606 7.31503 23.4105C7.04681 23.2715 6.86818 23.0252 6.83425 22.7476C6.61712 20.9707 7.08015 19.1483 8.15024 17.6371Z" fill="#6B2BD8" />
                      <path d="M6.56462 16.6293C6.54906 16.6509 6.5336 16.6725 6.51824 16.6942C5.27118 18.4554 4.70048 20.5528 4.87567 22.6205C4.09028 22.5128 3.32823 22.3394 2.5968 22.1068L2.44832 22.0595C2.17744 21.9734 1.98817 21.7512 1.96539 21.4926L1.9529 21.3509C1.94269 21.235 1.9375 21.1179 1.9375 21C1.9375 18.6493 3.99002 16.7316 6.56462 16.6293Z" fill="#6B2BD8" />
                      <path d="M26.1248 22.6204C26.2999 20.5532 25.7295 18.4562 24.4829 16.6952C24.4673 16.6732 24.4516 16.6512 24.4359 16.6293C27.0102 16.7319 29.0625 18.6495 29.0625 21C29.0625 21.1179 29.0573 21.235 29.0471 21.3509L29.0346 21.4926C29.0118 21.7512 28.8226 21.9734 28.5517 22.0595L28.4032 22.1068C27.6719 22.3394 26.91 22.5127 26.1248 22.6204Z" fill="#6B2BD8" />
                    </svg>
                    {employeesLabel}
                  </span>

                  {/* Currently Seeking */}
                  <span className="meta-item">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 30 27" fill="none">
                      <path fill-rule="evenodd" clip-rule="evenodd" d="M19.0233 7.05137C19.2089 6.61633 19.7511 6.39904 20.2345 6.56603L27.6611 9.13175C27.8932 9.21195 28.0805 9.37185 28.1816 9.57628C28.2827 9.78071 28.2895 10.0129 28.2004 10.2218L25.3496 16.9058C25.164 17.3408 24.6217 17.5581 24.1384 17.3911C23.655 17.2241 23.4135 16.7361 23.5991 16.301L25.6388 11.5188L24.2807 12.063C21.2141 13.2918 18.8785 15.3852 17.4678 17.8832C17.3318 18.1241 17.0757 18.2918 16.7792 18.3342C16.4826 18.3766 16.1815 18.2886 15.9691 18.0976L11.249 13.8495L3.47444 20.8466C3.10832 21.1761 2.51473 21.1761 2.14861 20.8466C1.78249 20.5171 1.78249 19.9828 2.14861 19.6533L10.5861 12.0596C10.7619 11.9014 11.0004 11.8125 11.249 11.8125C11.4977 11.8125 11.7361 11.9014 11.9119 12.0596L16.4194 16.1163C18.0452 13.7301 20.4628 11.7456 23.518 10.5214L24.8762 9.97718L19.5626 8.14145C19.0792 7.97446 18.8378 7.48641 19.0233 7.05137Z" fill="#6B2BD8" />
                    </svg>
                    {currentlySeekingLabel}
                  </span>
                </div>

                <p className="company-desc">
                  {summaryDescription}
                </p>
              </div>

              {canEdit && (
                <button
                  className="icon-btn"
                  aria-label="edit"
                  type="button"
                  onClick={() => {
                    const targetPath =
                      profileType === "investor"
                        ? "/investor-basic-information"
                        : "/basic-information";
                    if (typeof window !== "undefined") {
                      window.sessionStorage.setItem("nexus.allowEdit", "1");
                    }
                    navigate(targetPath, { state: { allowEdit: true } });
                  }}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M12 20h9" /><path d="M16.5 3.5l4 4L7 21H3v-4z" />
                  </svg>
                </button>
              )}
            </div>

            <div className="focus-area">
              <div className="focus-grid rs-chips">
                {display.techSectors.length
                  ? display.techSectors.map((sector, index) => (
                    <div key={`sector-chip-${sector}-${index}`} className="focus-chip rs-chip">
                      {sector}
                    </div>
                  ))
                  : null}

                {display.techFocus.length
                  ? display.techFocus.map((focus, index) => (
                    <div key={`focus-chip-${focus}-${index}`} className="focus-chip rs-chip">
                      {focus}
                    </div>
                  ))
                  : null}

                {(() => {
                  const yesLabel = profileType === "investor" ? "Currently Investing" : "Currently Raising";
                  const activeValue = profileType === "investor"
                    ? display.funding.currentlyInvesting
                    : display.funding.currentlyRaising;
                  if (activeValue === "Yes") {
                    return <div className="focus-chip rs-chip">{yesLabel}</div>;
                  }
                  return null;
                })()}
              </div>
            </div>
          </div>

          <div className="locked-card">
            <div className="lock-icon">
              <img src={dashboard} alt="Locked" />
            </div>
            <button onClick={hand} className="lock-btn">View Dashboard</button>
          </div>
        </div>
      )}

      {/* founder card */}
      {/* <div className="founder-card" style={{
        flexDirection: 'initial',
        alignItems: 'initial',
        textAlign: 'initial',
      }}>
        <div className="founder-avatar-wrapper">
          <img src={profileAvatar} alt={profileName} className="founder-img" />
          {profileEditor.isOpen && (
            <>
              <button
                type="button"
                className="avatar-upload-btn"
                aria-label="Upload profile photo"
                onClick={() => avatarInputRef.current?.click()}
                disabled={profileEditorStatus.saving}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 5v14" />
                  <path d="M5 12h14" />
                </svg>
              </button>
              <input
                ref={avatarInputRef}
                type="file"
                accept="image/*"
                style={{ display: "none" }}
                onChange={onAvatarFileChange}
              />
            </>
          )}
        </div>
        <div className="founder-info">
          {profileEditor.isOpen ? (
            <div className="founder-edit-grid">
              <div className="edit-field">
                <label className="edit-label">First Name</label>
                <input
                  className="edit-input"
                  value={profileEditor.firstName}
                  onChange={onProfileEditorChange("firstName")}
                  disabled={profileEditorStatus.saving}
                />
              </div>
              <div className="edit-field">
                <label className="edit-label">Last Name</label>
                <input
                  className="edit-input"
                  value={profileEditor.lastName}
                  onChange={onProfileEditorChange("lastName")}
                  disabled={profileEditorStatus.saving}
                />
              </div>
              <div className="edit-field">
                <label className="edit-label">Username</label>
                <input
                  className="edit-input"
                  value={profileEditor.userName}
                  onChange={onProfileEditorChange("userName")}
                  disabled={profileEditorStatus.saving}
                  placeholder="username"
                />
              </div>
              <div className="edit-field">
                <label className="edit-label">Profile Overview</label>
                <textarea
                  className="edit-textarea"
                  rows={4}
                  style={{ background: "#000", border: "2px solid #292828ff", color: "#fff" }}
                  value={profileEditor.overview}
                  onChange={onProfileEditorChange("overview")}
                  disabled={profileEditorStatus.saving}
                />
              </div>
              {profileEditorStatus.error && (
                <p style={{ color: "#ff8e8e" }}>{profileEditorStatus.error}</p>
              )}
              <div className="edit-actions" style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
                <button
                  type="button"
                  className="obf-btn obf-btn-primary"
                  onClick={saveProfileEditor}
                  disabled={profileEditorStatus.saving}
                >
                  {profileEditorStatus.saving ? "Saving…" : "Save"}
                </button>
                <button
                  type="button"
                  className="obf-btn obf-btn-ghost"
                  onClick={cancelProfileEditor}
                  disabled={profileEditorStatus.saving}
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="founder-header">
                <h3 className="founder-name">{profileName}</h3>
                {profileHandle && (
                  <span className="founder-handle">{profileHandle}</span>
                )}
              </div>
              <p className="founder-desc" style={{ whiteSpace: "pre-line", color: "#94a3b8" }}>
                {displayProfileBio}
              </p>
              {shouldTruncateBio ? (
                <button
                  type="button"
                  style={{
                    background: "none",
                    border: "none",
                    padding: 0,
                    color: "#6B26D9",
                    fontWeight: 600,
                    cursor: "pointer",
                    alignSelf: "flex-start",
                  }}
                  onClick={() => setOverviewExpanded((prev) => !prev)}
                >
                  {isOverviewExpanded ? "See less" : "See more"}
                </button>
              ) : null}
            </>
          )}
        </div>
        {canEdit && (
          <button
            className="icon-btn"
            aria-label="edit"
            type="button"
            onClick={profileEditor.isOpen ? cancelProfileEditor : openProfileEditor}
            disabled={profileEditorStatus.saving}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 20h9" />
              <path d="M16.5 3.5l4 4L7 21H3v-4z" />
            </svg>
          </button>
        )}
      </div> */}

      {/* founder card */}
      <div className="founder-card" style={{
        flexDirection: 'initial',
        alignItems: 'initial',
        textAlign: 'initial',
      }}>
        <div className="founder-avatar-wrapper">
          <img src={profileAvatar} alt={profileName} className="founder-img" />
          {profileEditor.isOpen && (
            <>
              <button
                type="button"
                className="avatar-upload-btn"
                aria-label="Upload profile photo"
                onClick={() => avatarInputRef.current?.click()}
                disabled={profileEditorStatus.saving}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 5v14" />
                  <path d="M5 12h14" />
                </svg>
              </button>
              <input
                ref={avatarInputRef}
                type="file"
                accept="image/*"
                style={{ display: "none" }}
                onChange={onAvatarFileChange}
              />
            </>
          )}
        </div>

        <div className="founder-info">
          {profileEditor.isOpen ? (
            <div className="founder-edit-grid">
              <div className="edit-field">
                <label className="edit-label">First Name</label>
                <input
                  className="edit-input"
                  value={profileEditor.firstName}
                  onChange={onProfileEditorChange("firstName")}
                  disabled={profileEditorStatus.saving}
                />
              </div>
              <div className="edit-field">
                <label className="edit-label">Last Name</label>
                <input
                  className="edit-input"
                  value={profileEditor.lastName}
                  onChange={onProfileEditorChange("lastName")}
                  disabled={profileEditorStatus.saving}
                />
              </div>
              <div className="edit-field">
                <label className="edit-label">Username</label>
                <input
                  className="edit-input"
                  value={profileEditor.userName}
                  onChange={onProfileEditorChange("userName")}
                  disabled={profileEditorStatus.saving}
                  placeholder="username"
                />
              </div>
              <div className="edit-field">
                <label className="edit-label">Profile Overview</label>
                <textarea
                  className="edit-textarea"
                  rows={4}
                  style={{
                    background: "#000",
                    border: "2px solid #292828ff",
                    color: "#fff",
                  }}
                  // always empty unless user types
                  value={profileEditor.overview || ""}
                  onChange={onProfileEditorChange("overview")}
                  disabled={profileEditorStatus.saving}
                  placeholder="Write something about yourself..."
                />
              </div>

              {profileEditorStatus.error && (
                <p style={{ color: "#ff8e8e" }}>{profileEditorStatus.error}</p>
              )}
              <div className="edit-actions" style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
                <button
                  type="button"
                  className="obf-btn obf-btn-primary"
                  onClick={saveProfileEditor}
                  disabled={profileEditorStatus.saving}
                >
                  {profileEditorStatus.saving ? "Saving…" : "Save"}
                </button>
                <button
                  type="button"
                  className="obf-btn obf-btn-ghost"
                  onClick={cancelProfileEditor}
                  disabled={profileEditorStatus.saving}
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="founder-header">
                <h3 className="founder-name">{profileName}</h3>
                {profileHandle && (
                  <span className="founder-handle">{profileHandle}</span>
                )}
              </div>

              {trimmedProfileBio ? (
                <>
                  <p
                    className="founder-desc"
                    style={{ whiteSpace: "pre-line", color: "#94a3b8" }}
                  >
                    {displayProfileBio}
                  </p>
                  {shouldTruncateBio && (
                    <button
                      type="button"
                      style={{
                        background: "none",
                        border: "none",
                        padding: 0,
                        color: "#6B26D9",
                        fontWeight: 600,
                        cursor: "pointer",
                        alignSelf: "flex-start",
                      }}
                      onClick={() => setOverviewExpanded((prev) => !prev)}
                    >
                      {isOverviewExpanded ? "See less" : "See more"}
                    </button>
                  )}
                </>
              ) : (
                <p
                  className="founder-desc"
                  style={{
                    marginTop: "6px",
                    fontStyle: "italic",
                    color: "#64748b",
                    cursor: canEdit ? "pointer" : "default",
                  }}
                  onClick={canEdit ? openProfileEditor : undefined}
                  role={canEdit ? "button" : undefined}
                  tabIndex={canEdit ? 0 : -1}
                  onKeyDown={(e) => {
                    if (canEdit && (e.key === "Enter" || e.key === " ")) openProfileEditor();
                  }}
                  aria-label="Edit your bio"
                >
                  Edit your bio
                </p>
              )}
            </>
          )}
        </div>

        {canEdit && (
          <button
            className="icon-btn"
            aria-label="edit"
            type="button"
            onClick={profileEditor.isOpen ? cancelProfileEditor : openProfileEditor}
            disabled={profileEditorStatus.saving}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 20h9" />
              <path d="M16.5 3.5l4 4L7 21H3v-4z" />
            </svg>
          </button>
        )}
      </div>


      {/* post row + right cards */}
      <div className="second-row">
        <div style={{ height: "135px", display: "flex", alignItems: "center" }} className="post-car">
          {/* <div className="post-input-wrap">
            <input className="post-input" placeholder="Write a post" />
          </div> */}
          {/* <div className="post-actions">
            <img style={{ width: 30, height: 30, marginTop: 10 }} className="post-ic-img" src={filmIcon} alt="attach" />
            <img style={{ width: 30, height: 30, marginTop: 10 }} className="post-ic-img" src={galleryIcon} alt="gallery" />
          </div> */}
        </div>

        <aside className="right-stack">
          <div style={{ height: "201.61px" }} className="right-card">
            <h4 className="right-title">Quick Facts</h4>
            <img style={{ marginTop: 20 }} src={profileLockImage} alt="Locked" className="right-lock" />
          </div>

          <div style={{ height: "201.61px" }} className="right-card">
            <h4 className="right-title">Similar Companies</h4>
            <img style={{ marginTop: 20 }} src={profileLockImage} alt="Locked" className="right-lock" />
          </div>
        </aside>
      </div>

      {/* tabs (no negative margin) */}

      <div style={{ marginTop: "-410px" }} className="tabs" ref={tabsRef}>
        {["Overview", "Technology", "Funding", "Team"].map((t) => (
          <button
            key={t}
            className={`tab ${activeTab === t ? "is-active" : ""}`}
            onClick={() => setActiveTab(t)}
          >
            {t}
          </button>
        ))}
      </div>


      {/* main grid */}
      <div className="main-grid">
        {renderContent()}
        <div className="right-spacer" />
      </div>
    </div>
  );
}


<style>{`
.team-section {
  font-family: "Poppins", sans-serif;
  color: #fff;
}

.team-subtitle {
  font-size: 14px;
  font-weight: 600;
  color: #b5b8c2;
  margin-bottom: 16px;
}

.team-card {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  background: #0e0f14;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 10px;
  padding: 16px 18px;
  margin-bottom: 14px;
  box-shadow: 0 0 18px rgba(0, 0, 0, 0.3);
}

.team-avatar {
  background: #8a5cff;
  color: #fff;
  font-weight: 700;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  font-size: 14px;
  flex-shrink: 0;
}

.team-info {
  flex: 1;
}

.team-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.team-name {
  font-size: 15px;
  font-weight: 700;
  margin: 0;
}

.team-role {
  font-size: 13px;
  color: #8a5cff;
  margin: 2px 0;
}

.team-meta {
  font-size: 12.5px;
  color: #b5b8c2;
  margin: 0 0 4px 0;
}

.team-desc {
  font-size: 13px;
  color: #d2d3d8;
  margin-top: 4px;
  line-height: 1.45;
}

.team-link {
  color: #b5b8c2;
  text-decoration: none;
  transition: color 0.2s;
}

.team-link:hover {
  color: #8a5cff;
}

/* Responsive */
@media (max-width: 700px) {
  .team-card {
    flex-direction: column;
    gap: 10px;
  }

  .team-avatar {
    width: 40px;
    height: 40px;
    font-size: 13px;
  }

  .team-name {
    font-size: 14px;
  }

  .team-role,
  .team-meta,
  .team-desc {
    font-size: 12.5px;
  }
}

`}</style>
