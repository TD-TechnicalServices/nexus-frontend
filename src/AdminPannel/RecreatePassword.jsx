import React, { useEffect, useMemo, useState } from "react";
import signupImage from "./images/signup image.png"; // left visual

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "https://nexus-backend.nexus-hub.workers.dev";

export default function RecreatePassword() {
    const [pw1, setPw1] = useState("");
    const [pw2, setPw2] = useState("");
    const [status, setStatus] = useState({ submitting: false, message: "", error: "" });
    const minLen = 8;

    const token = useMemo(() => {
        try {
            const params = new URLSearchParams(window.location.search);
            return params.get("token")?.trim() ?? "";
        } catch {
            return "";
        }
    }, []);

    useEffect(() => {
        if (!token) {
            setStatus((prev) => ({
                ...prev,
                error: "Reset link is invalid or has expired.",
            }));
        }
    }, [token]);

    const mismatch = pw1 && pw2 && pw1 !== pw2;
    const tooShort = pw1 && pw1.length < minLen;
    const disabled = status.submitting || !token || !pw1 || !pw2 || mismatch || tooShort;

    const onSubmit = async (e) => {
        e.preventDefault();
        if (disabled) return;

        setStatus({ submitting: true, message: "", error: "" });

        try {
            const response = await fetch(`${API_BASE_URL}/api/auth/admin/reset-password`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    token,
                    password: pw1,
                    confirmPassword: pw2,
                }),
            });
            const result = await response.json().catch(() => ({}));

            if (!response.ok) {
                const errorMessage = result?.error || "Unable to update password. The reset link might have expired.";
                setStatus({ submitting: false, message: "", error: errorMessage });
                return;
            }

            setStatus({
                submitting: false,
                message: result?.message || "Password updated successfully. You may now log in.",
                error: "",
            });
            setPw1("");
            setPw2("");
        } catch (err) {
            setStatus({
                submitting: false,
                message: "",
                error: "An unexpected error occurred. Please try again.",
            });
        }
    };

    return (
        <main className="rp-wrap">
            {/* Left full image */}
            <div className="rp-left">
                <img src={signupImage} alt="Nexus visual" />
            </div>

            {/* Right content */}
            <div className="rp-right">
                <div className="rp-badge" aria-hidden="true">
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                        <path d="M7 10V8a5 5 0 0110 0v2" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
                        <rect x="5" y="10" width="14" height="10" rx="3" stroke="#fff" strokeWidth="2" />
                    </svg>
                </div>

                <h1 className="rp-title">Recreate Your Password</h1>
                <p className="rp-sub">Enter your new password!</p>

                <form className="rp-form" onSubmit={onSubmit} noValidate>
                    <label className="rp-label">New Password</label>
                    <input
                        type="password"
                        className="rp-input"
                        placeholder="New password"
                        value={pw1}
                        onChange={(e) => setPw1(e.target.value)}
                        aria-invalid={tooShort}
                        disabled={status.submitting || !token}
                    />
                    {tooShort && (
                        <p className="rp-hint">Password must be at least {minLen} characters.</p>
                    )}

                    <label className="rp-label">Confirm Password</label>
                    <input
                        type="password"
                        className="rp-input"
                        placeholder="Confirm password"
                        value={pw2}
                        onChange={(e) => setPw2(e.target.value)}
                        aria-invalid={mismatch}
                        disabled={status.submitting || !token}
                    />
                    {mismatch && <p className="rp-hint">Passwords don’t match.</p>}

                    <button className="rp-btn" type="submit" disabled={disabled}>
                        {status.submitting ? "Updating…" : "Confirm"}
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

                <p className="rp-copy">© 2025 Nexus, Developed by <a href="#">Techstello</a></p>
            </div>
        </main>
    );
}
