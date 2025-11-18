import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { popAuthMessage } from "../../../services/authSession.js";
import { useAuth } from "../../../context/AuthContext.jsx";
// import "./Login.css";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "https://nexus-backend.nexus-hub.workers.dev";

export default function Login() {
    const navigate = useNavigate();
    const location = useLocation();
    const { signIn, isAuthenticated, user } = useAuth();
    const [form, setForm] = useState({ email: "", password: "", remember: false });
    const [status, setStatus] = useState({ loading: false, error: null, success: null });

    const onChange = (e) => {
        const { name, value, type, checked } = e.target;
        setForm((f) => ({ ...f, [name]: type === "checkbox" ? checked : value }));
    };

    useEffect(() => {
        if (isAuthenticated) return;
        const message = popAuthMessage();
        if (!message) return;
        setStatus((prev) => ({ ...prev, error: null, success: message }));
    }, [isAuthenticated]);

    // This useEffect is for handling redirects when user is already authenticated
    // but navigates to login page directly (e.g., via URL)
    useEffect(() => {
        if (!isAuthenticated) return;
        
        // Only redirect if we're not already processing the login submission
        // (i.e., the user navigated to login page directly while already signed in)
        const currentPath = window.location.pathname;
        if (currentPath === "/login" && location.state?.from?.pathname !== "/login") {
            // User is already authenticated and on login page, redirect to dashboard
            const finalRedirect = location.state?.from?.pathname || "/profilepage";
            navigate(finalRedirect, { replace: true });
        }
    }, [isAuthenticated, location.state, navigate]);

    const onSubmit = async (e) => {
        e.preventDefault();
        setStatus({ loading: true, error: null, success: null });

        try {
            const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    email: form.email.trim(),
                    password: form.password,
                }),
            });

            const payload = await response.json().catch(() => ({}));

            if (!response.ok) {
                setStatus({
                    loading: false,
                    error: payload.error || "Login failed.",
                    success: null,
                });
                return;
            }

            if (!payload.session) {
                setStatus({
                    loading: false,
                    error: "Login succeeded but no session was returned.",
                    success: null,
                });
                return;
            }

            const { onboardingStatus } = payload;
            const sessionPayload = onboardingStatus
                ? { ...payload.session, onboardingStatus }
                : payload.session;

            // Store the session with onboarding status (if provided)
            signIn(sessionPayload, { remember: form.remember });

            if (onboardingStatus && !onboardingStatus.isComplete) {
                // User needs to complete onboarding, redirect based on formType
                if (onboardingStatus.formType === "Startup") {
                    navigate("/basic-information", { replace: true });
                } else if (onboardingStatus.formType === "Investor") {
                    navigate("/investor-basic-information", { replace: true });
                } else {
                    // Fallback case
                    navigate("/profilepage", { replace: true });
                }
            } else {
                // User has completed onboarding, redirect to dashboard
                navigate("/profilepage", { replace: true });
            }
            
            setStatus({ loading: false, error: null, success: null });
        } catch (err) {
            setStatus({
                loading: false,
                error: err instanceof Error ? err.message : "An unexpected error occurred.",
                success: null,
            });
        }
    };

    const feedbackBaseStyle = {
        marginTop: "8px",
        fontSize: "0.85rem",
    };

    return (
        <main className="login-wrap">
            <section style={{height:"480px"}} className="login-card">
                <header className="lg-head">
                    <h1>Welcome Back to Nexus</h1>
                    <p>Log in to access the quantum ecosystem.</p>
                </header>

                <form className="lg-form" onSubmit={onSubmit}>
                    <label className="lg-label">
                        Email Address
                        <input
                            className="lg-input"
                            type="email"
                            name="email"
                            placeholder=""
                            value={form.email}
                            onChange={onChange}
                            required
                        />
                    </label>

                    <label className="lg-label">
                        Password
                        <input
                            className="lg-input"
                            type="password"
                            name="password"
                            placeholder="•••••••••••"
                            value={form.password}
                            onChange={onChange}
                            required
                        />
                    </label>

                    <div className="lg-row">
                        <label className="lg-remember">
                            <input
                                type="checkbox"
                                name="remember"
                                checked={form.remember}
                                onChange={onChange}
                            />
                            <span>Remember me</span>
                        </label>
                        <a className="lg-link" href="/userforgot">Forgot your password</a>
                    </div>

                    {status.error && (
                        <p style={{ ...feedbackBaseStyle, color: "#ff6b6b" }}>{status.error}</p>
                    )}
                    {status.success && (
                        <p style={{ ...feedbackBaseStyle, color: "#4caf50", marginTop: "0px", marginBottom: "0px" }}>{status.success}</p>
                    )}

                    <button type="submit" className="lg-btn-primary" disabled={status.loading}>
                        {status.loading ? "Logging in..." : "Log In"}
                    </button>

                    {/* <div className="lg-divider">
                        <span>Or Continue With</span>
                    </div>

                    <button type="button" className="lg-btn-ghost">
                        Continue with LinkedIn
                    </button>
                    <button type="button" className="lg-btn-ghost">
                        Continue with Google
                    </button>

                    <a className="lg-create" href="/signup">Create an Account</a> */}
                </form>
            </section>
        </main>
    );
}


