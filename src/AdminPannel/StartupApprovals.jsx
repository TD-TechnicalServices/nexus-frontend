import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import useAdminIdentity from "./useAdminIdentity.js";
import nexusLogo from "./images/Nexus Icon.png";
import profileLock from "./images/Profile Lock 4.png";
import { fetchPendingStartups, updateUserStatus } from "../services/adminUsersApi.js";

const metaIcons = {
  location: (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 32 29" fill="none"><path fill-rule="evenodd" clip-rule="evenodd" d="M16 2.71875C8.8203 2.71875 3 7.9934 3 14.5C3 21.0066 8.8203 26.2812 16 26.2812C23.1797 26.2812 29 21.0066 29 14.5C29 7.9934 23.1797 2.71875 16 2.71875ZM11.3958 5.44384C7.62022 7.02295 5 10.4842 5 14.5C5 20.0056 9.92487 24.4688 16 24.4688C21.7521 24.4688 26.473 20.4676 26.9588 15.3689L26.3443 14.812C26.1163 14.6053 25.9265 14.3668 25.7823 14.1054L24.3422 11.4952C24.1739 11.1901 23.7252 11.1241 23.459 11.3653C23.1757 11.622 22.7612 11.7194 22.376 11.6197L20.6788 11.1802C20.0342 11.0133 19.3653 11.3635 19.2027 11.9528C19.0812 12.3934 19.2784 12.8557 19.6953 13.1076L20.4776 13.5802C21.2652 14.0561 21.3756 15.0659 20.7062 15.6725L20.4394 15.9143C20.1581 16.1693 20 16.515 20 16.8756V17.372C20 17.8647 19.8523 18.3482 19.5725 18.7707L17.8197 21.4182C17.3112 22.1863 16.3953 22.6562 15.4069 22.6562C14.6299 22.6562 14 22.0854 14 21.3813V19.9657C14 18.854 13.2532 17.8543 12.1142 17.4414L11.242 17.1252C9.93303 16.6507 9.16524 15.4142 9.39701 14.154L9.40639 14.1029C9.46827 13.7665 9.59945 13.4436 9.7931 13.1511L9.91231 12.971C10.5646 11.9858 11.8299 11.4785 13.0731 11.7039L14.6436 11.9885C15.4098 12.1274 16.1654 11.7099 16.3801 11.029L16.658 10.1473C16.8563 9.51829 16.5322 8.85051 15.8866 8.55796L15 8.15625L14.8787 8.2662C14.3161 8.77606 13.553 9.0625 12.7574 9.0625H12.5162C12.1857 9.0625 11.868 9.18218 11.6343 9.39395C11.2563 9.73648 10.6776 9.82263 10.1995 9.606C9.55247 9.31282 9.31781 8.58253 9.68998 8.02039L11.3958 5.44384Z" fill="#6B2BD8"></path></svg>
  ),
  team: (
    <svg xmlns="http://www.w3.org/2000/svg" width="31" height="28" viewBox="0 0 31 28" fill="none"><path fill-rule="evenodd" clip-rule="evenodd" d="M10.6563 7.875C10.6563 5.45875 12.8249 3.5 15.5 3.5C18.1751 3.5 20.3438 5.45875 20.3438 7.875C20.3438 10.2912 18.1751 12.25 15.5 12.25C12.8249 12.25 10.6563 10.2912 10.6563 7.875Z" fill="#6B2BD8"></path><path fill-rule="evenodd" clip-rule="evenodd" d="M20.3438 11.375C20.3438 9.442 22.0786 7.875 24.2188 7.875C26.3589 7.875 28.0938 9.442 28.0938 11.375C28.0938 13.308 26.3589 14.875 24.2188 14.875C22.0786 14.875 20.3438 13.308 20.3438 11.375Z" fill="#6B2BD8"></path><path fill-rule="evenodd" clip-rule="evenodd" d="M2.90625 11.375C2.90625 9.442 4.64115 7.875 6.78125 7.875C8.92135 7.875 10.6563 9.442 10.6563 11.375C10.6563 13.308 8.92135 14.875 6.78125 14.875C4.64115 14.875 2.90625 13.308 2.90625 11.375Z" fill="#6B2BD8"></path><path fill-rule="evenodd" clip-rule="evenodd" d="M8.15024 17.6371C9.69762 15.4518 12.4108 14 15.5 14C18.5896 14 21.3031 15.4522 22.8503 17.6379C23.92 19.149 24.3828 20.9711 24.1658 22.7476C24.1318 23.0252 23.9532 23.2715 23.685 23.4105C21.273 24.6606 18.4774 25.375 15.5 25.375C12.5226 25.375 9.72701 24.6606 7.31503 23.4105C7.04681 23.2715 6.86818 23.0252 6.83425 22.7476C6.61712 20.9707 7.08015 19.1483 8.15024 17.6371Z" fill="#6B2BD8"></path><path d="M6.56462 16.6293C6.54906 16.6509 6.5336 16.6725 6.51824 16.6942C5.27118 18.4554 4.70048 20.5528 4.87567 22.6205C4.09028 22.5128 3.32823 22.3394 2.5968 22.1068L2.44832 22.0595C2.17744 21.9734 1.98817 21.7512 1.96539 21.4926L1.9529 21.3509C1.94269 21.235 1.9375 21.1179 1.9375 21C1.9375 18.6493 3.99002 16.7316 6.56462 16.6293Z" fill="#6B2BD8"></path><path d="M26.1248 22.6204C26.2999 20.5532 25.7295 18.4562 24.4829 16.6952C24.4673 16.6732 24.4516 16.6512 24.4359 16.6293C27.0102 16.7319 29.0625 18.6495 29.0625 21C29.0625 21.1179 29.0573 21.235 29.0471 21.3509L29.0346 21.4926C29.0118 21.7512 28.8226 21.9734 28.5517 22.0595L28.4032 22.1068C27.6719 22.3394 26.91 22.5127 26.1248 22.6204Z" fill="#6B2BD8"></path></svg>
  ),
  range: (
    <svg xmlns="http://www.w3.org/2000/svg" width="30" height="27" viewBox="0 0 30 27" fill="none"><path fill-rule="evenodd" clip-rule="evenodd" d="M19.0233 7.05137C19.2089 6.61633 19.7511 6.39904 20.2345 6.56603L27.6611 9.13175C27.8932 9.21195 28.0805 9.37185 28.1816 9.57628C28.2827 9.78071 28.2895 10.0129 28.2004 10.2218L25.3496 16.9058C25.164 17.3408 24.6217 17.5581 24.1384 17.3911C23.655 17.2241 23.4135 16.7361 23.5991 16.301L25.6388 11.5188L24.2807 12.063C21.2141 13.2918 18.8785 15.3852 17.4678 17.8832C17.3318 18.1241 17.0757 18.2918 16.7792 18.3342C16.4826 18.3766 16.1815 18.2886 15.9691 18.0976L11.249 13.8495L3.47444 20.8466C3.10832 21.1761 2.51473 21.1761 2.14861 20.8466C1.78249 20.5171 1.78249 19.9828 2.14861 19.6533L10.5861 12.0596C10.7619 11.9014 11.0004 11.8125 11.249 11.8125C11.4977 11.8125 11.7361 11.9014 11.9119 12.0596L16.4194 16.1163C18.0452 13.7301 20.4628 11.7456 23.518 10.5214L24.8762 9.97718L19.5626 8.14145C19.0792 7.97446 18.8378 7.48641 19.0233 7.05137Z" fill="#6B2BD8"></path></svg>
  ),
};

