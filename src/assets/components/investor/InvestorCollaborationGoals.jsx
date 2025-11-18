import React from "react";
import { useNavigate } from "react-router-dom";
import "../form/Form.css";
import { useInvestorFormData } from "../../../context/InvestorFormContext.jsx";

/* Tile icons */
import investorsIcon from "../../../assets/components/form/icons/Dollar.png";
import corpIcon from "../../../assets/components/form/icons/Corporate Partnerships Blue.png";
import researchIcon from "../../../assets/components/form/icons/Research Collaborations.png";
import talentIcon from "../../../assets/components/form/icons/Talent Hunt.png";
import collaborationGoalsIcon from "../../../assets/components/form/icons/Collaboration Goals.png";
import yellowPinIcon from "../../../assets/components/form/icons/Yellow Pin.png";
import useScrollToTop from "../../../hooks/useScrollToTop.js";

/* Top bar */
function OnboardTopBar({ title = "Investor Onboarding", stepText = "Step 6 of 8", percent = 75 }) {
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

export default function CollaborationGoals() {
  const navigate = useNavigate();
  const { data, setCollaborationGoals } = useInvestorFormData();
  useScrollToTop();
    const picked = data.collaborationGoals;

    const toggle = (key) => {
        const next = picked.includes(key)
            ? picked.filter((k) => k !== key)
            : [...picked, key];
        setCollaborationGoals(next);
    };

    const goals = [
        { key: "investors", title: "Seeking Startups", desc: "Find startups seeking investment at your preferred stage", icon: investorsIcon },
        { key: "corp", title: "Corporate Partnerships", desc: "Access corporate-backed opportunities and partnerships", icon: corpIcon },
        { key: "research", title: "Academic Partnerships", desc: "Support university spinouts and research commercialization", icon: researchIcon },
        { key: "talent", title: "Mentoring & Advisory", desc: "Provide expertise and mentoring to portfolio companies", icon: talentIcon },
    ];

    const onPrev = () => navigate("/investor-team-expertise");
    const onNext = () => navigate("/investor-verification-badge");

    return (
        <>
            <OnboardTopBar stepText="Step 6 of 8" percent={75} />

            <section className="obf-wrap">
                <div style={{ background: "#0C0E13" }} className="obf-card cg-card">
                    {/* Hero (badge stacked above title) */}
                    <div className="cg-hero">
                        <span className="cg">
                            <img style={{ width: "72px", height: "72px" }} src={collaborationGoalsIcon} />
                        </span>
                        <h1 className="cg-title">Collaboration Goals</h1>
                        <p className="cg-sub">What are you looking for from the Quantum Nexus community?</p>
                    </div>

                    {/* Goal tiles */}
                    <div style={{ marginLeft: "150px", marginRight: "150px", marginTop: "20px",}} className="cg-list">
                        {goals.map(({ key, title, desc, icon }) => {
                            const isOn = picked.includes(key);
                            return (
                                <button
                                    key={key}
                                    type="button"
                                    className={`cg-item ${isOn ? "is-selected" : ""}`}
                                    onClick={() => toggle(key)}
                                >
                                    <span className="cg-check" aria-hidden="true" />
                                    <span className="cg-icon" aria-hidden="true">
                                        <img src={icon} alt={title} style={{ width: 40, height: 40, objectFit: "contain" }} />
                                    </span>
                                    <span className="cg-text">
                                        <span className="cg-title-sm">{title}</span>
                                        <span className="cg-desc">{desc}</span>
                                    </span>
                                </button>
                            );
                        })}
                    </div>

                    {/* Purple info callout */}
                    <div style={{ marginLeft: "150px", marginRight: "150px", marginTop: "50px" }} className="cg-info">
                        <div className="cg-info-head">
                            <span className="cg-bolt">
                                <img style={{ width: "20px", height: "20px" }} src={yellowPinIcon} />
                            </span>
                            <span className="cg-info-title">What happens next?</span>
                        </div>
                        <ul className="cg-bullets">
                            <li>Our AI will match you with relevant opportunities.</li>
                            <li>You’ll receive curated introductions based on your goals.</li>
                            <li>Access exclusive events and networking opportunities.</li>
                            <li>Get featured in our weekly startup spotlight.</li>
                        </ul>
                    </div>

                    <p className="cg-note">Please select at least one collaboration goal to continue</p>

                    {/* Actions INSIDE card */}
                    <div className="cg-actions">
                        <button style={{ background: "#000000",height:"45px" }} type="button" className="obf-btn obf-btn-ghost" onClick={onPrev}>Previous</button>
                        <button style={{ background: "#6B26D9",height:"45px" }} type="button" className="obf-btn obf-btn-primary" onClick={onNext}>Next</button>
                    </div>
                </div>
            </section>
        </>
    );
}
