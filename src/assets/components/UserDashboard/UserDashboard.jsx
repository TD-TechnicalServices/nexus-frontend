import React, { useEffect, useState, useCallback, useRef } from "react";
import plus from "../../../assets/components/UserDashboard/images/plus.png";
import info from "../../../assets/components/UserDashboard/images/info.png";
import go from "../../../assets/components/UserDashboard/images/go back.png";
import defaultLogo from "../../../assets/components/UserDashboard/images/dashboard.png";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext.jsx";
import { fetchMatches } from "../../../services/matchesApi.js";
import { saveEntity, unsaveEntity, fetchSavedEntities } from "../../../services/saveMatchesApi.js";
import { createConversation, sendMessage, getConversations } from "../../../services/chatApi.js";

/* Tooltip that opens only when hovering the icon */
function InfoHover({ score = "90%", caption = "Match Strength", small = "Edit this text", onRequest }) {
  const [open, setOpen] = useState(false);
  const enterTimerRef = useRef(null);
  const leaveTimerRef = useRef(null);

  const clearTimers = useCallback(() => {
    if (enterTimerRef.current) {
      clearTimeout(enterTimerRef.current);
      enterTimerRef.current = null;
    }
    if (leaveTimerRef.current) {
      clearTimeout(leaveTimerRef.current);
      leaveTimerRef.current = null;
    }
  }, []);

  const handleEnter = useCallback(() => {
    clearTimers();
    enterTimerRef.current = setTimeout(() => {
      setOpen(true);
    }, 250);
  }, [clearTimers]);

  const handleLeave = useCallback(() => {
    clearTimers();
    leaveTimerRef.current = setTimeout(() => {
      setOpen(false);
    }, 400);
  }, [clearTimers]);

  useEffect(() => {
    return clearTimers;
  }, [clearTimers]);

  return (
    <div
      className={`iconHover ${open ? "open" : ""}`}
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
    >
      <img
        src={info}
        className="actionIcon"
        alt="info"
      />
      <div className="tip tip-info">
        <div className="tipCard">
          <div className="tipScore">{score}</div>
          <div className="tipCap">{caption}</div>
          <div className="tipSmall">{small}</div>
          <button className="tipBtn primary" onClick={onRequest}>
            Request Intro
          </button>
        </div>
      </div>
    </div>
  );
}

const dedupeMatches = (matches = []) => {
  const seen = new Set();
  return matches.filter((match) => {
    const entityId = match?.entity?.user_id || match?.entity?.id || match?.entity?.userId || match?.id;
    if (!entityId) return true;
    if (seen.has(entityId)) return false;
    seen.add(entityId);
    return true;
  });
};

const getEntityLogo = (entity = {}) =>
  entity.logo_url ||
  entity.logoUrl ||
  entity.avatar_url ||
  entity.avatarUrl ||
  defaultLogo;

const toArray = (value) => {
  if (value === undefined || value === null) return [];
  return Array.isArray(value) ? value : [value];
};

const isApprovedStatus = (...candidates) => {
  for (const candidate of candidates) {
    if (candidate === undefined || candidate === null) continue;
    if (typeof candidate === "boolean") return candidate;
    if (typeof candidate === "string") {
      return candidate.toLowerCase() === "approved";
    }
  }
  return false;
};

const parseJson = (value) => {
  if (!value && value !== 0) return null;
  if (typeof value === "string") {
    try {
      return JSON.parse(value);
    } catch {
      return null;
    }
  }
  return value;
};

const collectLabels = (source, addChip) => {
  if (!source) return;
  const list = Array.isArray(source) ? source : [source];
  list.forEach((entry) => {
    if (!entry) return;
    if (typeof entry === "string") {
      addChip(entry);
    } else if (typeof entry === "object") {
      const label = entry.label || entry.name || entry.title;
      if (label) addChip(label);
    }
  });
};

const buildStartupChips = (entity = {}) => {
  const chips = [];
  const seen = new Set();
  const addChip = (value) => {
    if (!value && value !== 0) return;
    const label = String(value).trim();
    if (!label) return;
    const key = label.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    chips.push(label);
  };

  toArray(entity.technology_sectors).forEach(addChip);

  collectLabels(entity.technology_focus, addChip);
  collectLabels(parseJson(entity.technology_focus_json), addChip);
  collectLabels(parseJson(entity.technology_taxonomy_json), addChip);

  if (entity.currently_raising === true || entity.currently_raising === "true") {
    addChip("Currently Raising");
  }

  return chips;
};

const buildInvestorChips = (entity = {}) => {
  const chips = [];
  const seen = new Set();
  const addChip = (value) => {
    if (!value && value !== 0) return;
    const label = String(value).trim();
    if (!label) return;
    const key = label.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    chips.push(label);
  };

  toArray(entity.technology_sectors).forEach(addChip);

  collectLabels(entity.technology_focus, addChip);
  collectLabels(parseJson(entity.technology_focus_json), addChip);
  collectLabels(parseJson(entity.technology_taxonomy_json), addChip);

  if (entity.currently_investing === true || entity.currently_investing === "true") {
    addChip("Currently Investing");
  }

  return chips;
};

