import React, { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./Admin.css";
import signupImage from "./images/signup image.png";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? "https://nexus-backend.nexus-hub.workers.dev";

export default function AdminSignup() {
  const location = useLocation();
  const navigate = useNavigate();
  const inviteType = useMemo(() => new URLSearchParams(location.search).get("type"), [location.search]);
  const inviteEmail = useMemo(() => new URLSearchParams(location.search).get("email") ?? "", [location.search]);

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: inviteEmail,
    password: "",
    remember: false,
  });
  useEffect(() => {
    setForm((previous) => ({
      ...previous,
      email: inviteEmail,
    }));
  }, [inviteEmail]);
  const [status, setStatus] = useState({ loading: false, error: null, success: null });

  const handleChange = (event) => {
    const { name, type, value, checked } = event.target;
    setForm((previous) => ({ ...previous, [name]: type === "checkbox" ? checked : value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatus({ loading: true, error: null, success: null });

    try {
      const emailValue = form.email.trim();
      const response = await fetch(`${API_BASE_URL}/api/admin/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: emailValue,
          password: form.password,
          firstName: form.firstName.trim(),
          lastName: form.lastName.trim(),
        }),
      });

      const payload = await response.json().catch(() => ({}));

      if (!response.ok) {
        setStatus({
          loading: false,
          error: payload.error || "Unable to complete admin registration.",
          success: null,
        });
        return;
      }

      setStatus({
        loading: false,
        error: null,
        success: "Registration successful. Redirecting to sign in...",
      });
      setForm({
        firstName: "",
        lastName: "",
        email: "",
        password: "",
        remember: false,
      });
      setTimeout(() => {
        navigate("/admin/login", { replace: true, state: { email: emailValue } });
      }, 1500);
    } catch (error) {
      setStatus({
        loading: false,
        error:
          error instanceof Error ? error.message : "An unexpected error occurred during registration.",
        success: null,
      });
    }
  };

    return (
        <main className="admin-wrap">
            {/* LEFT IMAGE */}
            <div className="admin-left">
                <img src={signupImage} alt="Nexus Visual" />
            </div>

            {/* RIGHT SIDE */}
            <div className="admin-right">
                {/* >>> Heading OUTSIDE the card (exact like mock) */}
                <div className="admin-hero">
                    <h1>Welcome to Nexus Admin</h1>
                    <p style={{ textAlign: "center" }}>
                        Sign up to unlock full control over startups, <br />
                        investors, and experts.
                    </p>
                </div>

                {/* FORM CARD */}
                <section className="admin-card">
                    {inviteType === "invite" && (
                        <div className="admin-invite-banner">
                            <strong>Admin invite verified.</strong>
                            <span>
                                Complete your profile below{form.email ? ` for ${form.email}` : ""} to finish
                                registration.
                            </span>
                        </div>
                    )}
                    {/* <div className="social-login">
                        <span className="sl-label">Register with</span>
                        <div className="social-icons">
                            <button type="button" aria-label="Continue with Facebook">
                                f
                            </button>
                            <button type="button" aria-label="Continue with Apple">
                                
                            </button>
                            <button type="button" aria-label="Continue with Google">
                                G
                            </button>
                        </div>
                    </div>

                    <div className="divider"><span>or</span></div> */}

                    <form onSubmit={handleSubmit} className="admin-form">
                        <div className="admin-form-split">
                            <label className="fi">
                                <span className="fi-label">First Name</span>
                                <input
                                    type="text"
                                    name="firstName"
                                    placeholder="Your first name"
                                    value={form.firstName}
                                    onChange={handleChange}
                                    required
                                />
                            </label>
                            <label className="fi">
                                <span className="fi-label">Last Name</span>
                                <input
                                    type="text"
                                    name="lastName"
                                    placeholder="Your last name"
                                    value={form.lastName}
                                    onChange={handleChange}
                                    required
                                />
                            </label>
                        </div>

                        <label className="fi">
                            <span className="fi-label">Email</span>
                            <input
                                type="email"
                                name="email"
                                placeholder="you@example.com"
                                value={form.email}
                                onChange={handleChange}
                                required
                            />
                        </label>

                        <label className="fi">
                            <span className="fi-label">Password</span>
                            <input
                                type="password"
                                name="password"
                                placeholder="Create a secure password"
                                value={form.password}
                                onChange={handleChange}
                                required
                            />
                        </label>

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

                        {status.error && <p className="admin-error">{status.error}</p>}
                        {status.success && <p className="admin-success">{status.success}</p>}

                        <button type="submit" className="btn-primary" disabled={status.loading}>
                            {status.loading ? "Creating..." : "Sign Up"}
                        </button>
                    </form>

                    <p className="footer-text">
                        Already have an account? <a href="/admin/login">Sign in</a>
                    </p>
                </section>

                {/* tiny footer under the card (as in mock) */}
                <p className="admin-copy">
                    © 2025 Nexus, Developed by <a href="#">Techstello</a>
                </p>
            </div>
        </main>
    );
}
