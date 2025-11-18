import { useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, useLocation, useNavigate } from "react-router-dom";

import Header from "./assets/components/Header";
import Footer from "./assets/components/Footer";

import Home from "./assets/components/pages/Home";
import TrendingStartups from "./assets/components/pages/TrendingStartups";
// import Clusters from "./assets/components/pages/Clusters";
import About from "./assets/components/pages/About";
import QuantumStartups from "./assets/components/pages/QuantumStartups";
import QuantumInvestors from "./assets/components/pages/QuantumInvestors";
import Matchmaking from "./assets/components/pages/Matchmaking";

import StartupOnboarding from "./assets/components/Form/StartupOnboarding";
import InvestorOnboarding from "./assets/components/investor/InvestorOnboarding";

// {User Sign Up and Login Form}
import CreateAccount from "./assets/components/Signup/CreateAccount";
import CreateLogin from "./assets/components/Signup/CreateLogin";

// {User Dashboard}
import CompanyProfile from "./assets/components/UserDashboard/CompanyProfile";
import UserDashboard from "./assets/components/UserDashboard/UserDashboard";
import MessagesPage from "./assets/components/UserDashboard/MessagesPage";
import UserLogin from "./assets/components/UserDashboard/UserLogin";
import UserForgot from "./assets/components/UserDashboard/UserForgot";
import UserAuthentication from "./assets/components/UserDashboard/UserAuthentication";
import UserRecreatepassword from "./assets/components/UserDashboard/UserRecreatepassword";
import UserNexusFeed from "./assets/components/UserDashboard/UserNexusFeed";


import "./App.css";
import BasicInformation from "./assets/components/form/BasicInformation";
import TechnologySector from "./assets/components/form/TechnologySector";
import TechnologyFocus from "./assets/components/form/TechnologyFocus";
import StageFunding from "./assets/components/form/StageFunding";
import TeamExpertise from "./assets/components/form/TeamExpertise";
import CollaborationGoals from "./assets/components/form/CollaborationGoals";
import VerificationBadge from "./assets/components/form/VerificationBadge";
import ReviewSubmit from "./assets/components/form/ReviewSubmit";
import InvestorBasicInformation from "./assets/components/investor/InvestorBasicInformation";
import InvestorTechnologySector from "./assets/components/investor/InvestorTechnologySector";
import InvestorTechnologyFocus from "./assets/components/investor/InvestorTechnologyFocus";
import InvestorStageFunding from "./assets/components/investor/InvestorStageFunding";
import InvestorTeamExpertise from "./assets/components/investor/InvestorTeamExpertise";
import InvestorCollaborationGoals from "./assets/components/investor/InvestorCollaborationGoals";
import InvestorVerificationBadge from "./assets/components/investor/InvestorVerificationBadge";
import InvestorReviewSubmit from "./assets/components/investor/InvestorReviewSubmit";
import AdminSignup from "./AdminPannel/AdminSignup";
import AdminLogin from "./AdminPannel/AdminLogin.jsx";
import ForgotPassword from "./AdminPannel/ForgotPassword.jsx";
import Authentication from "./AdminPannel/Authentication.jsx";
import RecreatePassword from "./AdminPannel/RecreatePassword.jsx";
import AdminDashboard from "./AdminPannel/AdminDashboard.jsx";
import StartupApprovals from "./AdminPannel/StartupApprovals.jsx";
import InvestorApprovals from "./AdminPannel/InvestorApprovals.jsx";
import UserApprovals from "./AdminPannel/UserApprovals.jsx";
import PendingApproval from "./assets/components/form/PendingApproval";
import InvestorPendingApproval from "./assets/components/investor/InvestorPendingApproval";
import OnboardingGuard from "./routes/OnboardingGuard.jsx";
import { extractSessionFromHash, pushAuthMessage } from "./services/authSession.js";

function AuthHashRedirector() {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (typeof window === "undefined" || !location.hash) return;

    const extracted = extractSessionFromHash(location.hash);
    if (!extracted) return;

    const normalizedPath = `${window.location.pathname}${window.location.search}`;
    window.history.replaceState(null, "", normalizedPath);

    const metadataType = extracted.metadata?.type?.toLowerCase() ?? null;

    if (metadataType === "signup") {
      pushAuthMessage("Email verified! Please log in to continue.");
      navigate("/login", { replace: true });
    }
  }, [location.hash, navigate]);

  return null;
}

const ADMIN_PATH_PREFIX = "/admin";

