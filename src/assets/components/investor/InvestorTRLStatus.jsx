import React from "react";
import { useNavigate } from "react-router-dom";
import "../form/Form.css";
import { useInvestorFormData } from "../../../context/InvestorFormContext.jsx";

/* ---- Header badge (same as startup) ---- */
import trlBadge from "../../../assets/components/form/icons/TRL Status.png";
import useScrollToTop from "../../../hooks/useScrollToTop.js";

/* ------------ Reusable Top Bar (inline) ------------ */
function OnboardTopBar({ title = "INVESTOR ONBOARDING", stepText = "STEP 6 OF 10", percent = 60 }) {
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

/* ------------ Page ------------ */
export default function InvestorTRLStatus() {
    const navigate = useNavigate();
    const { data, setTechnology } = useInvestorFormData();
    useScrollToTop();
    const { trl } = data.technology; // multi-select

    /* same structure as startup: label (left), desc (right) */
    const list = [
        { id: "trl1", label: "TRL 1", desc: "Basic Principles Observed" },
        { id: "trl2", label: "TRL 2", desc: "Technology Concept Formulated" },
        { id: "trl3", label: "TRL 3", desc: "Experimental Proof of Concept" },
        { id: "trl4", label: "TRL 4", desc: "Technology Validated in Lab" },
        { id: "trl5", label: "TRL 5", desc: "Technology Validated in Relevant Environment" },
        { id: "trl6", label: "TRL 6", desc: "Technology Demonstrated in Relevant Environment" },
        { id: "trl7", label: "TRL 7", desc: "System Prototype Demonstration in Operational Environment" },
        { id: "trl8", label: "TRL 8", desc: "System Complete and Qualified" },
        { id: "trl9", label: "TRL 9", desc: "Actual System Proven in Operational Environment" },
    ];

    const toggle = (id) => {
        const next = trl.includes(id)
            ? trl.filter((x) => x !== id)
            : [...trl, id];
        setTechnology({ trl: next });
    };

    const onPrev = () => navigate("/investor-technology-tags");
    const onNext = () => navigate("/investor-stage-funding");

    return (
        <>
            <OnboardTopBar stepText="STEP 6 OF 10" percent={60} />

            <section className="obf-wrap">
                <div className="obf-card trl-card">
                    {/* centered icon + title + sub (same as startup) */}
                    <div className="trl-hero">
                        <img
                            src={trlBadge}
                            alt="TRL Status"
                            style={{ width: 70, height: 70, objectFit: "contain" }}
                        />
                        <h1 className="trl-title">TRL STATUS</h1>
                    </div>

                    <p className="trl-sub">Which TRL stages are you interested in backing?</p>

                    {/* same split-row layout/classes as startup */}
                    <div className="trl-list">
                        {list.map((item) => {
                            const isSel = trl.includes(item.id);
                            return (
                                <button
                                    key={item.id}
                                    type="button"
                                    className={`trl-row ${isSel ? "is-selected" : ""}`}
                                    onClick={() => toggle(item.id)}
                                >
                                    <span className="trl-leftbox">
                                        <span className="trl-radio" aria-hidden="true" />
                                        <span className="trl-lefttext">{item.label}</span>
                                    </span>

                                    <span className="trl-rightbox">
                                        <span className="trl-righttext">{item.desc}</span>
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* outside actions */}
            <div className="obf-actions-outside">
                <button type="button" className="obf-btn obf-btn-ghost" onClick={onPrev}>
                    Previous
                </button>
                <button type="button" className="obf-btn obf-btn-primary" onClick={onNext}>
                    Next
                </button>
            </div>
        </>
    );
}
