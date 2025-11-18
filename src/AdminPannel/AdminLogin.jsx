import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import loginImage from "./images/signup image.png";
import { useAuth } from "../context/AuthContext.jsx";

export default function AdminLogin() {
    const [form, setForm] = useState({ email: "", password: "", remember: false });
    const [status, setStatus] = useState({ loading: false, error: null });
    const navigate = useNavigate();
    const { signIn, isAuthenticated, user } = useAuth();
    const feedbackStyle = { marginTop: "12px", color: "#ff6b6b", fontSize: "0.9rem" };

    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "";

    useEffect(() => {
        if (!isAuthenticated) return;
        const role = user?.user_metadata?.role ?? user?.role ?? "";
        if (role === "admin" || role === "superadmin") {
            navigate("/admin/dashboard", { replace: true });
        }
    }, [isAuthenticated, user, navigate]);

    const handleChange = (e) => {
        const { name, type, value, checked } = e.target;
        setForm((f) => ({ ...f, [name]: type === "checkbox" ? checked : value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatus({ loading: true, error: null });

        try {
            const response = await fetch(`${API_BASE_URL}/api/auth/admin/login`, {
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
                    error: payload.error || "Unable to sign in. Please try again.",
                });
                return;
            }

            if (!payload?.session) {
                setStatus({
                    loading: false,
                    error: "Login succeeded but no session was returned.",
                });
                return;
            }

            const sessionPayload = payload.session.user
                ? payload.session
                : {
                    ...payload.session,
                    ...(payload.user ? { user: payload.user } : {}),
                };

            signIn(sessionPayload, { remember: form.remember });
            navigate("/admin/dashboard", { replace: true });
            setStatus({ loading: false, error: null });
        } catch (err) {
            setStatus({
                loading: false,
                error: err instanceof Error ? err.message : "An unexpected error occurred.",
            });
        }
    };

    return (
        <main className="login-wrap">
            {/* Left Visual */}
            <div className="login-left">
                <img src={loginImage} alt="Nexus Visual" />
            </div>

            {/* Right Form */}
            <div className="login-right">
                <div className="login-hero">
                    <h1>Nice to see you!</h1>
                    <p>Enter your email and password to sign in</p>
                </div>

                <form className="login-form" onSubmit={handleSubmit}>
                    {/* Email */}
                    <label className="fi">
                        <span className="fi-label">Email</span>
                        <input
                            type="email"
                            name="email"
                            placeholder="Your email address"
                            value={form.email}
                            onChange={handleChange}
                            required
                            className="fi-input"
                        />
                    </label>

                    {/* Password + Forgot */}
                    <label className="fi">
                        <div className="fi-row">
                            <span className="fi-label">Password</span>

                        </div>
                        <input
                            type="password"
                            name="password"
                            placeholder="Your password"
                            value={form.password}
                            onChange={handleChange}
                            required
                            className="fi-input"
                        />
                        <a href="/admin/forgot" className="forgot-link">Forgot Password?</a>
                    </label>

                    {/* Remember toggle */}
                    <div className="remember-row">
                        <label className="toggle">
                            <input
                                type="checkbox"
                                name="remember"
                                checked={form.remember}
                                onChange={handleChange}
                            />
                            <span className="slider"></span>
                        </label>
                        <span>Remember me</span>
                    </div>

                    {/* Submit */}
                    {status.error && (
                        <p style={feedbackStyle}>{status.error}</p>
                    )}

                    <button type="submit" className="btn-primary" disabled={status.loading}>
                        {status.loading ? "Signing In..." : "Sign In"}
                    </button>
                </form>

                {/* Footer */}
                <p className="login-footer">
                    Don’t have an account? <a href="/admin/signup">Sign up</a>
                </p>
            </div>
        </main>
    );
}
