import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import useAdminIdentity from "./useAdminIdentity.js";
import nexusLogo from "./images/Nexus Icon.png";
import profileLock from "./images/Profile Lock 4.png";
import { fetchPendingInvestors, updateUserStatus } from "../services/adminUsersApi.js";

const metaIcons = {
  location: (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
      <path
        fillRule="evenodd"
        d="M10 1.667c-3.22 0-5.833 2.613-5.833 5.833 0 4.148 4.696 9.142 5.177 9.648a1.042 1.042 0 0 0 1.482 0c.48-.506 5.174-5.5 5.174-9.648 0-3.22-2.613-5.833-5.833-5.833Zm0 8.333A2.5 2.5 0 1 1 10 5a2.5 2.5 0 0 1 0 5Z"
        clipRule="evenodd"
      />
    </svg>
  ),
  focus: (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
      <path d="M10 3.333a6.667 6.667 0 1 0 0 13.334 6.667 6.667 0 0 0 0-13.334ZM9.167 5h1.666a.833.833 0 0 1 0 1.667H9.167A1.667 1.667 0 0 0 7.5 8.333h5a.833.833 0 0 1 0 1.667h-5a1.667 1.667 0 0 0 1.667 1.667h1.666a.833.833 0 1 1 0 1.666H10v.834a.833.833 0 0 1-1.667 0v-.834A3.333 3.333 0 0 1 5 9.167a3.333 3.333 0 0 1 3.333-3.334V5A.833.833 0 0 1 10 5Z" />
    </svg>
  ),
  stage: (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
      <path d="M5.833 2.5H3.333a.833.833 0 0 0-.833.833v12.5c0 .46.373.834.833.834h2.5v-14.167Zm1.667 0h5.833a.833.833 0 0 1 .833.833v12.5a.833.833 0 0 1-.833.834H7.5V2.5Zm10 .833v12.5a.833.833 0 0 1-.833.834h-2.5v-14.167h2.5a.833.833 0 0 1 .833.833Z" />
    </svg>
  ),
  check: (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
      <path d="M7.5 13.333 4.167 10l1.178-1.178L7.5 11.178l7.155-7.156L15.833 5l-8.333 8.333Z" />
    </svg>
  ),
};

const extractUsername = (record = {}) => {
  const raw =
    record.userName ||
    record.username ||
    record.user_name ||
    record?.user?.userName ||
    record?.user?.username ||
    record?.user?.user_name ||
    record?.auth?.user_name ||
    record?.auth?.userName ||
    record?.auth?.username ||
    "";
  return typeof raw === "string" ? raw.trim() : "";
};

const normalizeInvestorTags = (investor = {}) => {
  const tags = new Set();
  (investor.investmentFocus ?? []).forEach((value) => value && tags.add(value));
  (investor.technologySectors ?? []).forEach((value) => value && tags.add(value));
  (investor.technologyFocus ?? []).forEach((focus) => focus?.label && tags.add(focus.label));
  (investor.checkSize ?? []).forEach((value) => value && tags.add(value));
  (investor.interestedRevenueStatus ?? []).forEach((value) => {
    if (value === "pre") tags.add("Pre-Revenue");
    else if (value) tags.add(value);
  });
  (investor.collaborationGoals ?? []).forEach((value) => value && tags.add(value));
  (investor.investmentStage ?? []).forEach((value) => value && tags.add(value));
  (investor.interestedStages ?? []).forEach((value) => value && tags.add(value));
  if (investor.currentlyInvesting) tags.add("Actively Investing");
  (investor.investmentStyle ?? []).forEach((value) => value && tags.add(value));
  if (investor.fundingAmount) tags.add(`Funding: ${investor.fundingAmount}`);
  if (investor.startupsFundedTillDate)
    tags.add(`Funded: ${investor.startupsFundedTillDate}`);
  return [...tags];
};

const formatLocation = (investor = {}) => {
  const parts = [
    investor.headquarterCity || investor.city,
    investor.headquarterCountry || investor.country,
  ].filter(Boolean);
  return parts.join(", ");
};

