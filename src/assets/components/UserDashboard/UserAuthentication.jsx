import React, { useEffect, useRef, useState } from "react";

export default function Authentication() {
    const LENGTH = 5;
    const [otp, setOtp] = useState(Array(LENGTH).fill(""));
    const inputsRef = useRef([]);
    const [secs, setSecs] = useState(26);
    const [canResend, setCanResend] = useState(false);

    // countdown
    useEffect(() => {
        if (secs <= 0) {
            setCanResend(true);
            return;
        }
        const t = setTimeout(() => setSecs((s) => s - 1), 1000);
        return () => clearTimeout(t);
    }, [secs]);

    const focusAt = (i) => inputsRef.current[i]?.focus();

    const onChange = (i, v) => {
        const val = v.replace(/\D/g, "").slice(0, 1); // 1 digit only
        const next = [...otp];
        next[i] = val;
        setOtp(next);
        if (val && i < LENGTH - 1) focusAt(i + 1);
    };

    const onKeyDown = (i, e) => {
        if (e.key === "Backspace") {
            if (otp[i]) {
                const next = [...otp];
                next[i] = "";
                setOtp(next);
            } else if (i > 0) {
                focusAt(i - 1);
            }
        }
        if (e.key === "ArrowLeft" && i > 0) focusAt(i - 1);
        if (e.key === "ArrowRight" && i < LENGTH - 1) focusAt(i + 1);
    };

    const onPaste = (e) => {
        e.preventDefault();
        const digits = (e.clipboardData.getData("text") || "").replace(/\D/g, "");
        if (!digits) return;
        const next = [...otp];
        for (let i = 0; i < LENGTH; i++) next[i] = digits[i] || "";
        setOtp(next);
        const lastFilled = Math.min(digits.length, LENGTH) - 1;
        focusAt(lastFilled >= 0 ? lastFilled : 0);
    };

    const code = otp.join("");
    const isComplete = code.length === LENGTH;

    const submit = (e) => {
        e.preventDefault();
        if (!isComplete) return;
        alert(`Code submitted: ${code}`);
    };

    const resend = () => {
        if (!canResend) return;
        // pretend API call
        setSecs(26);
        setCanResend(false);
    };

    return (
        <main className="auth-wrap">
            <section className="auth-card">
                <h1 className="auth-title">Authentication</h1>
                <p className="auth-sub">Enter the 5 digit code sent to your email</p>

                <form onSubmit={submit} className="auth-form" autoComplete="one-time-code">
                    <div className="otp-row" onPaste={onPaste}>
                        {otp.map((val, i) => (
                            <input
                                key={i}
                                ref={(el) => (inputsRef.current[i] = el)}
                                inputMode="numeric"
                                pattern="\d*"
                                maxLength={1}
                                className="otp-input"
                                value={val}
                                onChange={(e) => onChange(i, e.target.value)}
                                onKeyDown={(e) => onKeyDown(i, e)}
                            />
                        ))}
                    </div>

                    <button className="auth-btn" type="submit" disabled={!isComplete}>
                        Confirm
                    </button>

                    <div className="auth-meta">
                        <button
                            type="button"
                            className={`auth-link ${canResend ? "is-active" : ""}`}
                            onClick={resend}
                            disabled={!canResend}
                        >
                            Resend code
                        </button>
                        <span className="auth-timer">{secs} seconds</span>
                    </div>
                </form>
            </section>
        </main>
    );
}
