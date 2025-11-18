import React, { useState, useRef } from "react";
// import "./Authentication.css";
import signupImage from "./images/signup image.png";

export default function Authentication() {
    const [otp, setOtp] = useState(new Array(5).fill(""));
    const inputs = useRef([]);

    const handleChange = (value, index) => {
        if (/^[0-9]?$/.test(value)) {
            const newOtp = [...otp];
            newOtp[index] = value;
            setOtp(newOtp);

            if (value && index < 4) {
                inputs.current[index + 1].focus();
            }
        }
    };

    const handleKeyDown = (e, index) => {
        if (e.key === "Backspace" && !otp[index] && index > 0) {
            inputs.current[index - 1].focus();
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        alert(`Entered Code: ${otp.join("")}`);
    };

    return (
        <main className="auth-wrap">
            {/* Left visual */}
            <div className="auth-left">
                <img src={signupImage} alt="Nexus Visual" />
            </div>

            {/* Right side */}
            <div className="auth-right">
                <div className="auth-badge">
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                        <path
                            d="M7 10V8a5 5 0 0110 0v2"
                            stroke="#fff"
                            strokeWidth="2"
                            strokeLinecap="round"
                        />
                        <rect
                            x="5"
                            y="10"
                            width="14"
                            height="10"
                            rx="3"
                            stroke="#fff"
                            strokeWidth="2"
                        />
                    </svg>
                </div>

                <h1 className="auth-title">Authentication</h1>
                <p className="auth-sub">Enter the 5 digit code sent to your email</p>

                <form onSubmit={handleSubmit} className="auth-form">
                    <div className="auth-otp">
                        {otp.map((digit, i) => (
                            <input
                                key={i}
                                type="text"
                                maxLength="1"
                                value={digit}
                                onChange={(e) => handleChange(e.target.value, i)}
                                onKeyDown={(e) => handleKeyDown(e, i)}
                                ref={(el) => (inputs.current[i] = el)}
                            />
                        ))}
                    </div>
                    <button type="submit" className="auth-btn">
                        Confirm
                    </button>
                </form>

                <div className="auth-footer">
                    <span className="resend">Resend code</span>
                    <span className="timer">24 seconds</span>
                </div>
            </div>
        </main>
    );
}
