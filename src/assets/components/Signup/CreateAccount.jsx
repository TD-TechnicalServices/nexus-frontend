import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./Signupform.css";
import { pushAuthMessage } from "../../../services/authSession.js";
import { useAuth } from "../../../context/AuthContext.jsx";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "https://nexus-backend.nexus-hub.workers.dev";
const USERNAME_PATTERN = /^[A-Za-z0-9_-]{3,30}$/;
const initialUsernameStatus = {
    loading: false,
    available: null,
    message: "",
    error: null,
};

const initialForm = {
    firstName: "",
    lastName: "",
    email: "",
    organization: "",
    role: "",
    userName: "",
    password: "",
    confirmPassword: "",
    userType: "",
    region: "",
    interests: [],
};

export default function CreateAccount() {
    const navigate = useNavigate();
    const location = useLocation();
    const { signIn, isAuthenticated } = useAuth();
    const [form, setForm] = useState(initialForm);
    const [status, setStatus] = useState({ loading: false, error: null, success: null, issues: [] });
    const [usernameStatus, setUsernameStatus] = useState(() => ({ ...initialUsernameStatus }));

    useEffect(() => {
        if (!isAuthenticated) return;
        const redirectTo = location.state?.from?.pathname || "/profilepage";
        navigate(redirectTo, { replace: true });
    }, [isAuthenticated, location.state, navigate]);

    const toggleInterest = (value) => {
        setForm((f) => {
            const exists = f.interests.includes(value);
            return {
                ...f,
                interests: exists ? f.interests.filter((v) => v !== value) : [...f.interests, value],
            };
        });
    };

    const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

    useEffect(() => {
        const username = form.userName.trim();

        if (!username) {
            setUsernameStatus({ ...initialUsernameStatus });
            return;
        }

        if (!USERNAME_PATTERN.test(username)) {
            setUsernameStatus({
                loading: false,
                available: null,
                message: "Use 3-30 characters: letters, numbers, underscores, or hyphens.",
                error: "invalid",
            });
            return;
        }

        const controller = new AbortController();
        const timeoutId = setTimeout(async () => {
            setUsernameStatus({
                loading: true,
                available: null,
                message: "Checking username availability...",
                error: null,
            });

            try {
                const normalized = username.toLowerCase();
                const response = await fetch(`${API_BASE_URL}/api/username/check/${encodeURIComponent(normalized)}`, {
                    method: "GET",
                    signal: controller.signal,
                });

                const payload = await response.json().catch(() => ({}));

                if (!response.ok) {
                    const message = payload.message || payload.error || "Unable to verify username.";
                    setUsernameStatus({ loading: false, available: null, message, error: "request" });
                    return;
                }

                const isAvailable = Boolean(payload.available);
                setUsernameStatus({
                    loading: false,
                    available: isAvailable,
                    message: payload.message || (isAvailable ? "Username is available." : "Username is already taken."),
                    error: isAvailable ? null : "taken",
                });
            } catch (err) {
                if (err && typeof err === "object" && "name" in err && err.name === "AbortError") return;
                const message = err instanceof Error ? err.message : "Unable to verify username.";
                setUsernameStatus({ loading: false, available: null, message, error: "request" });
            }
        }, 400);

        return () => {
            controller.abort();
            clearTimeout(timeoutId);
        };
    }, [form.userName]);

    const onSubmit = async (e) => {
        e.preventDefault();

        const trimmedUserName = form.userName.trim();
        const normalizedUserName = trimmedUserName.toLowerCase();

        if (form.password !== form.confirmPassword) {
            setStatus({ loading: false, error: "Passwords do not match.", success: null, issues: [] });
            return;
        }

        if (!USERNAME_PATTERN.test(trimmedUserName)) {
            setStatus({
                loading: false,
                error: "Username must be 3-30 characters and may include letters, numbers, underscores, and hyphens.",
                success: null,
                issues: [],
            });
            return;
        }

        if (usernameStatus.loading) {
            setStatus({
                loading: false,
                error: "Please wait while we verify your username.",
                success: null,
                issues: [],
            });
            return;
        }

        if (usernameStatus.error === "taken") {
            setStatus({
                loading: false,
                error: "That username is already taken.",
                success: null,
                issues: [],
            });
            return;
        }

        setStatus({ loading: true, error: null, success: null, issues: [] });

        try {
            const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    firstName: form.firstName.trim(),
                    lastName: form.lastName.trim(),
                    email: form.email.trim(),
                    organization: form.organization.trim() || undefined,
                    role: form.role.trim() || undefined,
                    userName: normalizedUserName,
                    password: form.password,
                    userType: form.userType,
                    region: form.region,
                }),
            });

            const payload = await response.json().catch(() => ({}));
            const issues = Array.isArray(payload.issues)
                ? payload.issues.map((issue) => {
                    if (typeof issue === "string") return issue;
                    if (issue && typeof issue === "object") {
                        if (issue.message) return issue.message;
                        if (issue.path) return Array.isArray(issue.path) ? issue.path.join(".") : String(issue.path);
                    }
                    return "Validation error";
                })
                : [];

            if (!response.ok) {
                setStatus({
                    loading: false,
                    error: payload.error || "Registration failed.",
                    success: null,
                    issues,
                });
                return;
            }

            if (payload.session) {
                const sessionPayload = payload.onboardingStatus
                    ? { ...payload.session, onboardingStatus: payload.onboardingStatus }
                    : payload.session;

                signIn(sessionPayload, { remember: true });
                pushAuthMessage("Your account is ready. Welcome!");
                setStatus({ loading: false, error: null, success: null, issues: [] });
                setUsernameStatus({ ...initialUsernameStatus });
            } else {
                setStatus({
                    loading: false,
                    error: null,
                    success: payload.message || "Registration successful! Please check your email.",
                    issues: [],
                });
                setForm(initialForm);
                setUsernameStatus({ ...initialUsernameStatus });
            }
        } catch (err) {
            setStatus({
                loading: false,
                error: err instanceof Error ? err.message : "An unexpected error occurred.",
                success: null,
                issues: [],
            });
        }
    };

    const INTERESTS = [
        "Funding",
        "Partnerships",
        "Technology Adoption",
        "Ecosystem Insights",
        "Research Collaboration",
        "Network Collaboration",
    ];

    return (
        <section className="qa-wrap">
            {/* Left gradient hero */}
            <div className="qa-left">
                <div className="qa-glow" aria-hidden />
                <h1 className="qa-head">Join the Quantum <span style={{ display: 'block' }}> Revolution</span></h1>
                <p className="qa-sub">
                    Connect with innovators, researchers, and investors shaping the future of quantum technology
                </p>

                <ul style={{ marginLeft: "45px" }} className="qa-bullets">
                    <li>Access exclusive quantum insights</li>
                    <li>Connect with industry leaders</li>
                    <li>Early access to breakthrough technologies</li>
                </ul>
            </div>

            {/* Right form card */}
            <div className="qa-right">
                <div className="qa-card">
                    <header className="qa-card-head">
                        <h2>Create Your Account</h2>
                        <p>Join the quantum ecosystem today</p>
                    </header>

                    <form className="qa-form" onSubmit={onSubmit}>
                        <div className="qa-row-2">
                            <label className="qa-label">First Name
                                <input
                                    className="qa-input"
                                    type="text"
                                    name="firstName"
                                    value={form.firstName}
                                    onChange={onChange}
                                    required
                                />
                            </label>
                            <label className="qa-label">Last Name
                                <input
                                    className="qa-input"
                                    type="text"
                                    name="lastName"
                                    value={form.lastName}
                                    onChange={onChange}
                                    required
                                />
                            </label>
                        </div>

                        <label className="qa-label">Email Address
                            <input
                                className="qa-input"
                                type="email"
                                name="email"
                                value={form.email}
                                onChange={onChange}
                                placeholder=""
                                required
                            />
                        </label>

                        <label className="qa-label">Organization / Affiliation
                            <input
                                className="qa-input"
                                name="organization"
                                value={form.organization}
                                onChange={onChange}
                                placeholder=""
                            />
                        </label>
                        <label className="qa-label">Role
                            <input
                                className="qa-input"
                                name="role"
                                value={form.role}
                                onChange={onChange}
                                placeholder=""
                            />
                        </label>

                        <label className="qa-label">User Name
                            <input
                                className="qa-input"
                                type="text"
                                name="userName"
                                value={form.userName}
                                onChange={onChange}
                                placeholder=""
                                required
                            />
                            {usernameStatus.loading && <p className="qa-hint">{usernameStatus.message}</p>}
                            {!usernameStatus.loading && usernameStatus.message && (
                                <p className={usernameStatus.error ? "qa-error" : "qa-success"}>{usernameStatus.message}</p>
                            )}
                        </label>

                        <div className="qa-row-2">
                            <label className="qa-label">Password
                                <input
                                    className="qa-input"
                                    type="password"
                                    name="password"
                                    value={form.password}
                                    onChange={onChange}
                                    placeholder="********"
                                    required
                                />
                            </label>
                            <label className="qa-label">Confirm Password
                                <input
                                    className="qa-input"
                                    type="password"
                                    name="confirmPassword"
                                    value={form.confirmPassword}
                                    onChange={onChange}
                                    placeholder="Password"
                                    required
                                />
                            </label>
                        </div>

                        <label className="qa-label">User Type
                            <select
                                className="qa-select"
                                name="userType"
                                value={form.userType}
                                onChange={onChange}
                                required
                            >
                                <option value="">Select your type</option>
                                <option>Subscriber</option>
                                <option>Startup</option>
                                <option>Investor</option>
                                {/* <option>Expert</option> */}
                            </select>
                        </label>

                        {/* <label className="qa-label">Region
                            <select
                                className="qa-select"
                                name="region"
                                value={form.region}
                                onChange={onChange}
                                required
                            >
                                <option value="">Select your region</option>
                                <option>North America</option>
                                <option>Europe</option>
                                <option>Asia Pacific</option>
                                <option>Middle East</option>
                                <option>Latin America</option>
                            </select>
                        </label> */}
                        {/* 
                        <fieldset className="qa-fieldset">
                            <legend>Interests (select all that apply)</legend>

                            <div className="qa-checkgrid">
                                {INTERESTS.map((it) => (
                                    <label key={it} className="qa-check">
                                        <input
                                            type="checkbox"
                                            checked={form.interests.includes(it)}
                                            onChange={() => toggleInterest(it)}
                                        />
                                        <span>{it}</span>
                                    </label>
                                ))}
                            </div>
                        </fieldset> */}

                        {status.error && (
                            <p className="qa-error">
                                {status.error}
                                {status.issues.length > 0 && status.issues.map((issue, index) => (
                                    <span key={index}> {issue}</span>
                                ))}
                            </p>
                        )}
                        {status.success && <p className="qa-success">{status.success}</p>}

                        <button
                            className="qa-btn-primary"
                            type="submit"
                            disabled={
                                status.loading ||
                                usernameStatus.loading ||
                                usernameStatus.error === "invalid" ||
                                usernameStatus.error === "taken"
                            }
                        >
                            {status.loading ? "Creating account..." : "Join the Ecosystem"}
                            <span className="qa-arrow" aria-hidden>›</span>
                        </button>
                    </form>
                </div>
            </div>
        </section>
    );
}
