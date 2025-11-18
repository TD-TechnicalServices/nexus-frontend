import React from "react";
import { useNavigate } from "react-router-dom";
import "./Form.css";
import { useFormData } from "../../../context/FormDataContext.jsx";
import { EMPLOYEE_BANDS } from "../../../services/onboardingMappings.js";
import teamExpertiseIcon from "../../../assets/components/form/icons/Team & Expertise.png";
import useScrollToTop from "../../../hooks/useScrollToTop.js";

/* Top bar (unchanged) */
function OnboardTopBar({ title = "Startup Onboarding", stepText = "Step 5 of 8", percent = 62.5 }) {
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

export default function TeamExpertise() {
    const navigate = useNavigate();
    const { data, setTeam } = useFormData();
    useScrollToTop();
    const { founders = [], keyAdvisors, employeesBand } = data.team;

    const normalizedFounders = founders.length > 0 ? founders : [{ name: "", role: "" }];

    const handleFounderChange = (index, field) => (event) => {
        const value = event.target.value;
        const next = normalizedFounders.map((founder, idx) =>
            idx === index ? { ...founder, [field]: value } : founder
        );
        setTeam({ founders: next });
    };

    const handleAddFounder = () => {
        setTeam({ founders: [...normalizedFounders, { name: "", role: "" }] });
    };

    const handleRemoveFounder = (index) => {
        if (normalizedFounders.length === 1) return;
        const next = normalizedFounders.filter((_, idx) => idx !== index);
        setTeam({ founders: next.length > 0 ? next : [{ name: "", role: "" }] });
    };

    const onPrev = () => navigate("/stage-funding");
    const onNext = () => navigate("/collaboration-goals");

    const update = (field) => (e) => setTeam({ [field]: e.target.value });

    return (
        <>
            <OnboardTopBar stepText="Step 5 of 8" percent={62.5} />

            <section className="obf-wrap">
                <div style={{ background: "#0C0E13" }} className="obf-card team-card">
                    {/* header */}
                    <div className="team-head">
                        <span className="team">
                            <img style={{ width: "72px", height: "72px" }}
                                src={teamExpertiseIcon}
                            />
                        </span>
                        <h1 className="cg-title">Team &amp; Expertise</h1>
                        <p className="team-sub">Please describe your team’s core strengths and capabilities.</p>
                    </div>

                    {/* Founders block (title + add button) */}
                    <div style={{ marginLeft: "150px" }} className="team-row-between">
                        <h2 style={{ fontSize: "18px" }} className="team-sec-title">Founders</h2>
                        <button type="button" className="team-add" onClick={handleAddFounder}>+ Add Founder</button>
                    </div>

                    {normalizedFounders.map((founder, index) => (
                        <div key={`founder-${index}`} className="team-founder-block">
                            <div className="obf-grid team-grid-2">
                                <div style={{ marginLeft: "150px" }} className="obf-field">
                                    <label style={{ fontFamily: "Poppins" }} className="obf-label">Founder Name<span className="req">*</span></label>
                                    <input
                                        style={{ width: "370px", background: "#000", border: "2px solid #292828ff" }}
                                        className="obf-input"
                                        placeholder=""
                                        value={founder.name}
                                        onChange={handleFounderChange(index, "name")}
                                    />
                                </div>
                                <div style={{ marginRight: "186px" }} className="obf-field">
                                    <label className="obf-label">Founder Role<span className="req">*</span></label>
                                    <input
                                        style={{ background: "#000", border: "2px solid #292828ff" }}
                                        className="obf-input"
                                        placeholder=""
                                        value={founder.role}
                                        onChange={handleFounderChange(index, "role")}
                                    />
                                </div>
                            </div>
                            {normalizedFounders.length > 1 && (
                                <div className="team-founder-actions" style={{ marginLeft: "150px" }}>
                                    <button
                                        type="button"
                                        className="team-remove"
                                        onClick={() => handleRemoveFounder(index)}
                                    >
                                        Remove
                                    </button>
                                </div>
                            )}
                        </div>
                    ))}

                    {/* advisors textarea */}
                    <div style={{ marginRight: "186px", marginLeft: "150px", marginTop: "25px" }} className="obf-field">
                        <label className="obf-label">Advisory Board (optional)</label>
                        <textarea style={{ background: "#000", border: "2px solid #292828ff" }}
                            rows={5}
                            className="obf-input team-textarea"
                            placeholder="Write your Key Advisors"
                            value={keyAdvisors}
                            onChange={update("keyAdvisors")}
                        />
                    </div>

                    <style>{`

.team-textarea {
  width: 100%;
  min-height: 100px;
  resize: vertical;
  background: #000;
  padding: 12px 14px;
  color: #eaeaea;
  font-family: 'Poppins', sans-serif;
  font-size: 14px;
  line-height: 1.5;
  transition: border-color .2s ease, box-shadow .2s ease;
}


`}</style>

                    {/* employees */}
                    <h2 style={{ marginLeft: "150px", fontSize: "18px" }} className="team-sec-title">Number of Employees</h2>
                    <div className="team-emp-grid">
                        {EMPLOYEE_BANDS.map((label, i) => (
                            <button style={{ background: "#000000", fontSize: "13.5px", minHeight: "42px" }}
                                key={label}
                                type="button"
                                onClick={() => setTeam({ employeesBand: i })}
                                className={`team-emp ${employeesBand === i ? "is-selected" : ""}`}
                            >
                                {label}
                            </button>
                        ))}
                    </div>


                    {/* actions INSIDE the card */}
                    <div className="team-actions">
                        <button style={{ background: "#000000", height: "45px" }} type="button" className="obf-btn obf-btn-ghost" onClick={onPrev}>
                            Previous
                        </button>
                        <button style={{ background: "#6B26D9", height: "45px" }} type="button" className="obf-btn obf-btn-primary" onClick={onNext}>
                            Next
                        </button>
                    </div>
                </div>
            </section>
        </>
    );
}