export default function DashboardPage() {
  const navigate = useNavigate();
  const { session } = useAuth();

  const [showModal, setShowModal] = useState(false);
  const [modalData, setModalData] = useState({ name: "", intro: "" });
  const [introMsg, setIntroMsg] = useState("");
  const [matchesData, setMatchesData] = useState(null);
  const [savedData, setSavedData] = useState(null);
  const [matchesCount, setMatchesCount] = useState(0);
  const [savedCount, setSavedCount] = useState(0);
  const [conversationCount, setConversationCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingSaved, setIsLoadingSaved] = useState(false);
  const [isLoadingConversations, setIsLoadingConversations] = useState(false);
  const [error, setError] = useState(null);
  const [viewType, setViewType] = useState("matches"); // 'matches' or 'saved'
  const [savedEntities, setSavedEntities] = useState(new Set()); // Track saved entity IDs



  // Fetch matches data on component mount
  useEffect(() => {
    const loadMatches = async () => {
      if (!session?.access_token) return;
      
      try {
        setIsLoading(true);
        setError(null);
        const data = await fetchMatches();
        const dedupedMatches = dedupeMatches(data?.matches || []);
        setMatchesData({ ...data, matches: dedupedMatches });
        setMatchesCount(dedupedMatches.length);
      } catch (err) {
        console.error("Error fetching matches:", err);
        setError(err.message);
        setMatchesCount(0);
      } finally {
        setIsLoading(false);
      }
    };

    const loadSavedEntities = async () => {
      if (!session?.access_token) return;

      try {
        const data = await fetchSavedEntities();
        setSavedData(data);
        setSavedCount(data?.total_saved || 0);

        // Create a set of saved entity IDs for quick lookup
        const savedIds = new Set();
        if (data?.saved_startups) {
          data.saved_startups.forEach(startup => savedIds.add(startup.user_id));
        }
        if (data?.saved_investors) {
          data.saved_investors.forEach(investor => savedIds.add(investor.user_id));
        }
        setSavedEntities(savedIds);
      } catch (err) {
        console.error("Error fetching saved entities:", err);
        // Don't set error here as it's for saved entities, not main matches
      }
    };

    const loadConversationsCount = async () => {
      if (!session?.access_token) return;

      try {
        setIsLoadingConversations(true);
        const data = await getConversations();
        const count = data?.conversations?.length ?? 0;
        setConversationCount(count);
      } catch (err) {
        console.error("Error fetching conversations count:", err);
        setConversationCount(0);
      } finally {
        setIsLoadingConversations(false);
      }
    };

    loadMatches();
    loadSavedEntities();
    loadConversationsCount();
  }, [session]);

  const userMeta = session?.user?.user_metadata ?? {};
  const welcomeName =
    (typeof userMeta.first_name === "string" && userMeta.first_name.trim()) ||
    (typeof userMeta.user_name === "string" && userMeta.user_name.trim()) ||
    (typeof session?.user?.email === "string"
      ? session.user.email.split("@")[0]
      : null) ||
    "there";

  const handleIconClick = () => navigate("/profilepage");
  const message = () => navigate("/messagepage");

  const openRequestIntro = (data) => {
    setModalData(data);
    setIntroMsg("");
    setShowModal(true);
  };
  const closeModal = () => setShowModal(false);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && closeModal();
    if (showModal) document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [showModal]);

  const handleSend = async () => {
    if (!introMsg.trim()) {
      alert("Please enter an introduction message");
      return;
    }

    if (!session?.access_token) {
      alert("You must be logged in to send a message");
      return;
    }

    if (!modalData?.user_id) {
      alert("User ID is missing. Cannot send message.");
      return;
    }

    try {
      // Show loading state
      const sendBtn = document.querySelector('.btn.primary');
      if (sendBtn) {
        sendBtn.textContent = 'Sending...';
        sendBtn.disabled = true;
      }

      // Create a new conversation
      const conversationData = await createConversation(modalData.user_id);
      console.log("Created conversation:", conversationData);

      // Send the initial message
      const messageResponse = await sendMessage(conversationData.conversation_id, introMsg);
      console.log("Sent initial message:", messageResponse);

      // Redirect to the message page with the conversation ID
      navigate(`/messagepage/${conversationData.conversation_id}`);

      // Close the modal
      closeModal();
    } catch (error) {
      console.error("Error sending intro request:", error);
      alert(`Error: ${error.message || "Failed to send introduction request"}`);
    } finally {
      // Reset button state
      const sendBtn = document.querySelector('.btn.primary');
      if (sendBtn) {
        sendBtn.textContent = 'Send Request';
        sendBtn.disabled = false;
      }
    }
  };

  // Save or unsave an entity
  const toggleSaveEntity = async (entityId, entityType, entityName, oneLineIntro) => {
    if (!session?.access_token) {
      alert("Please log in to save entities");
      return;
    }

    try {
      const isCurrentlySaved = savedEntities.has(entityId);

      if (isCurrentlySaved) {
        // Unsave the entity
        await unsaveEntity(entityId, entityType);
        setSavedEntities(prev => {
          const newSet = new Set(prev);
          newSet.delete(entityId);
          return newSet;
        });
        setSavedCount(prev => Math.max(0, prev - 1));

        // If we're currently viewing saved items and this was removed, update the view
        if (viewType === 'saved') {
          setSavedData(prev => {
            if (!prev) return prev;

            const updatedStartups = prev.saved_startups?.filter(s => s.user_id !== entityId);
            const updatedInvestors = prev.saved_investors?.filter(i => i.user_id !== entityId);

            return {
              ...prev,
              saved_startups: updatedStartups,
              saved_investors: updatedInvestors,
              total_saved: Math.max(0, prev.total_saved - 1)
            };
          });
        }
      } else {
        // Save the entity
        await saveEntity(entityId, entityType);
        setSavedEntities(prev => {
          const newSet = new Set(prev);
          newSet.add(entityId);
          return newSet;
        });
        setSavedCount(prev => prev + 1);
      }
    } catch (error) {
      console.error("Error saving/un saving entity:", error);
      alert("Failed to save/unsave entity: " + error.message);
    }
  };

  // Function to handle the + icon click
  const handleSaveClick = (entity) => {
    // Determine entity type and ID
    let entityId, entityType;
    if (entity.startup_name) {
      // This is a startup entity
      entityId = entity.user_id;
      entityType = 'startup';
    } else if (entity.investor_name) {
      // This is an investor entity
      entityId = entity.user_id;
      entityType = 'investor';
    } else {
      console.error("Unknown entity type:", entity);
      return;
    }

    // Get the name and intro for modal
    const entityName = entity.startup_name || entity.investor_name;
    const oneLineIntro = entity.one_line_intro;

    toggleSaveEntity(entityId, entityType, entityName, oneLineIntro);
  };

  return (
    <section className="dashPage">
      {/* TOP */}
      <header className="welcome">
        <img
          style={{ width: 30, height: 30, cursor: "pointer" }}
          onClick={handleIconClick}
          src={go}
          alt="back"
        />
        <h1>Welcome back, {welcomeName}</h1>
        <p>Here are your top opportunities this week.</p>
      </header>

      {/* KPIs */}
      <div className="kpiRow">
        <article
          onClick={() => setViewType("matches")}
          className={`kpiCard ${viewType === "matches" ? "active-view" : ""}`}
          style={{ background: viewType === "matches" ? "#6900FB" : "" }}
        >
          <div className="kpiContent">
            <div className="kpiTitle">Matches</div>
            <div className="kpiValue"><span style={{ color: "white" }}>{isLoading ? "..." : matchesCount}</span></div>
          </div>
          <div className="kpiIcon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" /><circle cx="12" cy="12" r="6" /><circle cx="12" cy="12" r="2" />
            </svg>
          </div>
        </article>

        <article className="kpiCard">
          <div className="kpiContent">
            <div className="kpiTitle">New Funding Rounds</div>
            <div className="kpiValue">
              <span style={{
                fontSize: 25,
                fontWeight: 700,
                background: "linear-gradient(90deg, #6b26d9, #3f39e6)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                display: "inline-block",
              }}>Coming Soon</span>
            </div>
          </div>
          <div className="kpiIcon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 3v16a2 2 0 0 0 2 2h16" /><path d="M18 17V9" /><path d="M13 17V5" /><path d="M8 17v-3" />
            </svg>
          </div>
        </article>

        <article
          onClick={() => setViewType("saved")}
          className={`kpiCard ${viewType === "saved" ? "active-view" : ""}`}
        >
          <div className="kpiContent">
            <div className="kpiTitle">Saved Profiles</div>
            <div className="kpiValue"><span style={{ color: "white" }}>{savedCount}</span></div>
          </div>
          <div className="kpiIcon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" />
            </svg>
          </div>
        </article>

        <article onClick={message} className="kpiCard">
          <div className="kpiContent">
            <div className="kpiTitle">Active Conversations</div>
            <div className="kpiValue"><span style={{ color: "white" }}>{isLoadingConversations ? '...' : conversationCount}</span></div>
          </div>
          <div className="kpiIcon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          </div>
        </article>
      </div>

      {/* MAIN GRID */}
      <div className="mainGrid">
        <main className="leftCol">
          <div className="matchHeader">
            <div>
              <h3 className="headTitle">
                <span className="bolt">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="hsl(263 70% 50%)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"></path>
                  </svg>
                </span>{" "}
                Smart Match Recommendations
              </h3>
              <p className="headSub">Your best matches based on stage, tech, and geography preferences</p>
            </div>
          </div>

          {/* Match Cards */}
          {isLoading && viewType === "matches" ? (
            <div className="loading">Loading recommendations...</div>
          ) : isLoadingSaved && viewType === "saved" ? (
            <div className="loading">Loading saved items...</div>
          ) : error && viewType === "matches" ? (
            <div className="error">Error loading recommendations: {error}</div>
          ) : viewType === "matches" ? (
            // Regular matches view
            matchesData && matchesData.matches && matchesData.matches.length > 0 ? (
              matchesData.matches.map((match, index) => {
                const entity = match.entity;
                let entityName, oneLineIntro, profileOverview, matchPercentage = match.matchPercentage || 0;

                // Determine if this is a startup or investor match
                if (entity.startup_name) {
                  // This is a startup match (current user is investor)
                  entityName = entity.startup_name;
                  oneLineIntro = entity.one_line_intro || "No description provided";
                  profileOverview = entity.profile_overview || "";
                } else if (entity.investor_name) {
                  // This is an investor match (current user is startup)
                  entityName = entity.investor_name;
                  oneLineIntro = entity.one_line_intro || "No description provided";
                  profileOverview = entity.profile_overview || "";
                } else {
                  // Fallback to user_id if no name found
                  entityName = entity.user_id || `Match ${index + 1}`;
                  oneLineIntro = "No description provided";
                  profileOverview = "";
                }

                // Format match percentage
                const formattedMatchPercentage = `${Math.round(matchPercentage)}%`;

                // Extract location information
                const location = entity.headquarter_city && entity.headquarter_country
                  ? `${entity.headquarter_city}, ${entity.headquarter_country}`
                  : entity.headquarter_city || entity.headquarter_country || entity.headquarter_region || 'Location not provided';

                // Extract employees information
                const isInvestorEntity = Boolean(entity.investor_name);
                const portfolioValue = (() => {
                  if (entity.startups_funded_till_date) {
                    const label = String(entity.startups_funded_till_date).trim();
                    if (label) return label;
                  }
                  const preferredPortfolios = entity.preferred_startup_portfolios;
                  if (Array.isArray(preferredPortfolios) && preferredPortfolios.length > 0) {
                    return preferredPortfolios.join(', ');
                  }
                  if (preferredPortfolios) {
                    return String(preferredPortfolios);
                  }
                  return 'Portfolio size not specified';
                })();
                const employees = isInvestorEntity
                  ? portfolioValue
                  : entity.number_of_employees || entity.preferred_num_employees || 'Employees not specified';

                // Extract funding/investment information
                let fundingInfo = '';
                if (entity.currently_raising === true || entity.currently_raising === 'true') {
                  fundingInfo = 'Currently Raising';
                } else if (entity.currently_investing === true || entity.currently_investing === 'true') {
                  fundingInfo = 'Currently Investing';
                } else if (entity.funding_amount) {
                  fundingInfo = entity.funding_amount;
                } else if (entity.currently_seeking) {
                  fundingInfo = entity.currently_seeking;
                } else {
                  fundingInfo = 'Funding info not specified';
                }

                const chips = entity.investor_name
                  ? buildInvestorChips(entity)
                  : buildStartupChips(entity);

                const logoSrc = getEntityLogo(entity);
                const isApproved = isApprovedStatus(
                  match.adminApproved,
                  entity.adminApproved,
                  match.status,
                  entity.status
                );

                return (
                  <article key={`match-${match.id || index}`} className="matchCard">
                    <div className="mcRowTop">
                      <div className="leftTitle">
                        <img className="badge" src={logoSrc} alt={`${entityName} logo`} />
                        <div className="titleStack">
                          <div className="titleLine">
                            <h4 className="mcTitle">{entityName}</h4>
                            {isApproved && (
                              <svg style={{ marginTop: "0px", marginLeft: "-2px" }} xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 13 13" fill="none"><path d="M11.6849 7.22265C11.7585 6.85046 12.2285 6.50802 12.2285 6.11426C12.2285 5.7205 11.7585 5.37806 11.6849 5.00587C11.609 4.62239 11.9108 4.12661 11.7645 3.77382C11.6156 3.41483 11.0503 3.27832 10.8366 2.95922C10.6214 2.63773 10.7103 2.06344 10.4377 1.79081C10.1651 1.51819 9.59079 1.60713 9.26929 1.39189C8.9502 1.17827 8.81368 0.612872 8.45469 0.463981C8.10191 0.317728 7.60613 0.619487 7.22265 0.543609C6.85046 0.469969 6.50802 0 6.11426 0C5.7205 0 5.37806 0.469983 5.00587 0.543609C4.62239 0.619487 4.12662 0.317742 3.77382 0.463981C3.41483 0.612886 3.27832 1.17827 2.95922 1.39189C2.63775 1.60714 2.06344 1.51819 1.79081 1.79081C1.51819 2.06343 1.60713 2.63773 1.39189 2.95922C1.17827 3.27832 0.612872 3.41483 0.463981 3.77382C0.317728 4.12661 0.619487 4.62239 0.543609 5.00587C0.469969 5.37805 0 5.7205 0 6.11426C0 6.50802 0.469983 6.85046 0.543609 7.22265C0.619487 7.60613 0.317742 8.10189 0.463981 8.45469C0.612886 8.81368 1.17827 8.9502 1.39189 9.26929C1.60714 9.59079 1.51819 10.1651 1.79081 10.4377C2.06343 10.7103 2.63773 10.6214 2.95922 10.8366C3.27832 11.0503 3.41483 11.6156 3.77382 11.7645C4.12661 11.9108 4.62239 11.609 5.00587 11.6849C5.37805 11.7585 5.7205 12.2285 6.11426 12.2285C6.50802 12.2285 6.85046 11.7585 7.22265 11.6849C7.60613 11.609 8.10189 11.9108 8.45469 11.7645C8.81368 11.6156 8.9502 11.0503 9.26929 10.8366C9.59077 10.6214 10.1651 10.7103 10.4377 10.4377C10.7103 10.1651 10.6214 9.59079 10.8366 9.26929C11.0503 8.9502 11.6156 8.81368 11.7645 8.45469C11.9108 8.10189 11.609 7.60612 11.6849 7.22265ZM6.11426 10.6243C3.62344 10.6243 1.60422 8.60508 1.60422 6.11426C1.60422 3.62344 3.62344 1.60422 6.11426 1.60422C8.60508 1.60422 10.6243 3.62344 10.6243 6.11426C10.6243 8.60508 8.60508 10.6243 6.11426 10.6243Z" fill="#00BFFF"></path><path d="M5.60132 8.25566C5.44458 8.25566 5.28783 8.19586 5.16824 8.07627L3.71553 6.62356C3.47633 6.38438 3.47633 5.99658 3.71553 5.75738C3.95471 5.51818 4.34253 5.51818 4.58171 5.75738L5.60132 6.77699L7.64717 4.73116C7.88635 4.49196 8.27417 4.49196 8.51335 4.73116C8.75254 4.97034 8.75254 5.35814 8.51335 5.59734L6.03442 8.07627C5.91483 8.19586 5.75807 8.25566 5.60132 8.25566Z" fill="#00BFFF"></path></svg>
                            )}
                            {/* <span className="verified" aria-label="verified" /> */}
                          </div>

                          {/* meta icons and labels under the name - aligned with CompanyProfile component */}
                          <div className="company-meta">
                            {/* Location */}
                            <span className="meta-item">
                              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 32 29" fill="none">
                                <path fillRule="evenodd" clipRule="evenodd" d="M16 2.71875C8.8203 2.71875 3 7.9934 3 14.5C3 21.0066 8.8203 26.2812 16 26.2812C23.1797 26.2812 29 21.0066 29 14.5C29 7.9934 23.1797 2.71875 16 2.71875ZM11.3958 5.44384C7.62022 7.02295 5 10.4842 5 14.5C5 20.0056 9.92487 24.4688 16 24.4688C21.7521 24.4688 26.473 20.4676 26.9588 15.3689L26.3443 14.812C26.1163 14.6053 25.9265 14.3668 25.7823 14.1054L24.3422 11.4952C24.1739 11.1901 23.7252 11.1241 23.459 11.3653C23.1757 11.622 22.7612 11.7194 22.376 11.6197L20.6788 11.1802C20.0342 11.0133 19.3653 11.3635 19.2027 11.9528C19.0812 12.3934 19.2784 12.8557 19.6953 13.1076L20.4776 13.5802C21.2652 14.0561 21.3756 15.0659 20.7062 15.6725L20.4394 15.9143C20.1581 16.1693 20 16.515 20 16.8756V17.372C20 17.8647 19.8523 18.3482 19.5725 18.7707L17.8197 21.4182C17.3112 22.1863 16.3953 22.6562 15.4069 22.6562C14.6299 22.6562 14 22.0854 14 21.3813V19.9657C14 18.854 13.2532 17.8543 12.1142 17.4414L11.242 17.1252C9.93303 16.6507 9.16524 15.4142 9.39701 14.154L9.40639 14.1029C9.46827 13.7665 9.59945 13.4436 9.7931 13.1511L9.91231 12.971C10.5646 11.9858 11.8299 11.4785 13.0731 11.7039L14.6436 11.9885C15.4098 12.1274 16.1654 11.7099 16.3801 11.029L16.658 10.1473C16.8563 9.51829 16.5322 8.85051 15.8866 8.55796L15 8.15625L14.8787 8.2662C14.3161 8.77606 13.553 9.0625 12.7574 9.0625H12.5162C12.1857 9.0625 11.868 9.18218 11.6343 9.39395C11.2563 9.73648 10.6776 9.82263 10.1995 9.606C9.55247 9.31282 9.31781 8.58253 9.68998 8.02039L11.3958 5.44384Z" fill="#6B2BD8" />
                              </svg>
                              <span>{location}</span>
                            </span>

                            {/* Employees */}
                            <span className="meta-item">
                              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 31 28" fill="none">
                                <path fillRule="evenodd" clipRule="evenodd" d="M10.6563 7.875C10.6563 5.45875 12.8249 3.5 15.5 3.5C18.1751 3.5 20.3438 5.45875 20.3438 7.875C20.3438 10.2912 18.1751 12.25 15.5 12.25C12.8249 12.25 10.6563 10.2912 10.6563 7.875Z" fill="#6B2BD8" />
                                <path fillRule="evenodd" clipRule="evenodd" d="M20.3438 11.375C20.3438 9.442 22.0786 7.875 24.2188 7.875C26.3589 7.875 28.0938 9.442 28.0938 11.375C28.0938 13.308 26.3589 14.875 24.2188 14.875C22.0786 14.875 20.3438 13.308 20.3438 11.375Z" fill="#6B2BD8" />
                                <path fillRule="evenodd" clipRule="evenodd" d="M2.90625 11.375C2.90625 9.442 4.64115 7.875 6.78125 7.875C8.92135 7.875 10.6563 9.442 10.6563 11.375C10.6563 13.308 8.92135 14.875 6.78125 14.875C4.64115 14.875 2.90625 13.308 2.90625 11.375Z" fill="#6B2BD8" />
                                <path fillRule="evenodd" clipRule="evenodd" d="M8.15024 17.6371C9.69762 15.4518 12.4108 14 15.5 14C18.5896 14 21.3031 15.4522 22.8503 17.6379C23.92 19.149 24.3828 20.9711 24.1658 22.7476C24.1318 23.0252 23.9532 23.2715 23.685 23.4105C21.273 24.6606 18.4774 25.375 15.5 25.375C12.5226 25.375 9.72701 24.6606 7.31503 23.4105C7.04681 23.2715 6.86818 23.0252 6.83425 22.7476C6.61712 20.9707 7.08015 19.1483 8.15024 17.6371Z" fill="#6B2BD8" />
                                <path d="M6.56462 16.6293C6.54906 16.6509 6.5336 16.6725 6.51824 16.6942C5.27118 18.4554 4.70048 20.5528 4.87567 22.6205C4.09028 22.5128 3.32823 22.3394 2.5968 22.1068L2.44832 22.0595C2.17744 21.9734 1.98817 21.7512 1.96539 21.4926L1.9529 21.3509C1.94269 21.235 1.9375 21.1179 1.9375 21C1.9375 18.6493 3.99002 16.7316 6.56462 16.6293Z" fill="#6B2BD8" />
                                <path d="M26.1248 22.6204C26.2999 20.5532 25.7295 18.4562 24.4829 16.6952C24.4673 16.6732 24.4516 16.6512 24.4359 16.6293C27.0102 16.7319 29.0625 18.6495 29.0625 21C29.0625 21.1179 29.0573 21.235 29.0471 21.3509L29.0346 21.4926C29.0118 21.7512 28.8226 21.9734 28.5517 22.0595L28.4032 22.1068C27.6719 22.3394 26.91 22.5127 26.1248 22.6204Z" fill="#6B2BD8" />
                              </svg>
                              <span>{employees}</span>
                            </span>

                            {/* Funding/Investment Status */}
                            <span className="meta-item">
                              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 30 27" fill="none">
                                <path fillRule="evenodd" clipRule="evenodd" d="M19.0233 7.05137C19.2089 6.61633 19.7511 6.39904 20.2345 6.56603L27.6611 9.13175C27.8932 9.21195 28.0805 9.37185 28.1816 9.57628C28.2827 9.78071 28.2895 10.0129 28.2004 10.2218L25.3496 16.9058C25.164 17.3408 24.6217 17.5581 24.1384 17.3911C23.655 17.2241 23.4135 16.7361 23.5991 16.301L25.6388 11.5188L24.2807 12.063C21.2141 13.2918 18.8785 15.3852 17.4678 17.8832C17.3318 18.1241 17.0757 18.2918 16.7792 18.3342C16.4826 18.3766 16.1815 18.2886 15.9691 18.0976L11.249 13.8495L3.47444 20.8466C3.10832 21.1761 2.51473 21.1761 2.14861 20.8466C1.78249 20.5171 1.78249 19.9828 2.14861 19.6533L10.5861 12.0596C10.7619 11.9014 11.0004 11.8125 11.249 11.8125C11.4977 11.8125 11.7361 11.9014 11.9119 12.0596L16.4194 16.1163C18.0452 13.7301 20.4628 11.7456 23.518 10.5214L24.8762 9.97718L19.5626 8.14145C19.0792 7.97446 18.8378 7.48641 19.0233 7.05137Z" fill="#6B2BD8" />
                              </svg>
                              <span>{fundingInfo}</span>
                            </span>
                          </div>

                          <p className="mcSub">{oneLineIntro}</p>
                        </div>
                      </div>

                      <div className="rightScore">
                        <div className="iconHover" onClick={() => toggleSaveEntity(entity.user_id, entity.startup_name ? 'startup' : 'investor', entityName, oneLineIntro)}>
                          <img src={plus} className="actionIcon" alt="save" />
                        </div>
                      </div>
                    </div>

                    <div className="chips">
                      {chips.slice(0, 4).map((chip, chipIndex) => (
                        <span key={chipIndex} className="chip">{chip}</span>
                      ))}
                    </div>

                    <div className="mcFoot">
                      <div className="seek"></div>
                      <div className="actions">
                        <InfoHover
                          score={formattedMatchPercentage}
                          caption="Match Strength"
                          small={`Matched ${formattedMatchPercentage} with your preferences`}
                          onRequest={() =>
                            openRequestIntro({
                              name: entityName,
                              intro: oneLineIntro,
                              user_id: entity.user_id,
                            })
                          }
                        />
                      </div>
                    </div>
                  </article>
                );
              })
            ) : (
              <div className="no-matches">No matches found at this time. Check back later for new recommendations.</div>
            )
          ) : viewType === "saved" ? (
            // Saved items view
            savedData && (savedData.saved_startups.length > 0 || savedData.saved_investors.length > 0) ? (
              <>
                {savedData.saved_startups?.map((entity, index) => {
                  const entityName = entity.startup_name || 'Startup Name';
                  const oneLineIntro = entity.one_line_intro || 'No description provided';

                  // Extract location information
                  const location = entity.headquarter_city && entity.headquarter_country
                    ? `${entity.headquarter_city}, ${entity.headquarter_country}`
                    : entity.headquarter_city || entity.headquarter_country || entity.headquarter_region || 'Location not provided';

                  // Extract employees information
                  const employees = entity.number_of_employees || 'Not specified';

                  // Extract funding/investment information
                  let fundingInfo = 'Funding info not specified';
                  if (entity.currently_raising) {
                    fundingInfo = 'Currently Raising';
                  } else if (entity.currently_seeking) {
                    fundingInfo = entity.currently_seeking;
                  } else if (entity.funding_amount) {
                    fundingInfo = entity.funding_amount;
                  }

                  const chips = buildStartupChips(entity);
                  const isApproved = isApprovedStatus(entity.adminApproved, entity.status);

                  const logoSrc = getEntityLogo(entity);

                  return (
                    <article key={`saved-startup-${entity.user_id || index}`} className="matchCard">
                      <div className="mcRowTop">
                        <div className="leftTitle">
                          <img className="badge" src={logoSrc} alt={`${entityName} logo`} />
                          <div className="titleStack">
                            <div className="titleLine">
                              <h4 className="mcTitle">{entityName}</h4>
                              {isApproved && <span className="verified" aria-label="verified" />}
                            </div>

                            {/* meta icons and labels under the name - aligned with CompanyProfile component */}
                            <div className="company-meta">
                              {/* Location */}
                              <span className="meta-item">
                                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 32 29" fill="none">
                                  <path fillRule="evenodd" clipRule="evenodd" d="M16 2.71875C8.8203 2.71875 3 7.9934 3 14.5C3 21.0066 8.8203 26.2812 16 26.2812C23.1797 26.2812 29 21.0066 29 14.5C29 7.9934 23.1797 2.71875 16 2.71875ZM11.3958 5.44384C7.62022 7.02295 5 10.4842 5 14.5C5 20.0056 9.92487 24.4688 16 24.4688C21.7521 24.4688 26.473 20.4676 26.9588 15.3689L26.3443 14.812C26.1163 14.6053 25.9265 14.3668 25.7823 14.1054L24.3422 11.4952C24.1739 11.1901 23.7252 11.1241 23.459 11.3653C23.1757 11.622 22.7612 11.7194 22.376 11.6197L20.6788 11.1802C20.0342 11.0133 19.3653 11.3635 19.2027 11.9528C19.0812 12.3934 19.2784 12.8557 19.6953 13.1076L20.4776 13.5802C21.2652 14.0561 21.3756 15.0659 20.7062 15.6725L20.4394 15.9143C20.1581 16.1693 20 16.515 20 16.8756V17.372C20 17.8647 19.8523 18.3482 19.5725 18.7707L17.8197 21.4182C17.3112 22.1863 16.3953 22.6562 15.4069 22.6562C14.6299 22.6562 14 22.0854 14 21.3813V19.9657C14 18.854 13.2532 17.8543 12.1142 17.4414L11.242 17.1252C9.93303 16.6507 9.16524 15.4142 9.39701 14.154L9.40639 14.1029C9.46827 13.7665 9.59945 13.4436 9.7931 13.1511L9.91231 12.971C10.5646 11.9858 11.8299 11.4785 13.0731 11.7039L14.6436 11.9885C15.4098 12.1274 16.1654 11.7099 16.3801 11.029L16.658 10.1473C16.8563 9.51829 16.5322 8.85051 15.8866 8.55796L15 8.15625L14.8787 8.2662C14.3161 8.77606 13.553 9.0625 12.7574 9.0625H12.5162C12.1857 9.0625 11.868 9.18218 11.6343 9.39395C11.2563 9.73648 10.6776 9.82263 10.1995 9.606C9.55247 9.31282 9.31781 8.58253 9.68998 8.02039L11.3958 5.44384Z" fill="#6B2BD8" />
                                </svg>
                                <span>{location}</span>
                              </span>

                              {/* Employees / Portfolio */}
                              <span className="meta-item">
                                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 31 28" fill="none">
                                  <path fillRule="evenodd" clipRule="evenodd" d="M10.6563 7.875C10.6563 5.45875 12.8249 3.5 15.5 3.5C18.1751 3.5 20.3438 5.45875 20.3438 7.875C20.3438 10.2912 18.1751 12.25 15.5 12.25C12.8249 12.25 10.6563 10.2912 10.6563 7.875Z" fill="#6B2BD8" />
                                  <path fillRule="evenodd" clipRule="evenodd" d="M20.3438 11.375C20.3438 9.442 22.0786 7.875 24.2188 7.875C26.3589 7.875 28.0938 9.442 28.0938 11.375C28.0938 13.308 26.3589 14.875 24.2188 14.875C22.0786 14.875 20.3438 13.308 20.3438 11.375Z" fill="#6B2BD8" />
                                  <path fillRule="evenodd" clipRule="evenodd" d="M2.90625 11.375C2.90625 9.442 4.64115 7.875 6.78125 7.875C8.92135 7.875 10.6563 9.442 10.6563 11.375C10.6563 13.308 8.92135 14.875 6.78125 14.875C4.64115 14.875 2.90625 13.308 2.90625 11.375Z" fill="#6B2BD8" />
                                  <path fillRule="evenodd" clipRule="evenodd" d="M8.15024 17.6371C9.69762 15.4518 12.4108 14 15.5 14C18.5896 14 21.3031 15.4522 22.8503 17.6379C23.92 19.149 24.3828 20.9711 24.1658 22.7476C24.1318 23.0252 23.9532 23.2715 23.685 23.4105C21.273 24.6606 18.4774 25.375 15.5 25.375C12.5226 25.375 9.72701 24.6606 7.31503 23.4105C7.04681 23.2715 6.86818 23.0252 6.83425 22.7476C6.61712 20.9707 7.08015 19.1483 8.15024 17.6371Z" fill="#6B2BD8" />
                                  <path d="M6.56462 16.6293C6.54906 16.6509 6.5336 16.6725 6.51824 16.6942C5.27118 18.4554 4.70048 20.5528 4.87567 22.6205C4.09028 22.5128 3.32823 22.3394 2.5968 22.1068L2.44832 22.0595C2.17744 21.9734 1.98817 21.7512 1.96539 21.4926L1.9529 21.3509C1.94269 21.235 1.9375 21.1179 1.9375 21C1.9375 18.6493 3.99002 16.7316 6.56462 16.6293Z" fill="#6B2BD8" />
                                  <path d="M26.1248 22.6204C26.2999 20.5532 25.7295 18.4562 24.4829 16.6952C24.4673 16.6732 24.4516 16.6512 24.4359 16.6293C27.0102 16.7319 29.0625 18.6495 29.0625 21C29.0625 21.1179 29.0573 21.235 29.0471 21.3509L29.0346 21.4926C29.0118 21.7512 28.8226 21.9734 28.5517 22.0595L28.4032 22.1068C27.6719 22.3394 26.91 22.5127 26.1248 22.6204Z" fill="#6B2BD8" />
                                </svg>
                                <span>{employees}</span>
                              </span>

                              {/* Funding/Investment Status */}
                              <span className="meta-item">
                                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 30 27" fill="none">
                                  <path fillRule="evenodd" clipRule="evenodd" d="M19.0233 7.05137C19.2089 6.61633 19.7511 6.39904 20.2345 6.56603L27.6611 9.13175C27.8932 9.21195 28.0805 9.37185 28.1816 9.57628C28.2827 9.78071 28.2895 10.0129 28.2004 10.2218L25.3496 16.9058C25.164 17.3408 24.6217 17.5581 24.1384 17.3911C23.655 17.2241 23.4135 16.7361 23.5991 16.301L25.6388 11.5188L24.2807 12.063C21.2141 13.2918 18.8785 15.3852 17.4678 17.8832C17.3318 18.1241 17.0757 18.2918 16.7792 18.3342C16.4826 18.3766 16.1815 18.2886 15.9691 18.0976L11.249 13.8495L3.47444 20.8466C3.10832 21.1761 2.51473 21.1761 2.14861 20.8466C1.78249 20.5171 1.78249 19.9828 2.14861 19.6533L10.5861 12.0596C10.7619 11.9014 11.0004 11.8125 11.249 11.8125C11.4977 11.8125 11.7361 11.9014 11.9119 12.0596L16.4194 16.1163C18.0452 13.7301 20.4628 11.7456 23.518 10.5214L24.8762 9.97718L19.5626 8.14145C19.0792 7.97446 18.8378 7.48641 19.0233 7.05137Z" fill="#6B2BD8" />
                                </svg>
                                <span>{fundingInfo}</span>
                              </span>
                            </div>

                            <p className="mcSub">{oneLineIntro}</p>
                          </div>
                        </div>

                        <div className="rightScore">
                          <div className="iconHover" onClick={() => toggleSaveEntity(entity.user_id, 'startup', entityName, oneLineIntro)}>
                            <img src={plus} className="actionIcon" alt="remove save" />
                          </div>
                        </div>
                      </div>

                      <div className="chips">
                        {chips.slice(0, 4).map((chip, chipIndex) => (
                          <span key={chipIndex} className="chip">{chip}</span>
                        ))}
                      </div>

                      <div className="mcFoot">
                        <div className="seek"></div>
                        <div className="actions">
                          <InfoHover
                            score={"N/A"}  // Saved items don't have match percentage
                            caption="Saved Item"
                            small="This item is saved for later reference"
                            onRequest={() =>
                              openRequestIntro({
                                name: entityName,
                                intro: oneLineIntro,
                                user_id: entity.user_id,
                              })
                            }
                          />
                        </div>
                      </div>
                    </article>
                  );
                })}

                {savedData.saved_investors?.map((entity, index) => {
                  const entityName = entity.investor_name || 'Investor Name';
                  const oneLineIntro = entity.one_line_intro || 'No description provided';

                  // Extract location information
                  const location = entity.headquarter_city && entity.headquarter_country
                    ? `${entity.headquarter_city}, ${entity.headquarter_country}`
                    : entity.headquarter_city || entity.headquarter_country || entity.headquarter_region || 'Location not provided';

                  // Extract employees information
                  const employees = (() => {
                    if (entity.startups_funded_till_date) {
                      const label = String(entity.startups_funded_till_date).trim();
                      if (label) return label;
                    }
                    if (Array.isArray(entity.preferred_startup_portfolios) && entity.preferred_startup_portfolios.length > 0) {
                      return entity.preferred_startup_portfolios.join(', ');
                    }
                    if (entity.preferred_startup_portfolios) {
                      return String(entity.preferred_startup_portfolios);
                    }
                    return 'Portfolio size not specified';
                  })();

                  // Extract funding/investment information
                  let fundingInfo = 'Funding info not specified';
                  if (entity.currently_investing) {
                    fundingInfo = 'Currently Investing';
                  } else if (entity.funding_amount) {
                    fundingInfo = entity.funding_amount;
                  }

                  // Extract relevant data for chips
                  const chips = buildInvestorChips(entity);
                  const isApproved = isApprovedStatus(entity.adminApproved, entity.status);

                  const logoSrc = getEntityLogo(entity);

                  return (
                    <article key={`saved-investor-${entity.user_id || index}`} className="matchCard">
                      <div className="mcRowTop">
                        <div className="leftTitle">
                          <img className="badge" src={logoSrc} alt={`${entityName} logo`} />
                          <div className="titleStack">
                            <div className="titleLine">
                              <h4 className="mcTitle">{entityName}</h4>
                              {isApproved && <span className="verified" aria-label="verified" />}
                            </div>

                            {/* meta icons and labels under the name - aligned with CompanyProfile component */}
                            <div className="company-meta">
                              {/* Location */}
                              <span className="meta-item">
                                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 32 29" fill="none">
                                  <path fillRule="evenodd" clipRule="evenodd" d="M16 2.71875C8.8203 2.71875 3 7.9934 3 14.5C3 21.0066 8.8203 26.2812 16 26.2812C23.1797 26.2812 29 21.0066 29 14.5C29 7.9934 23.1797 2.71875 16 2.71875ZM11.3958 5.44384C7.62022 7.02295 5 10.4842 5 14.5C5 20.0056 9.92487 24.4688 16 24.4688C21.7521 24.4688 26.473 20.4676 26.9588 15.3689L26.3443 14.812C26.1163 14.6053 25.9265 14.3668 25.7823 14.1054L24.3422 11.4952C24.1739 11.1901 23.7252 11.1241 23.459 11.3653C23.1757 11.622 22.7612 11.7194 22.376 11.6197L20.6788 11.1802C20.0342 11.0133 19.3653 11.3635 19.2027 11.9528C19.0812 12.3934 19.2784 12.8557 19.6953 13.1076L20.4776 13.5802C21.2652 14.0561 21.3756 15.0659 20.7062 15.6725L20.4394 15.9143C20.1581 16.1693 20 16.515 20 16.8756V17.372C20 17.8647 19.8523 18.3482 19.5725 18.7707L17.8197 21.4182C17.3112 22.1863 16.3953 22.6562 15.4069 22.6562C14.6299 22.6562 14 22.0854 14 21.3813V19.9657C14 18.854 13.2532 17.8543 12.1142 17.4414L11.242 17.1252C9.93303 16.6507 9.16524 15.4142 9.39701 14.154L9.40639 14.1029C9.46827 13.7665 9.59945 13.4436 9.7931 13.1511L9.91231 12.971C10.5646 11.9858 11.8299 11.4785 13.0731 11.7039L14.6436 11.9885C15.4098 12.1274 16.1654 11.7099 16.3801 11.029L16.658 10.1473C16.8563 9.51829 16.5322 8.85051 15.8866 8.55796L15 8.15625L14.8787 8.2662C14.3161 8.77606 13.553 9.0625 12.7574 9.0625H12.5162C12.1857 9.0625 11.868 9.18218 11.6343 9.39395C11.2563 9.73648 10.6776 9.82263 10.1995 9.606C9.55247 9.31282 9.31781 8.58253 9.68998 8.02039L11.3958 5.44384Z" fill="#6B2BD8" />
                                </svg>
                                <span>{location}</span>
                              </span>

                              {/* Employees */}
                              <span className="meta-item">
                                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 31 28" fill="none">
                                  <path fillRule="evenodd" clipRule="evenodd" d="M10.6563 7.875C10.6563 5.45875 12.8249 3.5 15.5 3.5C18.1751 3.5 20.3438 5.45875 20.3438 7.875C20.3438 10.2912 18.1751 12.25 15.5 12.25C12.8249 12.25 10.6563 10.2912 10.6563 7.875Z" fill="#6B2BD8" />
                                  <path fillRule="evenodd" clipRule="evenodd" d="M20.3438 11.375C20.3438 9.442 22.0786 7.875 24.2188 7.875C26.3589 7.875 28.0938 9.442 28.0938 11.375C28.0938 13.308 26.3589 14.875 24.2188 14.875C22.0786 14.875 20.3438 13.308 20.3438 11.375Z" fill="#6B2BD8" />
                                  <path fillRule="evenodd" clipRule="evenodd" d="M2.90625 11.375C2.90625 9.442 4.64115 7.875 6.78125 7.875C8.92135 7.875 10.6563 9.442 10.6563 11.375C10.6563 13.308 8.92135 14.875 6.78125 14.875C4.64115 14.875 2.90625 13.308 2.90625 11.375Z" fill="#6B2BD8" />
                                  <path fillRule="evenodd" clipRule="evenodd" d="M8.15024 17.6371C9.69762 15.4518 12.4108 14 15.5 14C18.5896 14 21.3031 15.4522 22.8503 17.6379C23.92 19.149 24.3828 20.9711 24.1658 22.7476C24.1318 23.0252 23.9532 23.2715 23.685 23.4105C21.273 24.6606 18.4774 25.375 15.5 25.375C12.5226 25.375 9.72701 24.6606 7.31503 23.4105C7.04681 23.2715 6.86818 23.0252 6.83425 22.7476C6.61712 20.9707 7.08015 19.1483 8.15024 17.6371Z" fill="#6B2BD8" />
                                  <path d="M6.56462 16.6293C6.54906 16.6509 6.5336 16.6725 6.51824 16.6942C5.27118 18.4554 4.70048 20.5528 4.87567 22.6205C4.09028 22.5128 3.32823 22.3394 2.5968 22.1068L2.44832 22.0595C2.17744 21.9734 1.98817 21.7512 1.96539 21.4926L1.9529 21.3509C1.94269 21.235 1.9375 21.1179 1.9375 21C1.9375 18.6493 3.99002 16.7316 6.56462 16.6293Z" fill="#6B2BD8" />
                                  <path d="M26.1248 22.6204C26.2999 20.5532 25.7295 18.4562 24.4829 16.6952C24.4673 16.6732 24.4516 16.6512 24.4359 16.6293C27.0102 16.7319 29.0625 18.6495 29.0625 21C29.0625 21.1179 29.0573 21.235 29.0471 21.3509L29.0346 21.4926C29.0118 21.7512 28.8226 21.9734 28.5517 22.0595L28.4032 22.1068C27.6719 22.3394 26.91 22.5127 26.1248 22.6204Z" fill="#6B2BD8" />
                                </svg>
                                <span>{employees}</span>
                              </span>

                              {/* Funding/Investment Status */}
                              <span className="meta-item">
                                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 30 27" fill="none">
                                  <path fillRule="evenodd" clipRule="evenodd" d="M19.0233 7.05137C19.2089 6.61633 19.7511 6.39904 20.2345 6.56603L27.6611 9.13175C27.8932 9.21195 28.0805 9.37185 28.1816 9.57628C28.2827 9.78071 28.2895 10.0129 28.2004 10.2218L25.3496 16.9058C25.164 17.3408 24.6217 17.5581 24.1384 17.3911C23.655 17.2241 23.4135 16.7361 23.5991 16.301L25.6388 11.5188L24.2807 12.063C21.2141 13.2918 18.8785 15.3852 17.4678 17.8832C17.3318 18.1241 17.0757 18.2918 16.7792 18.3342C16.4826 18.3766 16.1815 18.2886 15.9691 18.0976L11.249 13.8495L3.47444 20.8466C3.10832 21.1761 2.51473 21.1761 2.14861 20.8466C1.78249 20.5171 1.78249 19.9828 2.14861 19.6533L10.5861 12.0596C10.7619 11.9014 11.0004 11.8125 11.249 11.8125C11.4977 11.8125 11.7361 11.9014 11.9119 12.0596L16.4194 16.1163C18.0452 13.7301 20.4628 11.7456 23.518 10.5214L24.8762 9.97718L19.5626 8.14145C19.0792 7.97446 18.8378 7.48641 19.0233 7.05137Z" fill="#6B2BD8" />
                                </svg>
                                <span>{fundingInfo}</span>
                              </span>
                            </div>

                            <p className="mcSub">{oneLineIntro}</p>
                          </div>
                        </div>

                        <div className="rightScore">
                          <div className="iconHover" onClick={() => toggleSaveEntity(entity.user_id, 'investor', entityName, oneLineIntro)}>
                            <img src={plus} className="actionIcon" alt="remove save" />
                          </div>
                        </div>
                      </div>

                      <div className="chips">
                        {chips.slice(0, 4).map((chip, chipIndex) => (
                          <span key={chipIndex} className="chip">{chip}</span>
                        ))}
                      </div>

                      <div className="mcFoot">
                        <div className="seek"></div>
                        <div className="actions">
                          <InfoHover
                            score={"N/A"}  // Saved items don't have match percentage
                            caption="Saved Item"
                            small="This item is saved for later reference"
                            onRequest={() =>
                              openRequestIntro({
                                name: entityName,
                                intro: oneLineIntro,
                                user_id: entity.user_id,
                              })
                            }
                          />
                        </div>
                      </div>
                    </article>
                  );
                })}
              </>
            ) : (
              <div className="no-matches">No saved items yet. Click the + button on matches to save them.</div>
            )
          ) : (
            <div className="no-matches">No matches found at this time. Check back later for new recommendations.</div>
          )}
        </main>
      </div>

      {/* POPUP MODAL */}
      {showModal && (
        <div
          className="modalOverlay"
          onClick={(e) => {
            if (e.target.classList.contains("modalOverlay")) closeModal();
          }}
        >
          <div className="modalCard" role="dialog" aria-modal="true">
            <header className="modalHead">
              <h3>Request Introduction</h3>
            </header>

            <div className="modalCompany">
              <div className="mcAvatar" />
              <div>
                <div className="mcName">{modalData.name}</div>
                <div className="mcIntro">{modalData.intro}</div>
              </div>
            </div>

            <label className="modalLabel" htmlFor="introMsg">Introduction Message</label>
            <textarea
              id="introMsg"
              className="modalTextarea"
              maxLength={500}
              value={introMsg}
              onChange={(e) => setIntroMsg(e.target.value)}
              placeholder="Write a short message for the introducer"
            />
            <div className="charCount">{introMsg.length}/500 characters</div>

            <footer className="modalActions">
              <button style={{ fontFamily: "Poppins" }} className="btn ghost" onClick={closeModal}>Cancel</button>
              <button style={{ fontFamily: "Poppins" }}
                className="btn primary"
                onClick={handleSend}
                disabled={introMsg.trim().length === 0}
              >
                Send Request
              </button>
            </footer>
          </div>
        </div>
      )}




      {/* STYLES */}
      <style>{`
  :root{
    --bg:#0b0d12; --text:#eaf0ff; --muted:#aeb9d6;
    --card:#0f141c; --card2:#0e1722; --border:#1b2231;
    --pill:#0f1b25; --chipBorder:#2a2f3b;
  }
  .dashPage{padding:34px 20px 48px; color:var(--text); font-family:Inter, system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif; max-width:1260px; margin:0 auto}
  .welcome h1{margin:0 0 6px; font-family: Poppins; font-size:clamp(26px,3.2vw,36px); font-weight:900}
  .welcome p{margin:0; color:var(--muted);font-family: Poppins;}
  .kpiRow{display:grid; grid-template-columns:repeat(4,1fr); gap:22px; margin-top:22px}
  .kpiCard{position:relative; min-height:120px; cursor:pointer; padding:18px 20px; background:#0d0e13; border:1px solid var(--border); border-radius:16px}
  .kpiContent{padding-right:60px}
  .kpiTitle{font-size:14px; color:var(--muted);font-weight:700;font-family: Poppins;}
  .kpiValue span{display:inline-block; margin-top:6px; font-size:32px; font-weight:800; color:#fff;font-family: Poppins;}
  .kpiIcon{position:absolute; right:16px; top:50%; transform:translateY(-50%)}

  .mainGrid{display:grid; grid-template-columns:1fr 380px; gap:24px; margin-top:26px}
  .matchHeader{display:flex; align-items:flex-start; justify-content:space-between; margin:0 0 14px}
  .headTitle{margin:0; font-size:24px; font-weight:900;font-family: Poppins;}
  .headSub{margin:6px 0 0; color:var(--muted);font-family: Poppins;}

  .matchCard{
    position:relative; background:#0d0e13;
    border:1px solid var(--border); border-radius:14px; padding:18px 20px 16px; margin-bottom:18px;
    box-shadow:0 1px 0 rgba(0,0,0,.3), 0 20px 40px rgba(0,0,0,.25);
  }
  .mcRowTop{display:flex; align-items:flex-start; justify-content:space-between; gap:16px}
  .leftTitle{display:flex; align-items:flex-start; gap:12px}
  .badge{
    width:48px;
    height:48px;
    border-radius:999px;
    object-fit:cover;
    background:#0d1220;
    box-shadow:0 6px 18px rgba(0,0,0,.45), inset 0 0 0 2px rgba(255,255,255,.06), 0 0 0 3px #0b0d12;
    transform:translateY(-6px);
    flex:0 0 48px;
  }

  .titleStack{display:flex; flex-direction:column; gap:2px}
  .titleLine{display:flex; align-items:center; gap:8px}
  .mcTitle{margin:0; font-size:18px; font-weight:800;font-family: Poppins;}
  .verified{width:14px; height:14px; border-radius:50%; background:#12d17d}
  .mcSub{margin:6px 0 0; color:var(--muted);font-family: Poppins;}

  /* new meta row under the name */
  .company-meta{display:flex; gap:18px; align-items:center; margin-top:4px}
  .meta-item{display:inline-flex; align-items:center; gap:6px; color:var(--muted); font-size:13px}
  .meta-item svg{display:block}

  .chips{display:flex; flex-wrap:wrap; gap:10px; margin:12px 50px 8px}
  .chip{padding:8px 12px; border-radius:999px; background:#0e1118; border:1px solid var(--chipBorder); color:#e7ecff; font-size:12px; box-shadow:inset 0 -1px 0 rgba(255,255,255,.03);}

  .mcFoot{display:flex; align-items:center; justify-content:space-between; margin-top:4px}
  .seek{color:#cbd7ff; font-size:14px}
  .actions{display:flex; gap:10px}

  /* ICON HOVER ONLY ON ICON */
  .actionIcon{width:32px; height:32px; display:block; cursor:pointer}
  .iconHover{position:relative; display:inline-block}
  .iconHover .tip{position:absolute; opacity:0; transform:translateY(6px) scale(.98); transition:opacity .18s ease, transform .18s ease; z-index:40; pointer-events:none}
  .iconHover.open .tip{opacity:1; transform:translateY(0) scale(1); pointer-events:auto}
  .tip-info{
    right:0;
    top:auto;
    bottom:calc(100% + 12px);
  }
  .tipCard{width:280px; border-radius:16px; padding:14px; background:radial-gradient(140% 100% at 0 0, rgba(124,77,255,.25), rgba(34,193,255,.18)), rgba(16,20,28,.92); border:1px solid rgba(124,77,255,.35); box-shadow:0 18px 40px rgba(0,0,0,.45), inset 0 0 0 1px rgba(255,255,255,.04); backdrop-filter:blur(10px)}
  .tipScore{font-size:36px; font-weight:900; text-align:center; color:#c9b3ff}
  .tipCap{margin-top:-4px; text-align:center; color:#e8e8f7; font-weight:800}
  .tipSmall{margin-top:8px; font-size:12px; color:#a8c4ff; text-align:center}
  .tipBtn{margin-top:10px; width:100%; height:36px; border-radius:10px; font-weight:800; border:1px solid transparent; cursor:pointer}
  .tipBtn.primary{background:linear-gradient(90deg,#6b26d9,#3f39e6); color:#fff; border-color:#3d2fd8}

  /* MODAL */
  .modalOverlay{position:fixed; inset:0; background:rgba(0,0,0,.55); display:grid; place-items:center; z-index:1000; padding:20px}
  .modalCard{width:min(720px, 96vw); border-radius:18px; background:#0f1218; border:1px solid #1f2636; box-shadow:0 25px 60px rgba(0,0,0,.5); padding:22px}
  .modalHead h3{margin:0 0 18px; font-size:22px; font-weight:900;font-family: Poppins;}
  .modalCompany{display:flex; gap:14px; align-items:center; background:#0d1117; border:1px solid #222a3b; border-radius:14px; padding:14px; margin-bottom:18px}
  .mcAvatar{width:56px; height:56px; border-radius:999px; background:radial-gradient(120% 120% at 30% 20%, rgba(124,77,255,.35), rgba(34,193,255,.15)), #0d1220}
  .mcName{font-weight:800; font-size:20px;font-family: Poppins;}
  .mcIntro{color:var(--muted); font-size:13px; margin-top:2px;font-family: Poppins;}
  .modalLabel{display:block; font-weight:700; margin:10px 0 8px;font-family: Poppins;}
  .modalTextarea{width:100%; min-height:200px; resize:vertical; background:#0b0f15; color:#eaf0ff; border:1px solid #223047; border-radius:12px; padding:12px 14px; outline:none}
  .modalTextarea:focus{border-color:#3a49ff}
  .charCount{margin-top:6px; font-size:12px; color:#9fb0d6;font-family: Poppins;}
  .modalActions{display:flex; justify-content:flex-end; gap:10px; margin-top:18px}
  .btn{height:40px; padding:0 16px; border-radius:12px; font-weight:800; cursor:pointer; border:1px solid transparent}
  .btn.ghost{background:#0e131b; color:#eaf0ff; border-color:#233148;}
  .btn.primary{background:#6b26d9; color:#fff; border-color:#3d2fd8}
  .btn:disabled{opacity:.6; cursor:not-allowed}

  .loading, .error, .no-matches{padding:20px; text-align:center; color:var(--muted); font-style:italic}

  @media (max-width:1120px){ .kpiRow{grid-template-columns:repeat(2,1fr)} .mainGrid{grid-template-columns:1fr} }
  @media (max-width:560px){ .kpiRow{grid-template-columns:1fr} }
      `}</style>
    </section>
  );
}
