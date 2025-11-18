import React from "react";
import { useNavigate } from "react-router-dom";
// import "./Form.css";
import { useInvestorFormData } from "../../../context/InvestorFormContext.jsx";
import purpleArrowIcon from "../../../assets/components/form/icons/Purple Arrow.png";
import lightArrowIcon from "../../../assets/components/form/icons/Light Arrow.png";
import fundingIcon from "../../../assets/components/form/icons/Funding Icon.png";
import yellowPinIcon from "../../../assets/components/form/icons/Yellow Pin.png";
import useScrollToTop from "../../../hooks/useScrollToTop.js";

/* ------- Reusable Top Bar ------- */
function OnboardTopBar({ title = "Investor Onboarding", stepText = "Step 4 of 8", percent = 70 }) {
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

export default function StageFunding() {
    const navigate = useNavigate();
    const { data, setInvestment } = useInvestorFormData();
    useScrollToTop();
    const { stages, styles, revenueStatuses, currentlyInvesting, fundingAmount, startupsFunded } = data.investment;

    const toggleMulti = (current = [], value) =>
        current.includes(value) ? current.filter((entry) => entry !== value) : [...current, value];

    const selectedStages = Array.isArray(stages) ? stages : [];
    const toggleStage = (val) => {
        setInvestment({ stages: toggleMulti(selectedStages, val) });
    };
    const toggleStyle = (val) => setInvestment({ styles: toggleMulti(styles, val) });
    const toggleRevenue = (val) => setInvestment({ revenueStatuses: toggleMulti(revenueStatuses, val) });
    const selectFundingAmount = (val) =>
        setInvestment({ fundingAmount: fundingAmount === val ? "" : val });
    const selectStartupsFunded = (val) =>
        setInvestment({ startupsFunded: startupsFunded === val ? "" : val });

    const onPrev = () => navigate("/investor-technology-focus");
    const onNext = () => navigate("/investor-team-expertise"); // set your next route

    return (
        <>
            <OnboardTopBar percent={50} stepText="Step 4 of 8" />

            <section className="obf-wrap">
                <div style={{ background: "#0C0E13" }} className="obf-card sf-card">
                    {/* Hero */}
                    <div className="bi2-head">
                        <img className="bi2-head-icon" src={purpleArrowIcon}
                            style={{ width: "72px", height: "72px" }} />
                        <h1 className="bi2-title">Stage & Alignment</h1>
                        <p className="bi2-sub">Which stage of growth are you currently aligned with?</p>
                    </div>

                    {/* Current Stage */}
                    <div style={{ marginRight: "20px" }} className="sf-section">
                        <h3 className="sf-h">Startup Stage</h3>
                        <div className="sf-grid sf-grid-5 compact">
                            {["Pre Seed", "Seed", "Series A", "Series B", "Series C+", "Late Stage", "Growth"].map((label) => (
                                <button
                                    key={label}
                                    type="button"
                                    className={`sf-pill ${selectedStages.includes(label) ? "is-selected" : ""}`}
                                    onClick={() => toggleStage(label)}
                                >
                                    {label}
                                </button>
                            ))}
                        </div>
                    </div>


                    {/* Investment Style */}
                    <div className="sf-section">
                        <h3 className="sf-h">Investment Style</h3>
                        <div className="sf-grid sf-grid-3 compact">
                            {["Active Board Involvement", "Hands-off Capital", "Co - Investor", "Lead Investor"].map((label) => (
                                <button
                                    key={label}
                                    type="button"
                                    className={`sf-pill ${styles.includes(label) ? "is-selected" : ""}`}
                                    onClick={() => toggleStyle(label)}
                                >
                                    {label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Revenue Status */}
                    <div className="sf-section">
                        <h3 className="sf-h">Startup Revenue Status</h3>
                        <div className="sf-grid sf-grid-2 compact">
                            <button
                                type="button"
                                className={`sf-pill ${revenueStatuses.includes("pre") ? "is-selected" : ""}`}
                                onClick={() => toggleRevenue("pre")}
                            >
                                Pre Revenue
                            </button>
                            <button
                                type="button"
                                className={`sf-pill ${revenueStatuses.includes("current") ? "is-selected" : ""}`}
                                onClick={() => toggleRevenue("current")}
                            >
                                Currently Generating Revenue
                            </button>
                        </div>
                    </div>

                    {/* Currently Raising */}
                    <div className="sf-section sf-row-between">
                        <div>
                            <h3 className="sf-h">Currently Funding</h3>
                            <div className="sf-help">Are you actively deploying capital?</div>
                        </div>
                        <button
                            type="button"
                            className={`sf-switch ${currentlyInvesting ? "is-on" : ""}`}
                            onClick={() => setInvestment({ currentlyInvesting: !currentlyInvesting })}
                            aria-pressed={currentlyInvesting}
                            aria-label="Toggle raising"
                        >
                            <span className="sf-knob" />
                        </button>
                    </div>

                    {/* Currently Seeking */}
                    <div className="sf-section">
                        <div className="sf-row-with-icon">
                            <img style={{ width: "50px", height: "50px" }} src={lightArrowIcon} alt="" className="sf-mini-icon" />
                            <h3 className="sf-h">Funding Amount</h3>
                        </div>
                        <div className="sf-grid sf-grid-4 compact">
                            {[">$500K", "$500K - $1M", "$1M - $5M", "$10 - $15M", "$15 - $20M", "$20M+"].map((label) => (
                                <button
                                    key={label}
                                    type="button"
                                    className={`sf-pill ${fundingAmount === label ? "is-selected" : ""}`}
                                    onClick={() => selectFundingAmount(label)}
                                >
                                    {label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Funding Raised Till Date */}
                    <div className="sf-section">
                        <div className="sf-row-with-icon">
                            <img style={{ width: "50px", height: "50px" }} src={fundingIcon} alt="" className="sf-mini-icon" />
                            <h3 className="sf-h">Startups Portfolio</h3>
                        </div>
                        <div className="sf-grid sf-grid-4 compact">
                            {["1 - 5 Companies ", "6 - 10 Companies", "11 - 15 Companies", "16 - 20 Companies", "21 - 25 Companies", "26 - 30 Companies", "30+ Companies"].map((label) => (
                                <button style={{width:"164px"}}
                                    key={label}
                                    type="button"
                                    className={`sf-pill ${startupsFunded === label ? "is-selected" : ""}`}
                                    onClick={() => selectStartupsFunded(label)}
                                >
                                    {label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Why this matters panel */}
                    <div className="sf-note">
                        <div className="sf-note-icon">
                            <img style={{ width: "20px", height: "20px" }} src={yellowPinIcon} />
                        </div>
                        <div className="sf-note-content">
                            <h4 className="sf-note-title">Why this matters?</h4>
                            <p className="sf-note-text">
                                This information helps our AI match you with relevant investors who focus on your
                                stage and ticket size. Verified funding data increases your profile credibility by 3x.
                            </p>
                        </div>
                    </div>

                    {/* outside actions */}
                    <div className="obf-actions-outside">
                        <button style={{ background: "#000000", height: "45px" }} type="button" className="obf-btn obf-btn-ghost" onClick={onPrev}>Previous</button>
                        <button style={{ background: "#6B26D9", height: "45px" }} type="button" className="obf-btn obf-btn-primary" onClick={onNext}>Next</button>
                    </div>

                </div>
            </section>
        </>
    );
}