const buildTechnologyGroups = (investor = {}) => {
  const taxonomy = investor.technologyTaxonomy ?? [];
  const sectors = taxonomy.map((category) => ({
    id: category.id,
    label: category.label,
    summary: category.summary,
    groups: (category.groups ?? []).map((group) => ({
      id: group.id,
      label: group.label,
      items: group.items ?? [],
    })),
  }));

  if (sectors.length > 0) {
    return sectors;
  }

  return (investor.technologyFocus ?? []).map((focus) => ({
    id: focus.id,
    label: focus.label,
    summary: focus.summary,
    groups: [],
  }));
};

export default function InvestorApprovals() {
  const navigate = useNavigate();
  const {
    avatarSrc,
    avatarFailed,
    setAvatarFailed,
    displayName,
    initials,
    handleLogout,
  } = useAdminIdentity();

  const [investors, setInvestors] = useState([]);
  const [fetchState, setFetchState] = useState({ loading: true, error: null });
  const [actionState, setActionState] = useState({});
  const [actionMessage, setActionMessage] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    setFetchState({ loading: true, error: null });

    fetchPendingInvestors({ signal: controller.signal })
      .then(({ investors: pending = [] }) => {
        setInvestors(pending);
        setFetchState({ loading: false, error: null });
      })
      .catch((error) => {
        if (error.name === "AbortError") return;
        setInvestors([]);
        setFetchState({
          loading: false,
          error: error.message || "Failed to load pending investors.",
        });
      });

    return () => controller.abort();
  }, []);

  const sortedInvestors = useMemo(
    () =>
      [...investors].sort((a, b) => {
        const firstLabel = (a.organization || `${a.firstName ?? ""} ${a.lastName ?? ""}` || "")
          .trim()
          .toLowerCase();
        const secondLabel = (b.organization || `${b.firstName ?? ""} ${b.lastName ?? ""}` || "")
          .trim()
          .toLowerCase();
        return firstLabel.localeCompare(secondLabel);
      }),
    [investors]
  );

  const updateStatus = async (id, status) => {
    if (!id) return;
    setActionState((prev) => ({ ...prev, [id]: true }));
    setActionMessage(null);

    try {
      await updateUserStatus(id, status);
      setInvestors((prev) => prev.filter((investor) => investor.id !== id));
      setActionMessage({ type: "success", message: `Investor ${status} successfully.` });
    } catch (error) {
      setActionMessage({
        type: "error",
        message:
          error instanceof Error
            ? error.message
            : "Unable to update investor status. Please try again.",
      });
    } finally {
      setActionState((prev) => ({ ...prev, [id]: false }));
    }
  };

  const handleApprove = (id) => updateStatus(id, "approved");

  const handleDecline = (id) => updateStatus(id, "rejected");

  const handleViewDetails = (investor) => {
    const userName = extractUsername(investor);
    if (!userName) {
      setActionMessage({
        type: "error",
        message: "Unable to open profile. Username not available for this application.",
      });
      return;
    }
    if (typeof window !== "undefined") {
      const path = `/profilepage/investor/${encodeURIComponent(userName)}`;
      const url = new URL(path, window.location.origin);
      url.searchParams.set("source", "admin-investor-approvals");
      if (investor.id) {
        url.searchParams.set("userId", investor.id);
      }
      window.open(url.toString(), "_blank", "noopener,noreferrer");
    }
  };

  return (
    <div className="db-wrap">
      <aside className="db-sidebar">
        <div className="db-user">
          {avatarSrc && !avatarFailed ? (
            <img
              className="db-avatar"
              src={avatarSrc}
              alt={displayName}
              onError={() => setAvatarFailed(true)}
            />
          ) : (
            <div className="db-avatar-placeholder" aria-hidden="true">
              {initials}
            </div>
          )}
          <div className="db-username">{displayName}</div>
        </div>

        <nav className="db-nav">
          <button className="db-item" onClick={() => navigate("/admin/dashboard")}>
            <span className="db-ic">
              <svg width="18" height="18" viewBox="0 0 15 14" fill="none">
                <path
                  d="M1 2.333c0-.354.137-.693.381-.943C1.625 1.14 1.955 1 2.3 1H6.2v12H2.3A1.3 1.3 0 0 1 1 11.667V2.333ZM8.8 1h3.9A1.3 1.3 0 0 1 14 2.333V5.667H8.8V1Zm0 7.333H14v3.334A1.3 1.3 0 0 1 12.7 13H8.8V8.333Z"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            <span className="db-label">Dashboard</span>
          </button>

          <div className="db-group">
            <div className="db-group-head">
              <span className="db-ic">
                <svg width="18" height="18" viewBox="0 0 14 14" fill="none">
                  <path
                    d="M13 5.667V12a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1h7"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M4.333 5.666 7.667 8.333 12.667 1.333"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <span className="db-label">Approvals</span>
            </div>
            <div className="db-sub">
              <button onClick={() => navigate("/admin/startup-approvals")}>
                <span className="db-dot" /> Pending Startups
              </button>
              <button className="is-on">
                <span className="db-dot" /> Pending Investors
              </button>
            </div>
          </div>

          <div className="db-group">
            <div className="db-group-head">
              <span className="db-ic">
                <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
                  <path
                    d="M10 10a3.5 3.5 0 1 0-3.5-3.5A3.5 3.5 0 0 0 10 10Zm6.5 8a6.5 6.5 0 0 0-13 0"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <span className="db-label">Users</span>
            </div>
            <div className="db-sub">
              <button onClick={() => navigate("/admin/user-approvals")}>
                <span className="db-dot" /> All Users
              </button>
            </div>
          </div>
        </nav>

        <div className="db-side-bottom">
          <img className="db-side-logo" src={nexusLogo} alt="Nexus" />
          <button className="db-logout" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </aside>

      <main className="db-main">
        <div className="db-topbar">
          <div className="db-breadcrumb">
            <span className="b-strong">Dashboards</span>
            <span className="b-sep">/</span>
            <span className="b-dim">Pending Investors</span>
          </div>
        </div>

        <div className="db-row-head">
          <div className="db-today">Today ▾</div>
        </div>

        <section className="appr-panel">
          <div className="appr-scroll">
            {actionMessage && (
              <div
                className={`appr-empty ${actionMessage.type === "error" ? "error" : "success"
                  }`}
              >
                {actionMessage.message}
              </div>
            )}

            {fetchState.loading && (
              <div className="appr-empty">Loading pending investor applications...</div>
            )}

            {!fetchState.loading && fetchState.error && (
              <div className="appr-empty error">{fetchState.error}</div>
            )}

            {!fetchState.loading && !fetchState.error && sortedInvestors.length === 0 && (
              <div className="appr-empty">No pending investor applications found.</div>
            )}

            {!fetchState.loading &&
              !fetchState.error &&
              sortedInvestors.map((investor) => {
                const location = formatLocation(investor);
                const tags = normalizeInvestorTags(investor);
                const technologies = buildTechnologyGroups(investor);

                return (
                  <article key={investor.id} className="appr-card">
                    <div className="appr-inner">
                      <div className="appr-head">
                        <div className="appr-name-row">
                          <img className="appr-logo" src={investor.logoUrl || profileLock} alt="" />
                          <div>
                            <h3 className="appr-name">
                              {investor.investorName?.trim() || investor.organization || `${investor.firstName ?? ""} ${investor.lastName ?? ""}`.trim() || "Unnamed Investor"}
                            </h3>
                            {investor.oneLineIntro && (
                              <p className="appr-subtitle">{investor.oneLineIntro}</p>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="appr-meta">
                        {location && (
                          <span>
                            <span className="appr-meta-icon" aria-hidden>
                              {metaIcons.location}
                            </span>
                            {location}
                          </span>
                        )}
                        {(investor.investmentFocus ?? []).length > 0 && (
                          <span>
                            <span className="appr-meta-icon" aria-hidden>
                              {metaIcons.focus}
                            </span>
                            {(investor.investmentFocus ?? []).join(", ")}
                          </span>
                        )}
                        {(investor.investmentStage ?? []).length > 0 && (
                          <span>
                            <span className="appr-meta-icon" aria-hidden>
                              {metaIcons.stage}
                            </span>
                            {(investor.investmentStage ?? []).join(", ")}
                          </span>
                        )}
                        {(investor.checkSize ?? []).length > 0 && (
                          <span>
                            <span className="appr-meta-icon" aria-hidden>
                              {metaIcons.check}
                            </span>
                            {(investor.checkSize ?? []).join(", ")}
                          </span>
                        )}
                      </div>

                      <p className="appr-about">
                        {investor.profileOverview ||
                          investor.oneLineIntro ||
                          "Pending investor application awaiting review."}
                      </p>

                      {tags.length > 0 && (
                        <div className="appr-tags">
                          {tags.map((tag) => (
                            <span key={tag} className="appr-tag">
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="appr-actions">
                        <button
                          className="appr-explore"
                          onClick={() => handleViewDetails(investor)}
                        >
                          View Details
                        </button>
                        <div className="appr-cta">
                          <button
                            className="appr-approve"
                            onClick={() => handleApprove(investor.id)}
                            disabled={Boolean(actionState[investor.id])}
                          >
                            {actionState[investor.id] ? "Updating..." : "Approve"}
                          </button>
                          <button
                            className="appr-decline"
                            onClick={() => handleDecline(investor.id)}
                            disabled={Boolean(actionState[investor.id])}
                          >
                            {actionState[investor.id] ? "Updating..." : "Decline"}
                          </button>
                        </div>
                      </div>

                      <div className="appr-footer">
                        <div className="appr-foot-item">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="18"
                            height="19"
                            viewBox="0 0 18 19"
                            fill="none"
                          >
                            <path
                              d="M9 0C8.01109 0 7.04439 0.293245 6.22215 0.842652C5.3999 1.39206 4.75904 2.17295 4.3806 3.08658C4.00216 4.00021 3.90315 5.00555 4.09607 5.97545C4.289 6.94536 4.7652 7.83627 5.46447 8.53553C6.16373 9.2348 7.05464 9.711 8.02455 9.90393C8.99445 10.0969 9.99979 9.99784 10.9134 9.6194C11.827 9.24096 12.6079 8.6001 13.1573 7.77785C13.7068 6.95561 14 5.98891 14 5C14 3.67392 13.4732 2.40215 12.5355 1.46447C11.5979 0.526784 10.3261 0 9 0ZM9 8C8.40666 8 7.82664 7.82405 7.33329 7.49441C6.83994 7.16476 6.45542 6.69623 6.22836 6.14805C6.0013 5.59987 5.94189 4.99667 6.05764 4.41473C6.1734 3.83279 6.45912 3.29824 6.87868 2.87868C7.29824 2.45912 7.83279 2.1734 8.41473 2.05764C8.99667 1.94189 9.59987 2.0013 10.1481 2.22836C10.6962 2.45542 11.1648 2.83994 11.4944 3.33329C11.8241 3.82664 12 4.40666 12 5C12 5.79565 11.6839 6.55871 11.1213 7.12132C10.5587 7.68393 9.79565 8 9 8ZM18 19V18C18 16.1435 17.2625 14.363 15.9497 13.0503C14.637 11.7375 12.8565 11 11 11H7C5.14348 11 3.36301 11.7375 2.05025 13.0503C0.737498 14.363 0 16.1435 0 18V19H2V18C2 16.6739 2.52678 15.4021 3.46447 14.4645C4.40215 13.5268 5.67392 13 7 13H11C12.3261 13 13.5979 13.5268 14.5355 14.4645C15.4732 15.4021 16 16.6739 16 18V19H18Z"
                              fill="white"
                              fillOpacity="0.5"
                            />
                          </svg>
                          <span className="muted">Investor Details</span>
                        </div>

                        <div className="appr-foot-grid">
                          <div>
                            <span className="muted">First Name:</span> {investor.firstName || "—"}
                          </div>
                          <div>
                            <span className="muted">Organization:</span> {investor.organization || "—"}
                          </div>
                          <div>
                            <span className="muted">Last Name:</span> {investor.lastName || "—"}
                          </div>
                          <div>
                            <span className="muted">Role:</span> {investor.role || "—"}
                          </div>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
          </div>
        </section>
      </main>

      <aside className="db-rail" />
    </div>
  );
}
