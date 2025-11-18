import React from "react";
import { useNavigate } from "react-router-dom";
// import "./Form.css";
import { useInvestorFormData } from "../../../context/InvestorFormContext.jsx";
import { EMPLOYEE_BANDS } from "../../../services/onboardingMappings.js";
import teamExpertiseIcon from "../../../assets/components/form/icons/Team & Expertise.png";
import useScrollToTop from "../../../hooks/useScrollToTop.js";

/* Top bar (unchanged) */
function OnboardTopBar({ title = "Investor Onboarding", stepText = "Step 5 of 8", percent = 62.5 }) {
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

const FOUNDER_OPTIONS = [
    { value: 1, label: "Solo Founder" },
    { value: 2, label: "2 Founders" },
    { value: 3, label: "3 Founders" },
    { value: 4, label: "4+ Founders" },
];

export default function TeamExpertise() {
    const navigate = useNavigate();
    const { data, setTeam } = useInvestorFormData();
    useScrollToTop();
    const { preferredFounders = [], preferredEmployees = [] } = data.team || {};

    const selectedFounders = Array.isArray(preferredFounders)
        ? preferredFounders.map((value) => String(value))
        : preferredFounders !== undefined && preferredFounders !== null && preferredFounders !== ""
            ? [String(preferredFounders)]
            : [];
    const selectedEmployees = Array.isArray(preferredEmployees)
        ? preferredEmployees
            .map((entry) => (typeof entry === "number" ? entry : Number(entry)))
            .filter((entry) => Number.isFinite(entry))
        : typeof preferredEmployees === "number"
            ? [preferredEmployees]
            : typeof preferredEmployees === "string" && preferredEmployees.trim()
                ? [Number(preferredEmployees)].filter((entry) => Number.isFinite(entry))
                : [];

    const onPrev = () => navigate("/investor-stage-funding");
    const onNext = () => navigate("/investor-collaboration-goals");

    const toggleFoundersPreference = (value) => {
        const valueKey = String(value);
        const current = selectedFounders;
        const next = current.includes(valueKey)
            ? current.filter((entry) => entry !== valueKey)
            : [...current, valueKey];
        setTeam({ preferredFounders: next });
    };

    const toggleEmployeeBand = (index) => {
        const alreadySelected = selectedEmployees.includes(index);
        const next = alreadySelected
            ? selectedEmployees.filter((entry) => entry !== index)
            : [...selectedEmployees, index];
        setTeam({ preferredEmployees: next });
    };

    return (
        <>
            <OnboardTopBar stepText="Step 5 of 8" percent={62.5} />

            <section className="obf-wrap">
                <div style={{ background: "#0C0E13" }} className="obf-card team-card">
                    {/* header */}
                    <div className="team-head">
                        <span className="team">
                            <img
                                style={{ width: "72px", height: "72px" }}
                                src={teamExpertiseIcon}
                                alt=""
                            />
                        </span>
                        <h1 className="cg-title">Team Preferences</h1>
                        <p className="team-sub">
                            Tell us about the founding teams and company sizes you prefer to back.
                        </p>
                    </div>

                    {/* Preferred founders */}
                    <div style={{ marginLeft: "150px", marginRight: "150px" }}>
                        <h2 className="team-sec-title">Preferred Founding Team Size</h2>
                        <p className="team-subtext">
                            Select the founding profiles that align with your investment thesis.
                        </p>
                        <div style={{marginLeft:"10px", }} className="team-emp-grid">
                            {FOUNDER_OPTIONS.map(({ value, label }) => (
                                <button
                                    style={{ background: "#000000",fontSize:"13.5px",minHeight:"42px" }}
                                    key={value}
                                    type="button"
                                    onClick={() => toggleFoundersPreference(value)}
                                    className={`team-emp ${selectedFounders.includes(String(value)) ? "is-selected" : ""}`}
                                >
                                    {label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Preferred employee bands */}
                    <div style={{ marginLeft: "150px", marginRight: "150px", marginTop: "32px" }}>
                        <h2 className="team-sec-title">Preferred Company Size</h2>
                        <p className="team-subtext">
                            Choose the employee ranges you are most interested in supporting.
                        </p>
                        <div style={{marginLeft:"10px"}} className="team-emp-grid">
                            {EMPLOYEE_BANDS.map((label, index) => (
                                <button
                                    style={{ background: "#000000",fontSize:"13.5px",minHeight:"42px" }}
                                    key={label}
                                    type="button"
                                    onClick={() => toggleEmployeeBand(index)}
                                    className={`team-emp ${selectedEmployees.includes(index) ? "is-selected" : ""}`}
                                >
                                    {label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* actions INSIDE the card */}
                    <div className="team-actions">
                        <button
                            style={{ background: "#000000",height:"45px" }}
                            type="button"
                            className="obf-btn obf-btn-ghost"
                            onClick={onPrev}
                        >
                            Previous
                        </button>
                        <button
                            style={{ background: "#6B26D9",height:"45px" }}
                            type="button"
                            className="obf-btn obf-btn-primary"
                            onClick={onNext}
                        >
                            Next
                        </button>
                    </div>
                </div>
            </section>
        </>
    );
}

