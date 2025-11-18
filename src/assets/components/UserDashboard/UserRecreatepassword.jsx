import React, { useEffect, useMemo, useState } from "react";
import { supabase } from "../../../supabaseClient";

export default function RecreatePassword() {
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [status, setStatus] = useState({ submitting: false, message: "", error: "" });

    const recoverySession = useMemo(() => {
        const hash = window.location.hash.startsWith("#") ? window.location.hash.slice(1) : "";
        if (!hash) return null;
        const params = new URLSearchParams(hash);
        const access_token = params.get("access_token");
        const refresh_token = params.get("refresh_token");
        const expires_in = params.get("expires_in");
        if (!access_token || !refresh_token) {
            return null;
        }
        return {
            access_token,
            refresh_token,
            expires_in: expires_in ? Number(expires_in) : undefined,
        };
    }, []);

    useEffect(() => {
        if (!recoverySession) {
            setStatus((prev) => ({ ...prev, error: "Reset link is invalid or has expired." }));
        }
    }, [recoverySession]);

    const onSubmit = async (e) => {
        e.preventDefault();
        if (status.submitting) return;
        if (!recoverySession?.access_token) {
            setStatus({ submitting: false, message: "", error: "Reset link is invalid or has expired." });
            return;
        }
        if (password !== confirmPassword) {
            setStatus({ submitting: false, message: "", error: "Passwords do not match." });
            return;
        }
        setStatus({ submitting: true, message: "", error: "" });
        try {
            await supabase.auth.setSession(recoverySession);
            const { error } = await supabase.auth.updateUser({ password });
            if (error) throw error;
            setStatus({
                submitting: false,
                message: "Password updated successfully. You may now log in.",
                error: "",
            });
            setPassword("");
            setConfirmPassword("");
        } catch (err) {
            setStatus({
                submitting: false,
                message: "",
                error: err instanceof Error ? err.message : "Unable to update password.",
            });
        }
    };

    const disabled = status.submitting || !recoverySession?.access_token;

    return (
        <main className="rp-wrap">
            <section className="rp-card">
                <h1 className="rp-title">Recreate Your Password</h1>
                <p className="rp-sub">Enter your new password!</p>

                <form className="rp-form" onSubmit={onSubmit}>
                    <label className="rp-label">
                        <span>New password</span>
                        <input
                            className="rp-input"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            disabled={disabled}
                        />
                    </label>

                    <label className="rp-label">
                        <span>Confirm password</span>
                        <input
                            className="rp-input"
                            type="password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            required
                            disabled={disabled}
                        />
                    </label>

                    <button className="rp-btn" type="submit" disabled={disabled}>
                        {status.submitting ? "Updating…" : "Confirm"}
                    </button>
                </form>

                {status.message && <p className="rp-success">{status.message}</p>}
                {status.error && <p className="rp-error">{status.error}</p>}
            </section>
        </main>
    );
}
