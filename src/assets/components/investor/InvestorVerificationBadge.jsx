import React, { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
// import "./Form.css";
import { useInvestorFormData } from "../../../context/InvestorFormContext.jsx";
import trustedBadgeIcon from "../../../assets/components/form/icons/Trusted Badge.png";
import trustedShieldIcon from "../../../assets/components/form/icons/Trusted Sheild.png";
import uploadIcon from "../../../assets/components/form/icons/Upload.png";
import useScrollToTop from "../../../hooks/useScrollToTop.js";

/* Top bar (same pattern as other steps) */
function OnboardTopBar({ title = "Investor Onboarding", stepText = "Step 7 of 8", percent = 87.5 }) {
    const pct = Math.max(0, Math.min(100, percent));
    return (
        <div className="ob-top">
            <div className="ob-top-row">
                <div className="ob-title">{title}</div>
                <div className="ob-step">{stepText}</div>
            </div>
            <div className="ob-progress">
                <div className="ob-progress-bar">
                    <div className="ob-progress-fill" style={{ width: `${pct}%` }} />
                    <div className="ob-progress-label">{pct}% Complete</div>
                </div>
            </div>
        </div>
    );
}

export default function VerificationBadge() {
    const navigate = useNavigate();
    const { data, setVerification } = useInvestorFormData();
    useScrollToTop();
    const { onePagerFile, onePagerUrl } = data.verification;

    const [error, setError] = useState("");
    const dropRef = useRef(null);

    const onPrev = () => navigate("/investor-collaboration-goals");
    const onNext = () => navigate("/investor-review-submit");

    const acceptPdf = (f) => {
        if (!f) return;
        if (f.type !== "application/pdf") {
            setError("PDF only, please.");
            setVerification({ onePagerFile: null });
            return;
        }
        if (f.size > 10 * 1024 * 1024) {
            setError("Max file size is 10MB.");
            setVerification({ onePagerFile: null });
            return;
        }
        setError("");
        setVerification({ onePagerFile: f });
    };

    const onInputChange = (e) => acceptPdf(e.target.files?.[0]);
    const onDragOver = (e) => { e.preventDefault(); dropRef.current?.classList.add("vb-drop--hover"); };
    const onDragLeave = () => dropRef.current?.classList.remove("vb-drop--hover");
    const onDrop = (e) => { e.preventDefault(); dropRef.current?.classList.remove("vb-drop--hover"); acceptPdf(e.dataTransfer.files?.[0]); };

    return (
        <>
            <OnboardTopBar stepText="Step 7 of 8" percent={87.5} />

            <section className="obf-wrap">
                <div style={{ background: "#0C0E13" }} className="obf-card vb-card">

                    {/* HERO — badge stacked above title/subtitle */}
                    <div className="vb-hero">
                        <span className="vb">
                            <img style={{ width: "72px", height: "72px" }}
                                src={trustedBadgeIcon}
                                alt=""

                            />
                        </span>
                        <h1 className="vb-title">Verification &amp; Trusted Badge</h1>
                        <p className="vb-sub">
                            Verified investors gain the Trusted Badge, giving investors confidence in your profile.
                        </p>
                    </div>

                    {/* BENEFITS PANEL */}
                    <div style={{ marginLeft: "150px", marginRight: "150px", marginTop: "20px" }} className="vb-benefits">
                        <div className="vb-benefits-head">
                            <span className="vb-benefits-iconn">
                                <img
                                    src={trustedShieldIcon}
                                    alt=""
                                    style={{ width: 50, height: 50, }}
                                />
                            </span>
                            <div style={{ marginLeft: "20px" }} className="vb-benefits-title">Trusted Badge Benefits</div>
                        </div>
                        <ul style={{ marginLeft: "85px" }} className="vb-benefits-list">
                            <li>Featured in startups newsletters.</li>
                            <li>3× higher investor engagement rates.</li>
                            <li>Priority placement in search results.</li>
                            <li>Access to exclusive verified-only events.</li>
                        </ul>
                    </div>

                    {/* UPLOAD BLOCK */}
                    <div style={{ marginLeft: "150px", marginRight: "150px" }} className="vb-upload-head">
                        <div className="vb-upload-title">Upload Pitch Deck or One-Pager</div>
                        <div className="vb-upload-sub">Help investors understand your startup quickly (PDF only, max 10MB)</div>
                    </div>

                    <div style={{ marginLeft: "150px", marginRight: "150px" }}
                        ref={dropRef}
                        className="vb-drop"
                        onDragOver={onDragOver}
                        onDragLeave={onDragLeave}
                        onDrop={onDrop}
                    >
                        <div className="vb-drop-center">
                            <span className="vb-upload" aria-hidden="true">
                                <img
                                    src={uploadIcon}
                                    alt=""
                                    style={{ width: 50, height: 50, objectFit: "contain" }}
                                />
                            </span>
                            <div className="vb-drop-title">Upload Your Pitch Deck</div>
                            <div className="vb-drop-sub">Click here or drag and drop your PDF</div>

                            <label className="vb-file-btn">
                                <input type="file" accept="application/pdf" onChange={onInputChange} />
                                Choose PDF
                            </label>

                            {onePagerFile && (
                                <div className="vb-file-meta">
                                    Selected: <strong>{onePagerFile.name}</strong> ({(onePagerFile.size / 1024 / 1024).toFixed(2)} MB)
                                </div>
                            )}
                            {!onePagerFile && onePagerUrl && (
                                <div className="vb-file-meta">
                                    Current file on record: <strong>{onePagerUrl.split("/").pop()}</strong>
                                </div>
                            )}
                            {error && <div className="vb-file-error">{error}</div>}
                        </div>
                    </div>

                    {/* SECURE CALLOUT */}
                    <div style={{ marginLeft: "150px", marginRight: "150px" }} className="vb-secure">
                        <div className="vb-secure-head">🔒 Your data is secure</div>
                        <p className="vb-secure-text">
                            All uploaded documents are encrypted and only shared with verified investors after your explicit consent.
                            You can remove uploaded files at any time from your dashboard.
                        </p>
                    </div>

                    {/* LINKEDIN */}
                    {/* <div style={{ marginLeft: "150px", marginRight: "150px" }} className="vb-linkedin">
                        <div className="vb-linkedin-col">
                            <div className="vb-linkedin-title">LinkedIn Verification</div>
                            <div className="vb-linkedin-sub">
                                Connect your LinkedIn profile to verify founder identity
                                <span className="vb-linkedin-note">
                                    Verification is optional but highly recommended for better visibility
                                </span>
                            </div>
                        </div>

                        <button
                            type="button"
                            className="vb-linkedin-btn"
                            onClick={() => alert("Link your LinkedIn flow goes here")}
                            aria-label="Connect LinkedIn"
                        >
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                                <path
                                    fill="#fff"
                                    d="M4.98 3.5A2.5 2.5 0 1 1 0 3.5a2.5 2.5 0 0 1 4.98 0ZM.5 8h4.9v14H.5V8Zm7.98 0h4.7v1.9h.07c.65-1.2 2.23-2.46 4.6-2.46 4.92 0 5.83 3.24 5.83 7.45V22H18.8v-6.2c0-1.48-.03-3.39-2.07-3.39-2.07 0-2.39 1.62-2.39 3.29V22H8.48V8Z"
                                />
                            </svg>
                            Connect LinkedIn
                        </button>
                    </div> */}

                    {/* ACTIONS inside the card */}
                    <div className="vb-actions">
                        <button style={{background:"#000000",height:"45px"}} type="button" className="obf-btn obf-btn-ghost" onClick={onPrev}>Previous</button>
                        <button style={{background:"#6B26D9",height:"45px"}} type="button" className="obf-btn obf-btn-primary" onClick={onNext}>Review Profile</button>
                    </div>
                </div>
            </section>
        </>
    );
}