const stripCode = (label = "") => label.replace(/\s*\([^)]*\)\s*$/, "").trim();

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

const buildSummaryChips = (startup = {}) => {
  const chips = new Set();

  (startup.technologySectors ?? []).forEach((sector) => {
    const label = stripCode(sector);
    if (label) chips.add(label);
  });

  (startup.technologyFocus ?? []).forEach((focus) => {
    const label = stripCode(focus?.label ?? "");
    if (label) chips.add(label);
  });

  (startup.technologyTaxonomy ?? []).forEach((category) => {
    const categoryLabel = stripCode(category?.label ?? "");
    if (categoryLabel) chips.add(categoryLabel);
    (category?.groups ?? []).forEach((group) => {
      const groupLabel = stripCode(group?.label ?? "");
      if (groupLabel) chips.add(groupLabel);
      (group?.items ?? []).forEach((item) => {
        const itemLabel = stripCode(item?.label ?? "");
        if (itemLabel) chips.add(itemLabel);
      });
    });
  });

  if (startup.currentlyRaising) {
    chips.add("Currently Raising");
  }

  return Array.from(chips);
};

const buildSummaryRange = (startup = {}) =>
  startup.currentlySeeking || startup.fundingRaisedTillDate || "";

const formatLocation = (startup = {}) => {
  const parts = [
    startup.headquarterCity,
    startup.headquarterCountry,
    // startup.headquarterRegion ?? startup.region,
  ].filter(Boolean);
  return parts.join(", ");
};

