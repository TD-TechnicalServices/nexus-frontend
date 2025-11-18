import React, { useState } from "react";
import signupImage from "./images/signup image.png"; // reuse your left visual

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "https://nexus-backend.nexus-hub.workers.dev";

export default function ForgotPassword() {
    const [email, setEmail] = useState("");
    const [status, setStatus] = useState({ submitting: false, message: "", error: "" });

    const onSubmit = async (e) => {
        e.preventDefault();
        if (status.submitting) return;
        setStatus({ submitting: true, message: "", error: "" });

        try {
            const response = await fetch(`${API_BASE_URL}/api/auth/admin/request-password-reset`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: email.trim() }),
            });
            const result = await response.json().catch(() => ({}));
            if (!response.ok) {
                const errorMessage = result?.error || "Unable to process password reset request.";
                setStatus({ submitting: false, message: "", error: errorMessage });
                return;
            }
            const successMessage =
                result?.message ||
                "If an admin account with this email exists, a password reset link has been sent.";
            setStatus({ submitting: false, message: successMessage, error: "" });
        } catch (err) {
            setStatus({
                submitting: false,
                message: "",
                error: "An unexpected error occurred. Please try again.",
            });
        }
    };

    return (
        <main className="fp-wrap">
            {/* Left full image */}
            <div className="fp-left">
                <img src={signupImage} alt="Nexus visual" />
            </div>

            {/* Right content */}
            <div className="fp-right">
                {/* Purple lock badge */}
                <div className="fp-badge" aria-hidden="true">
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                        <path d="M7 10V8a5 5 0 0110 0v2" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
                        <rect x="5" y="10" width="14" height="10" rx="3" stroke="#fff" strokeWidth="2" />
                    </svg>
                </div>

                <h1 className="fp-title">Forgot Your Password?</h1>
                <p className="fp-sub">Enter your email to reset it!</p>

                <form className="fp-form" onSubmit={onSubmit}>
                    <label className="fp-label">Email</label>
                    <input
                        type="email"
                        required
                        placeholder="Your email address"
                        className="fp-input"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        disabled={status.submitting}
                    />

                    <button type="submit" className="fp-btn" disabled={status.submitting}>
                        {status.submitting ? "Sending…" : "Confirm"}
                    </button>
                </form>

                {status.message && (
                    <p style={{ marginTop: "12px", color: "#34D399", textAlign: "center" }}>
                        {status.message}
                    </p>
                )}
                {status.error && (
                    <p style={{ marginTop: "12px", color: "#ff6b6b", textAlign: "center" }}>
                        {status.error}
                    </p>
                )}

                <button className="fp-back" type="button" onClick={() => window.history.back()}>
                    ← Return back to login page
                </button>

                <p className="fp-copy">
                    © 2025 Nexus, Developed by <a href="#">Techstello</a>
                </p>
            </div>
        </main>
    );
}
