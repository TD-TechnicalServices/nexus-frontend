import React, { useState } from "react";
// import "./ForgotPassword.css";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "https://nexus-backend.nexus-hub.workers.dev";

export default function ForgotPassword() {
    const [email, setEmail] = useState("");
    const [status, setStatus] = useState({ submitting: false, message: "", error: "" });

    const onSubmit = async (e) => {
        e.preventDefault();
        if (status.submitting) return;
        setStatus({ submitting: true, message: "", error: "" });
        try {
            const response = await fetch(`${API_BASE_URL}/api/auth/request-password-reset`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email }),
            });
            const result = await response.json().catch(() => ({}));
            if (!response.ok) {
                const errorMessage = result?.error || "Unable to process password reset request.";
                setStatus({ submitting: false, message: "", error: errorMessage });
                return;
            }
            setStatus({
                submitting: false,
                message: result?.message || "If an account with this email exists, a password reset link has been sent.",
                error: "",
            });
        } catch (err) {
            setStatus({
                submitting: false,
                message: "",
                error: "An unexpected error occurred. Please try again.",
            });
        }
    };

    return (
        <main className="fp2-wrap">
            <section className="fp2-card">
                <h1 className="fp2-title">Forgot Your Password?</h1>
                <p className="fp2-desc">Enter your details to reset it.</p>

                <form className="fp2-form" onSubmit={onSubmit}>
                    <label className="fp2-label">Email Address</label>
                    <input
                        type="email"
                        className="fp2-input"
                        placeholder="you@company.com"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        disabled={status.submitting}
                    />

                    <button type="submit" className="fp2-btn" disabled={status.submitting}>
                        {status.submitting ? "Sending…" : "Confirm"}
                    </button>
                </form>

                {status.message && <p className="fp2-success">{status.message}</p>}
                {status.error && <p className="fp2-error">{status.error}</p>}
            </section>
        </main>
    );
}