export default function StartupApprovals() {
  const navigate = useNavigate();
  const {
    avatarSrc,
    avatarFailed,
    setAvatarFailed,
    displayName,
    initials,
    handleLogout,
  } = useAdminIdentity();

  const [startups, setStartups] = useState([]);
  const [fetchState, setFetchState] = useState({ loading: true, error: null });
  const [actionState, setActionState] = useState({});
  const [actionMessage, setActionMessage] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    setFetchState({ loading: true, error: null });

    fetchPendingStartups({ signal: controller.signal })
      .then(({ startups: pending = [] }) => {
        setStartups(pending);
        setFetchState({ loading: false, error: null });
      })
      .catch((error) => {
        if (error.name === "AbortError") return;
        setStartups([]);
        setFetchState({
          loading: false,
          error: error.message || "Failed to load pending startups.",
        });
      });

    return () => controller.abort();
  }, []);

  const sortedStartups = useMemo(
    () =>
      [...startups].sort((a, b) => {
        const aName = (a.startupName || "").toLowerCase();
        const bName = (b.startupName || "").toLowerCase();
        return aName.localeCompare(bName);
      }),
    [startups]
  );

  const updateStatus = async (id, status) => {
    if (!id) return;
    setActionState((prev) => ({ ...prev, [id]: true }));
    setActionMessage(null);

    try {
      await updateUserStatus(id, status);
      setStartups((prev) => prev.filter((startup) => startup.id !== id));
      setActionMessage({ type: "success", message: `Startup ${status} successfully.` });
    } catch (error) {
      setActionMessage({
        type: "error",
        message:
          error instanceof Error
            ? error.message
            : "Unable to update startup status. Please try again.",
      });
    } finally {
      setActionState((prev) => ({ ...prev, [id]: false }));
    }
  };

  const handleApprove = (id) => updateStatus(id, "approved");

  const handleDecline = (id) => updateStatus(id, "rejected");

  const handleViewDetails = (startup) => {
    const userName = extractUsername(startup);
    if (!userName) {
      setActionMessage({
        type: "error",
        message: "Unable to open profile. Username not available for this application.",
      });
      return;
    }
    if (typeof window !== "undefined") {
      const path = `/profilepage/startup/${encodeURIComponent(userName)}`;
      const url = new URL(path, window.location.origin);
      url.searchParams.set("source", "admin-startup-approvals");
      if (startup.id) {
        url.searchParams.set("userId", startup.id);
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
              <button className="is-on">
                <span className="db-dot" /> Pending Startups
              </button>
              <button onClick={() => navigate("/admin/investor-approvals")}>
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
            <span className="b-dim">Pending Startups</span>
          </div>
        </div>

        <div className="db-row-head">
          <div className="db-today">Today ▾</div>
        </div>

        <section className="appr-panel">
          <div className="appr-scroll">
            {actionMessage && (
              <div
                className={`appr-empty ${actionMessage.type === "error"
                    ? "error"
                    : "success"
                  }`}
              >
                {actionMessage.message}
              </div>
            )}

            {fetchState.loading && (
              <div className="appr-empty">Loading pending startup applications...</div>
            )}

            {!fetchState.loading && fetchState.error && (
              <div className="appr-empty error">{fetchState.error}</div>
            )}

            {!fetchState.loading && !fetchState.error && sortedStartups.length === 0 && (
              <div className="appr-empty">No pending startup applications found.</div>
            )}

            {!fetchState.loading &&
              !fetchState.error &&
              sortedStartups.map((startup) => {
                const chips = buildSummaryChips(startup);
                const location = formatLocation(startup);
                const employees = startup.numberOfEmployees || "";
                const range = buildSummaryRange(startup);

                return (
                  <article key={startup.id} className="appr-card">
                    <div className="appr-inner">
                      <div className="appr-head">
                        <div className="appr-name-row">
                          <img className="appr-logo" src={startup.logoUrl || profileLock} alt="" />
                          <div>
                            <h3 className="appr-name">{startup.startupName || "Unnamed Startup"}</h3>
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
                        {employees && (
                          <span>
                            <span className="appr-meta-icon" aria-hidden>
                              {metaIcons.team}
                            </span>
                            {employees}
                          </span>
                        )}
                        {range && (
                          <span>
                            <span className="appr-meta-icon" aria-hidden>
                              {metaIcons.range}
                            </span>
                            {range}
                          </span>
                        )}
                      </div>

                      <p className="appr-about">
                        {startup.oneLineIntro || startup.profileOverview ||

                          "Pending startup application awaiting review. Approve to grant access or decline to request updates."}
                      </p>

                      {chips.length > 0 && (
                        <div className="appr-tags">
                          {chips.map((tag) => (
                            <span key={tag} className="appr-tag">
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="appr-actions">
                        <button
                          className="appr-explore"
                          onClick={() => handleViewDetails(startup)}
                        >
                          View Profile
                        </button>
                        <div className="appr-cta">
                          <button
                            className="appr-approve"
                            onClick={() => handleApprove(startup.id)}
                            disabled={Boolean(actionState[startup.id])}
                          >
                            {actionState[startup.id] ? "Updating..." : "Approve"}
                          </button>
                          <button
                            className="appr-decline"
                            onClick={() => handleDecline(startup.id)}
                            disabled={Boolean(actionState[startup.id])}
                          >
                            {actionState[startup.id] ? "Updating..." : "Decline"}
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
                          <span className="muted">Representative</span>
                        </div>

                        <div className="appr-foot-grid">
                          <div>
                            <span className="muted">First Name:</span> {startup.firstName || "—"}
                          </div>
                          <div>
                            <span className="muted">Organization:</span>{" "}
                            {startup.organization || startup.startupName || "—"}
                          </div>
                          <div>
                            <span className="muted">Last Name:</span> {startup.lastName || "—"}
                          </div>
                          <div>
                            <span className="muted">Stage:</span>{" "}
                            <span className="appr-meta-inline">

                              {startup.currentStage || "—"}
                            </span>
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
