import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import {
  useStartupFormPrefill,
  useInvestorFormPrefill,
} from "../hooks/useOnboardingPrefill.js";

const normalizeFormType = (value) => {
  if (!value || typeof value !== "string") return null;
  const normalized = value.trim().toLowerCase();
  if (normalized.includes("investor")) return "Investor";
  if (normalized.includes("startup") || normalized.includes("founder")) return "Startup";
  return null;
};

export default function OnboardingGuard({
  children,
  expectedFormType = null,
  requireAuth = true,
}) {
  const location = useLocation();
  const { isAuthenticated, onboardingStatus } = useAuth();
  const allowEditState = Boolean(location.state?.allowEdit);
  const storedAllowEdit =
    typeof window !== "undefined" &&
    window.sessionStorage.getItem("nexus.allowEdit") === "1";
  let allowEdit = allowEditState || storedAllowEdit;

  let editSessionKey = null;
  if (typeof window !== "undefined") {
    editSessionKey = window.sessionStorage.getItem("nexus.editSessionKey");
  }

  if (allowEditState) {
    editSessionKey =
      location.state?.editSessionKey || location.key || String(Date.now());
  } else if (allowEdit && !editSessionKey) {
    editSessionKey = location.key || String(Date.now());
  }

  if (typeof window !== "undefined") {
    if (allowEdit) {
      window.sessionStorage.setItem("nexus.allowEdit", "1");
      if (editSessionKey) {
        window.sessionStorage.setItem("nexus.editSessionKey", editSessionKey);
      }
    } else {
      window.sessionStorage.removeItem("nexus.allowEdit");
      window.sessionStorage.removeItem("nexus.editSessionKey");
    }
  }

  const normalizedFormType = normalizeFormType(onboardingStatus?.formType);
  const normalizedExpected = normalizeFormType(expectedFormType);
  const isInvestorProfile =
    normalizedExpected === "Investor" || normalizedFormType === "Investor";
  const isStartupProfile =
    normalizedExpected === "Startup" ||
    normalizedFormType === "Startup" ||
    (!normalizedExpected && !normalizedFormType);

  const activeSessionKey = allowEdit ? editSessionKey || "default" : "default";

  useStartupFormPrefill({
    enabled: allowEdit && isAuthenticated && isStartupProfile,
    sessionKey: activeSessionKey,
  });
  useInvestorFormPrefill({
    enabled: allowEdit && isAuthenticated && isInvestorProfile,
    sessionKey: activeSessionKey,
  });

  if (!requireAuth && !isAuthenticated) {
    return children;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (onboardingStatus?.isComplete && !allowEdit) {
    return <Navigate to="/profilepage" replace />;
  }

  if (
    !allowEdit &&
    expectedFormType &&
    normalizedFormType &&
    normalizedFormType !== expectedFormType
  ) {
    return <Navigate to="/profilepage" replace />;
  }

  return children;
}
