import React from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";
import nexusLogo from "../../assets/Logo/Nexus-Logo.png";
import { useAuth } from "../../context/AuthContext.jsx";

const getInitials = (firstName = "", lastName = "", fallback = "") => {
    const primary = `${firstName} ${lastName}`.trim();
    if (primary) {
        const letters = primary
            .split(/\s+/)
            .filter(Boolean)
            .slice(0, 2)
            .map((part) => part[0]?.toUpperCase())
            .filter(Boolean);
        if (letters.length > 0) {
            return letters.join("");
        }
    }

    const fallbackChar = fallback.trim()[0];
    return fallbackChar ? fallbackChar.toUpperCase() : "";
};

export default function Header() {
    const navigate = useNavigate();
    const { user, isAuthenticated, signOut } = useAuth();

    const onLogout = () => {
        signOut();
        navigate("/", { replace: true });
    };

    const founderImage =
        "https://cdn-icons-png.flaticon.com/512/3237/3237472.png";

    return (
        <header className="header">
            <div className="header-inner">
                {/* Logo Section */}
                <Link to="/" className="logo">
                    <img
                        src={nexusLogo}
                        alt="Nexus Logo"
                        className="logo-img"
                        style={{ maxHeight: "56px", width: "auto" }}
                    />
                </Link>

                {/* Navigation */}
                <nav className="nav">
                    <NavLink to="/" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>Home</NavLink>
                    <NavLink to="/about" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>About</NavLink>
                    <NavLink to="/startups" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>Startups</NavLink>
                    <NavLink to="/investors" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>Investors</NavLink>
                    <NavLink to="/matchmaking" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>Matchmaking</NavLink>
                </nav>

                {/* Search + Button */}
                <div className="header-right">
                    <div className="search-bar">
                        <span className="search-icon">🔍</span>
                        <input
                            type="text"
                            placeholder="Search companies, people, projects"
                        />
                    </div>
                    <div className="sign" style={{ display: 'flex', alignItems: 'center' }}>
                        {isAuthenticated ? (
                            <>
                                {(() => {
                                    const metadata = user?.user_metadata ?? {};
                                    const avatarUrl = typeof metadata.avatar_url === "string" ? metadata.avatar_url.trim() : "";
                                    const firstName = metadata.first_name ?? "";
                                    const lastName = metadata.last_name ?? "";
                                    const userName = metadata.user_name ?? "";
                                    const fallbackSeed = userName || user?.email || "";
                                    const initials = getInitials(firstName, lastName, fallbackSeed) || "NA";
                                    const hasAvatar = Boolean(avatarUrl);

                                    const role =
                                        (metadata.role || "").toLowerCase() ||
                                        (user?.role || "").toLowerCase() ||
                                        (user?.app_metadata?.role || "").toLowerCase();
                                    const isAdminUser = role === "admin" || role === "superadmin";
                                    const profilePath = isAdminUser ? "/admin/dashboard" : "/profilepage";

                                    return (
                                        <Link to={profilePath} className="user-avatar-link">
                                            <span
                                                className={`user-avatar${hasAvatar ? "" : " is-placeholder"}`}
                                                role="img"
                                                aria-label={hasAvatar ? "User profile image" : `User initials ${initials}`}
                                            >
                                                {hasAvatar ? (
                                                    <img style={{ height: "35px", width: "35px", borderRadius: "20px" }} src={avatarUrl} alt="User Profile" />
                                                ) : (
                                                    <img src={founderImage} style={{ height: "35px", width: "35px", borderRadius: "20px" }} alt={user?.name} className="founder-img" />
                                                )}
                                            </span>
                                        </Link>
                                    );
                                })()}
                                <button type="button" className="register-btn" onClick={onLogout} style={{ marginLeft: '15px' }}>
                                    Log Out
                                </button>
                            </>
                        ) : (
                            <>
                                <Link style={{ textDecoration: "none" }} to="/signup" className="register-btn">Sign Up</Link>
                                <Link style={{ textDecoration: "none", marginLeft: '15px' }} to="/login" className="register-btn">Login</Link>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </header>
    );
}
