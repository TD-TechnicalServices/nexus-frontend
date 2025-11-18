import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import useAdminIdentity from "./useAdminIdentity.js";
import nexusLogo from "./images/Nexus Icon.png";
import addIcon from "./images/Add.png";
import sortIcon from "./images/Sort.png";
import filterIcon from "./images/Filter.png";
import searchIcon from "./images/IconSet.png";
import { fetchAdminUsers, inviteAdminUser } from "../services/adminUsersApi.js";

const Dot = ({ color = "#00D084" }) => <span className="ux-dot" style={{ background: color }} />;

const DEFAULT_LIMIT = 10;
const SEARCH_DEBOUNCE_MS = 400;
const ROLE_FILTERS = [
  { label: "All Users", value: "" },
  { label: "Startups", value: "Startup" },
  { label: "Investors", value: "Investor" },
  { label: "Subscribers", value: "Subscriber" },
];

export default function UsersScreen() {
  const nav = useNavigate();
  const [searchInput, setSearchInput] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const [users, setUsers] = useState([]);
  const [selected, setSelected] = useState(null);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 0,
    totalUsers: 0,
    hasNext: false,
    hasPrev: false,
    limit: DEFAULT_LIMIT,
  });
  const [fetchState, setFetchState] = useState({ loading: false, error: null });
  const [sortDirection, setSortDirection] = useState(null);
  const [roleFilter, setRoleFilter] = useState(ROLE_FILTERS[0].value);
  const [filterOpen, setFilterOpen] = useState(false);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteStatus, setInviteStatus] = useState({ loading: false, error: null, success: null });

  const {
    avatarSrc,
    avatarFailed,
    setAvatarFailed,
    displayName,
    initials,
    handleLogout,
  } = useAdminIdentity();

  const statusChip = useMemo(
    () => (status) => {
      const map = {
        Active: "#34D399",
        active: "#34D399",
        Approved: "#34D399",
        approved: "#34D399",
        Pending: "#60A5FA",
        pending: "#60A5FA",
        Restricted: "#F87171",
        restricted: "#F87171",
        Rejected: "#FB7185",
        rejected: "#FB7185",
      };

      const label = status ? String(status) : "pending";
      const safeLabel = label.charAt(0).toUpperCase() + label.slice(1);
      return (
        <span className="ux-status">
          <Dot color={map[label] || "#A78BFA"} />
          {safeLabel}
        </span>
      );
    },
    []
  );

  useEffect(() => {
    const handle = setTimeout(() => {
      setPage(1);
      setSearchTerm(searchInput.trim());
    }, SEARCH_DEBOUNCE_MS);

    return () => clearTimeout(handle);
  }, [searchInput]);

  useEffect(() => {
    const controller = new AbortController();
    setFetchState({ loading: true, error: null });

    fetchAdminUsers(
      {
        page,
        limit: DEFAULT_LIMIT,
        search: searchTerm,
        role: undefined,
        user_type: roleFilter || undefined,
      },
      { signal: controller.signal }
    )
      .then(({ users: nextUsers = [], pagination: nextPagination = {} }) => {
        setUsers(nextUsers);
        setPagination({
          currentPage: nextPagination.currentPage ?? page,
          totalPages: nextPagination.totalPages ?? 0,
          totalUsers: nextPagination.totalUsers ?? nextUsers.length,
          hasNext: Boolean(nextPagination.hasNext),
          hasPrev: Boolean(nextPagination.hasPrev),
          limit: nextPagination.limit ?? DEFAULT_LIMIT,
        });
        setSelected((prev) =>
          prev && nextUsers.some((user) => user.id === prev)
            ? prev
            : nextUsers[0]?.id ?? null
        );
        setFetchState({ loading: false, error: null });
      })
      .catch((error) => {
        if (error.name === "AbortError") return;
        setUsers([]);
        setPagination({
          currentPage: page,
          totalPages: 0,
          totalUsers: 0,
          hasNext: false,
          hasPrev: page > 1,
          limit: DEFAULT_LIMIT,
        });
        setFetchState({
          loading: false,
          error: error.message || "Failed to load users.",
        });
      });

    return () => controller.abort();
  }, [page, searchTerm, roleFilter]);

  const handlePrevPage = () => {
    if (!pagination.hasPrev || fetchState.loading) return;
    setPage((prev) => Math.max(1, prev - 1));
  };

  const handleNextPage = () => {
    if (!pagination.hasNext || fetchState.loading) return;
    setPage((prev) => prev + 1);
  };

  const pageDisplayTotal = Math.max(
    pagination.totalPages || 0,
    pagination.currentPage ? 1 : 0
  );

  const deriveName = (user) => {
    const first = user.first_name || "";
    const last = user.last_name || "";
    const name = `${first} ${last}`.trim();
    return name || "—";
  };

  const deriveInitials = (user) => {
    const name = deriveName(user);
    const parts = name.split(" ").filter(Boolean);
    if (parts.length === 0) {
      const alt = user.user_name || user.email || "?";
      return alt.slice(0, 1).toUpperCase();
    }
    if (parts.length === 1) return parts[0].slice(0, 1).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  const formatUserId = (id) => {
    if (!id) return "—";
    const trimmed = String(id);
    return trimmed.length > 8 ? `${trimmed.slice(0, 8)}...` : trimmed;
  };

  const sortedUsers = useMemo(() => {
    if (!sortDirection) return users;
    return [...users].sort((a, b) => {
      const aName = (a.user_name || deriveName(a) || "").toLowerCase();
      const bName = (b.user_name || deriveName(b) || "").toLowerCase();
      if (aName === bName) return 0;
      const comparison = aName.localeCompare(bName);
      return sortDirection === "asc" ? comparison : -comparison;
    });
  }, [users, sortDirection]);

  const toggleSort = () => {
    setSortDirection((prev) => {
      if (prev === "asc") return "desc";
      if (prev === "desc") return null;
      return "asc";
    });
  };

  const applyRoleFilter = (value) => {
    setRoleFilter(value);
    setPage(1);
    setFilterOpen(false);
  };

  const toggleInviteForm = () => {
    setInviteOpen((prev) => {
      const next = !prev;
      if (!next) {
        setInviteStatus({ loading: false, error: null, success: null });
        setInviteEmail("");
      }
      return next;
    });
    setFilterOpen(false);
  };

  const handleInviteSubmit = (event) => {
    event.preventDefault();
    const email = inviteEmail.trim();
    if (!email) return;

    setInviteStatus({ loading: true, error: null, success: null });

    inviteAdminUser(email)
      .then(() => {
        setInviteStatus({
          loading: false,
          error: null,
          success: "Invitation sent successfully.",
        });
        setInviteEmail("");
      })
      .catch((error) => {
        setInviteStatus({
          loading: false,
          error: error.message || "Failed to send invitation.",
          success: null,
        });
      });
  };

  const currentFilterLabel =
    ROLE_FILTERS.find((filter) => filter.value === roleFilter)?.label ?? ROLE_FILTERS[0].label;

  return (
    <div className="ux-wrap">
      {/* ===== Left Sidebar ===== */}
      <aside className="ux-sidebar">
        <div className="ux-user">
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
          <div className="ux-user-meta">
            <div className="ux-user-name">{displayName}</div>
          </div>
        </div>

        <nav className="db-nav">
          <button className="db-item" onClick={() => nav("/admin/dashboard")}>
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
              <button onClick={() => nav("/admin/startup-approvals")}>
                <span className="db-dot" /> Pending Startups
              </button>
              <button onClick={() => nav("/admin/investor-approvals")}>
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
              <button onClick={() => nav("/admin/user-approvals")}>
                <span className="db-dot" /> All Users
              </button>
            </div>
          </div>
        </nav>

        <div className="ux-side-bottom">
          <img className="db-side-logo" src={nexusLogo} alt="Nexus" />
          <button className="ux-logout" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </aside>

      {/* ===== Main ===== */}
      <main className="ux-main">
        <div className="ux-topbar">
          <div className="ux-bc">
            <strong>Dashboards</strong> <span className="ux-sep">/</span>{" "}
            <span className="muted">Default</span>
          </div>
        </div>

        <section className="ux-tableCard">
          {/* WHITE TOOLBAR */}
          <div className="ux-tableToolbar">
            <div className="ux-toolBtns">
              <button
                title="Add"
                onClick={toggleInviteForm}
                className={inviteOpen ? "is-active" : ""}
              >
                <span>
                  <img className="ux-tool-icon" src={addIcon} alt="Add" />
                </span>
              </button>
              <button title="Sort" onClick={toggleSort}>
                <img className="ux-tool-icon" src={sortIcon} alt="Sort" />
              </button>
              <div className="ux-filter-control">
                <button title="Filter" onClick={() => setFilterOpen((prev) => !prev)}>
                  <img className="ux-tool-icon" src={filterIcon} alt="Filter" />
                </button>
                {filterOpen && (
                  <div className="ux-filter-menu">
                    {ROLE_FILTERS.map((filter) => (
                      <button
                        key={filter.value || "all"}
                        type="button"
                        className={filter.value === roleFilter ? "is-active" : ""}
                        onClick={() => applyRoleFilter(filter.value)}
                      >
                        {filter.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="ux-tableInvite">
              {inviteOpen && (
                <form className="ux-invite-form" onSubmit={handleInviteSubmit}>
                  <input
                    type="email"
                    value={inviteEmail}
                    onChange={(event) => setInviteEmail(event.target.value)}
                    placeholder="Invite a user"
                    required
                    disabled={inviteStatus.loading}
                  />
                  <button type="submit" disabled={inviteStatus.loading}>
                    {inviteStatus.loading ? "Sending..." : "Send"}
                  </button>
                  {(inviteStatus.error || inviteStatus.success) && (
                    <span
                      className={
                        inviteStatus.error ? "ux-invite-feedback is-error" : "ux-invite-feedback is-success"
                      }
                    >
                      {inviteStatus.error || inviteStatus.success}
                    </span>
                  )}
                </form>
              )}
            </div>

            <div className="ux-tableInlineSearch">
              <img className="ux-tool-icon" src={searchIcon} alt="Search" />
              <input
                placeholder="Search users"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
              />
            </div>
          </div>

          <div className="ux-tableWrap">
            <table className="ux-table">
              <thead>
                <tr>
                  <th style={{ width: 90 }}>ID</th>
                  <th>User</th>
                  <th>Name</th>
                  <th>User Type</th>
                  <th>Email Address</th>
                  <th style={{ width: 130 }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {fetchState.loading && users.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ textAlign: "center" }}>
                      Loading users...
                    </td>
                  </tr>
                ) : users.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ textAlign: "center" }}>
                      {fetchState.error ? fetchState.error : "No users found."}
                    </td>
                  </tr>
                ) : (
                  sortedUsers.map((user) => (
                    <tr
                      key={user.id}
                      className={selected === user.id ? "is-selected" : ""}
                      onClick={() => setSelected(user.id)}
                    >
                      <td>{formatUserId(user.id)}</td>
                      <td className="ux-u">
                        <div className="ux-avatar-placeholder">
                          {deriveInitials(user)}
                        </div>
                        {user.user_name || "—"}
                      </td>
                      <td>{deriveName(user)}</td>
                      <td>{user.user_type || "—"}</td>
                      <td className="ux-email">{user.email || "—"}</td>
                      <td>{statusChip("active")}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="ux-pager">
            <button
              onClick={handlePrevPage}
              disabled={!pagination.hasPrev || fetchState.loading}
            >
              ‹
            </button>
            <span className="ux-page-info">
              Page {pagination.currentPage} of {pageDisplayTotal || 1} ·{" "}
              {pagination.totalUsers} users · {currentFilterLabel}
            </span>
            <button
              onClick={handleNextPage}
              disabled={!pagination.hasNext || fetchState.loading}
            >
              ›
            </button>
          </div>
        </section>
      </main>

      {/* ===== Right Rail (kept as-is) ===== */}
      <aside className="ux-rail" />
    </div>
  );
}
