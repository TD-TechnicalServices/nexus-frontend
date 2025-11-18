import React from "react";
import { useNavigate } from "react-router-dom";
import useAdminIdentity from "./useAdminIdentity.js";
import nexusLogo from "./images/Nexus Icon.png";
import profileLock from "./images/Profile Lock 4.png";

export default function AdminDashboard() {
    const nav = useNavigate();
    const {
        avatarSrc,
        avatarFailed,
        setAvatarFailed,
        displayName,
        initials,
        handleLogout,
    } = useAdminIdentity();

    return (
        <div className="db-wrap">
            {/* ========== LEFT SIDEBAR ========== */}
            <aside className="db-sidebar">
                {/* top user */}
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

                {/* nav */}
                <nav className="db-nav">

                    {/* Dashboard */}
                    <button className="db-item is-active" onClick={() => nav("/admin/dashboard")}>
                        <span className="db-ic">
                            {/* dashboard icon */}
                            <svg width="18" height="18" viewBox="0 0 15 14" fill="none">
                                <path d="M1 2.333c0-.354.137-.693.381-.943C1.625 1.14 1.955 1 2.3 1H6.2v12H2.3a1.3 1.3 0 0 1-1.3-1.333V2.333ZM8.8 1h3.9A1.3 1.3 0 0 1 14 2.333V5.667H8.8V1Zm0 7.333H14v3.334A1.3 1.3 0 0 1 12.7 13H8.8V8.333Z" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                        </span>
                        <span className="db-label">Dashboard</span>
                    </button>

                    {/* Approvals group */}
                    <div className="db-group">
                        <div className="db-group-head">
                            <span className="db-ic">
                                {/* check document */}
                                <svg width="18" height="18" viewBox="0 0 14 14" fill="none">
                                    <path d="M13 5.667V12a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1h7" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
                                    <path d="M4.333 5.666 7.667 8.333 12.667 1.333" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                            </span>
                            <span className="db-label">Approvals</span>
                        </div>
                        <div className="db-sub">
                            <button onClick={() => nav("/admin/startup-approvals")}>
                                <span className="db-dot" /> Pending Startups
                            </button>
                            <button onClick={() => nav("/admin/investor-approvals")}>
                                <span className="db-dot" /> Pending Investors
                            </button>

                        </div>
                    </div>

                    {/* Users group */}
                    <div className="db-group">
                        <div className="db-group-head">
                            <span className="db-ic">
                                {/* users icon */}
                                <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
                                    <path d="M10 10a3.5 3.5 0 1 0-3.5-3.5A3.5 3.5 0 0 0 10 10Zm6.5 8a6.5 6.5 0 0 0-13 0" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                            </span>
                            <span className="db-label">Users</span>
                        </div>
                        <div className="db-sub">
                            <button onClick={() => nav("/admin/user-approvals")}>
                                <span className="db-dot" /> All Users
                            </button>
                            {/* <button>
                                <span className="db-dot" /> Add User
                            </button> */}
                        </div>
                    </div>

                    {/* Matchmaking */}
                    {/* <div className="db-group">
                        <div className="db-group-head">
                            <span className="db-ic">
                                <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
                                    <circle cx="4" cy="10" r="2.2" stroke="currentColor" strokeWidth="1.4" />
                                    <circle cx="16" cy="5" r="2.2" stroke="currentColor" strokeWidth="1.4" />
                                    <circle cx="16" cy="15" r="2.2" stroke="currentColor" strokeWidth="1.4" />
                                    <path d="M6 10h6M14 6.6l-6 2.3M14 13.4l-6-2.3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                                </svg>
                            </span>
                            <span className="db-label">Matchmaking</span>
                        </div>
                        <div className="db-sub">
                            <button><span className="db-dot" /> Match Queue</button>
                            <button><span className="db-dot" /> Manual Matchmaking</button>
                        </div>
                    </div> */}

                    {/* Analytics */}
                    {/* <div className="db-group">
                        <div className="db-group-head">
                            <span className="db-ic">
                                <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
                                    <path d="M3 17V7M9 17V3M15 17V10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                                </svg>
                            </span>
                            <span className="db-label">Analytics</span>
                        </div>
                        <div className="db-sub">
                            <button><span className="db-dot" /> User Growth</button>
                            <button><span className="db-dot" /> Engagements</button>
                        </div>
                    </div> */}

                    {/* Settings */}
                    {/* <div className="db-group">
                        <div className="db-group-head">
                            <span className="db-ic">
                                <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
                                    <path d="M12.9 3.6 14 5.6l2.2.4-.9 2 1.4 1.6-1.4 1.6.9 2-2.2.4-1.1 2-2-.9-2 .9-1.1-2-2.2-.4.9-2L4 9.6l1.4-1.6-.9-2 2.2-.4 1.1-2 2 .9 2-.9Z" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
                                    <circle cx="10" cy="10" r="2.7" stroke="currentColor" strokeWidth="1.2" />
                                </svg>
                            </span>
                            <span className="db-label">Settings</span>
                        </div>
                        <div className="db-sub">
                            <button><span className="db-dot" /> Platform Settings</button>
                            <button><span className="db-dot" /> Roles & Permissions</button>
                            <button><span className="db-dot" /> Integrations</button>
                        </div>
                    </div> */}
                </nav>

                {/* bottom */}
                <div className="db-side-bottom">
                    <img className="db-side-logo" src={nexusLogo} alt="Nexus" />
                    <button className="db-logout" onClick={handleLogout}>Logout</button>
                </div>
            </aside>

            {/* ========== CENTER (kept minimal for now) ========== */}
            <main className="db-main">
                <div className="db-topbar">
                    <div className="db-breadcrumb">
                        <span className="b-strong">Dashboards</span>
                        <span className="b-sep">/</span>
                        <span className="b-dim">Default</span>
                    </div>

                    {/* <div className="db-actions">
                        <div className="db-search">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                                <path d="M21 21l-4.35-4.35" stroke="#9aa0a6" strokeWidth="2" strokeLinecap="round" />
                                <circle cx="11" cy="11" r="7" stroke="#9aa0a6" strokeWidth="2" />
                            </svg>
                            <input placeholder="Search" />
                        </div>
                        <button className="icon-btn">⟳</button>
                        <button className="icon-btn">🔔</button>
                        <button className="icon-btn">💬</button>
                    </div> */}
                </div>

                <div className="db-row-head"><div className="db-today">Today ▾</div></div>
                <img style={{ marginTop: "350px", marginLeft: "600px" }} src={profileLock} alt="Lock" />
            </main>

            {/* ========== RIGHT RAIL (placeholder) ========== */}
            <aside className="db-rail"></aside>
        </div>
    );
}