function AppShell() {
  const location = useLocation();
  const hideChrome = location.pathname.startsWith(ADMIN_PATH_PREFIX);

  return (
    <div className="app">
      {!hideChrome && <Header />}

      <Routes>
          {/* Home Page */}
          <Route
            path="/"
            element={
              <>
                <Home />
                {/* <TrendingStartups /> */}
                {/* <Clusters /> */}
              </>
            }
          />

          {/* Static pages */}
          <Route path="/about" element={<About />} />
          <Route path="/startups" element={<QuantumStartups />} />
          <Route path="/investors" element={<QuantumInvestors />} />
          <Route path="/matchmaking" element={<Matchmaking />} />
          <Route
            path="/startup-onboarding"
            element={
              <OnboardingGuard expectedFormType="Startup" requireAuth={false}>
                <StartupOnboarding />
              </OnboardingGuard>
            }
          />
          <Route
            path="/investor-onboarding"
            element={
              <OnboardingGuard expectedFormType="Investor" requireAuth={false}>
                <InvestorOnboarding />
              </OnboardingGuard>
            }
          />
          <Route
            path="/basic-information"
            element={
              <OnboardingGuard expectedFormType="Startup">
                <BasicInformation />
              </OnboardingGuard>
            }
          />
          <Route
            path="/technology-sector"
            element={
              <OnboardingGuard expectedFormType="Startup">
                <TechnologySector />
              </OnboardingGuard>
            }
          />
          <Route
            path="/technology-focus"
            element={
              <OnboardingGuard expectedFormType="Startup">
                <TechnologyFocus />
              </OnboardingGuard>
            }
          />
          <Route
            path="/stage-funding"
            element={
              <OnboardingGuard expectedFormType="Startup">
                <StageFunding />
              </OnboardingGuard>
            }
          />
          <Route
            path="/go-to-market"
            element={
              <OnboardingGuard expectedFormType="Startup">
                <TeamExpertise />
              </OnboardingGuard>
            }
          />
          <Route
            path="/collaboration-goals"
            element={
              <OnboardingGuard expectedFormType="Startup">
                <CollaborationGoals />
              </OnboardingGuard>
            }
          />
          <Route
            path="/verification-badge"
            element={
              <OnboardingGuard expectedFormType="Startup">
                <VerificationBadge />
              </OnboardingGuard>
            }
          />
          <Route
            path="/review-submit"
            element={
              <OnboardingGuard expectedFormType="Startup">
                <ReviewSubmit />
              </OnboardingGuard>
            }
          />
          <Route
            path="/pending"
            element={
              <OnboardingGuard expectedFormType="Startup">
                <PendingApproval />
              </OnboardingGuard>
            }
          />

          {/* Investor flow */}
          <Route
            path="/investor-basic-information"
            element={
              <OnboardingGuard expectedFormType="Investor">
                <InvestorBasicInformation />
              </OnboardingGuard>
            }
          />
          <Route
            path="/investor-technology-sector"
            element={
              <OnboardingGuard expectedFormType="Investor">
                <InvestorTechnologySector />
              </OnboardingGuard>
            }
          />
          <Route
            path="/investor-technology-focus"
            element={
              <OnboardingGuard expectedFormType="Investor">
                <InvestorTechnologyFocus />
              </OnboardingGuard>
            }
          />
          <Route
            path="/investor-stage-funding"
            element={
              <OnboardingGuard expectedFormType="Investor">
                <InvestorStageFunding />
              </OnboardingGuard>
            }
          />
          <Route
            path="/investor-team-expertise"
            element={
              <OnboardingGuard expectedFormType="Investor">
                <InvestorTeamExpertise />
              </OnboardingGuard>
            }
          />
          <Route
            path="/investor-collaboration-goals"
            element={
              <OnboardingGuard expectedFormType="Investor">
                <InvestorCollaborationGoals />
              </OnboardingGuard>
            }
          />
          <Route
            path="/investor-verification-badge"
            element={
              <OnboardingGuard expectedFormType="Investor">
                <InvestorVerificationBadge />
              </OnboardingGuard>
            }
          />
          <Route
            path="/investor-review-submit"
            element={
              <OnboardingGuard expectedFormType="Investor">
                <InvestorReviewSubmit />
              </OnboardingGuard>
            }
          />
          <Route
            path="/investorpending"
            element={
              <OnboardingGuard expectedFormType="Investor">
                <InvestorPendingApproval />
              </OnboardingGuard>
            }
          />

          {/* Sign Up flow */}
          <Route path="/signup" element={<CreateAccount />} />
          <Route path="/login" element={<CreateLogin />} />

          {/* User Dashboard */}
          <Route path="/userdashboard" element={<UserDashboard />} />
          <Route path="/profilepage" element={<CompanyProfile />} />
          <Route path="/messagepage" element={<MessagesPage />} />
          <Route path="/messagepage/:conversationId" element={<MessagesPage />} />
          <Route path="/profilepage/:userType/:userName" element={<CompanyProfile />} />
          <Route path="/userlogin" element={<UserLogin />} />
          <Route path="/userforgot" element={<UserForgot />} />
          <Route path="/userauthentication" element={<UserAuthentication />} />
          <Route path="/userrecreate" element={<UserRecreatepassword />} />
          <Route path="/userfeed" element={<UserNexusFeed />} />

          {/* Admin routes */}
          <Route path="/admin/signup" element={<AdminSignup />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin/forgot" element={<ForgotPassword />} />
          <Route path="/admin/auth" element={<Authentication />} />
          <Route path="/admin/recreate" element={<RecreatePassword />} />
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/startup-approvals" element={<StartupApprovals />} />
          <Route path="/admin/investor-approvals" element={<InvestorApprovals />} />
          <Route path="/admin/user-approvals" element={<UserApprovals />} />
        </Routes>

      {!hideChrome && <Footer />}
    </div>
  );
}

function App() {
  return (
    <Router>
      <AuthHashRedirector />
      <AppShell />
    </Router>
  );
}

export default App;
