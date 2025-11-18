// StartupOnboarding.jsx
import React from "react";
import "./Form.css";
import { Link } from "react-router-dom";
import rocketIcon from "../../../assets/components/form/icons/Rocket.png";
import investorConnectionsIcon from "../../../assets/components/form/icons/investor connections.png";
import trustedBadgeIcon from "../../../assets/components/form/icons/Trusted Badge.png";

/** Purple atom icon with gradient stroke */
const AtomIcon = () => (
    <img style={{ width: "72px", height: "72px" }} src={rocketIcon} />
);

export default function StartupOnboarding({
    title = "Startup Onboarding",
    stepText = "Step 0 of 8",
    percent = 0,
}) {
    const pct = Math.max(0, Math.min(100, percent));

    return (
        <>
            {/* Top bar + progress */}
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

            {/* Card (same width as progress container) */}
            <section className="obc-card">
                {/* Centered icon over title */}
                <div className="obc-hero obc-hero--stack">
                    <AtomIcon />
                    <h1 className="obc-title">Join The Global Quantum Network</h1>
                </div>

                <p className="obc-sub">
                    Get discovered by investors, enterprises, and partners. Verified
                    profiles gain a trusted badge.
                </p>

                {/* Two features */}
                <div className="obc-features obc-features--two">
                    <div className="obc-feature">
                        <div className="obc-ic" aria-hidden="true">
                            <img
                                src={investorConnectionsIcon}
                                alt=""
                                width="80"
                                height="80"
                            />
                        </div>
                        <h3 className="obc-ftitle">INVESTOR CONNECTIONS</h3>
                        <p className="obc-ftext">
                            Access our network of quantum-focused
                            VCs, family offices, corporate ventures, private equity, angel investors and High net worth individuals.
                        </p>
                    </div>

                    <div className="obc-feature">
                        <div className="obc-ic" aria-hidden="true">
                            <img
                                src={trustedBadgeIcon}
                                alt=""
                                width="80"
                                height="80"
                            />
                        </div>
                        <h3 className="obc-ftitle">TRUSTED BADGE</h3>
                        <p className="obc-ftext">
                            Verified startups gain credibility
                            and enhanced visibility.
                        </p>
                    </div>
                </div>

                {/* Stats headline + numbers */}
                <h2 className="obc-join">Join 350+ quantum startups</h2>

                {/* <div className="obc-stats">
                    <div className="obc-stat">
                        <div style={{ color: "#6123C5" }} className="obc-num">$2.5B+</div>
                        <div className="obc-lbl">Funding Tracked</div>
                    </div>
                    <div className="obc-stat">
                        <div style={{ color: "#00BFFF" }} className="obc-num">150+</div>
                        <div className="obc-lbl">Active Investors</div>
                    </div>
                    <div className="obc-stat">
                        <div style={{ color: "#0FF" }} className="obc-num">50+</div>
                        <div className="obc-lbl">Enterprise Partners</div>
                    </div>
                </div> */}

               

                {/* CTA now inside card */}
                <div className="obc-cta">
                    <Link to="/basic-information" className="obc-btn">
                        Start Onboarding
                    </Link>
                </div>
                 <p className="obc-note">
                    Takes 5–10 minutes · Your data is secure · Free forever
                </p>
            </section>
        </>
    );
}
