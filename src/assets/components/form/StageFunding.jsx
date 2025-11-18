import React, { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import "./Form.css";
import { useFormData } from "../../../context/FormDataContext.jsx";
import purpleArrowIcon from "../../../assets/components/form/icons/Purple Arrow.png";
import lightArrowIcon from "../../../assets/components/form/icons/Light Arrow.png";
import fundingIcon from "../../../assets/components/form/icons/Funding Icon.png";
import yellowPinIcon from "../../../assets/components/form/icons/Yellow Pin.png";
import useScrollToTop from "../../../hooks/useScrollToTop.js";

const INVESTMENT_STYLE_OPTIONS = [
    "Active Board Involvement",
    "Hands-off Capital",
    "Co - Investor",
    "Lead Investor",
];

/* ------- Reusable Top Bar ------- */
function OnboardTopBar({ title = "Startup Onboarding", stepText = "Step 4 of 8", percent = 70 }) {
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
    const { data, setFunding } = useFormData();
    useScrollToTop();
    const {
        currentStages = [],
        stage: legacyStage,
        investmentStyles,
        revenueStatus,
        raising,
        seekingRanges,
        raisedRange,
        investorHistory = [],
    } = data.funding;
    const selectedStyles = useMemo(
        () => (Array.isArray(investmentStyles) ? investmentStyles : []),
        [investmentStyles]
    );
    const selectedStages = useMemo(() => {
        if (Array.isArray(currentStages) && currentStages.length) {
            return [currentStages[0]];
        }
        return legacyStage ? [legacyStage] : [];
    }, [currentStages, legacyStage]);

    const selectStage = (val) => {
        const current = selectedStages[0];
        if (current === val) {
            setFunding({ currentStages: [] });
        } else {
            setFunding({ currentStages: [val] });
        }
    };
    const toggleStyle = (val) => {
        const current = Array.isArray(selectedStyles) ? selectedStyles : [];
        const next = current.includes(val) ? current.filter((entry) => entry !== val) : [...current, val];
        setFunding({ investmentStyles: next });
    };
    const toggleSeeking = (val) => setFunding({ seekingRanges: seekingRanges.includes(val) ? [] : [val] });

    const normalizedInvestors = investorHistory.length
        ? investorHistory
        : [
            {
                name: "",
                type: "",
            },
        ];

    const handleInvestorChange = (index, field) => (event) => {
        const baseList = investorHistory.length ? [...investorHistory] : [...normalizedInvestors];
        const target = { ...(baseList[index] ?? { name: "", type: "" }) };
        target[field] = event.target.value;
        baseList[index] = target;
        setFunding({ investorHistory: baseList });
    };

    const handleAddInvestor = () => {
        const baseList = investorHistory.length ? [...investorHistory] : [...normalizedInvestors];
        baseList.push({ name: "", type: "" });
        setFunding({ investorHistory: baseList });
    };

    const handleRemoveInvestor = (index) => {
        const baseList = investorHistory.length ? [...investorHistory] : [...normalizedInvestors];
        if (baseList.length <= 1) {
            baseList[0] = { name: "", type: "" };
        } else {
            baseList.splice(index, 1);
        }
        setFunding({ investorHistory: baseList });
    };

    const onPrev = () => navigate("/technology-focus");
    const onNext = () => navigate("/go-to-market"); // set your next route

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
                        <h3 className="sf-h">Current Stage</h3>
                        <div className="sf-grid sf-grid-5 compact">
                            {["Pre Seed", "Seed", "Series A", "Series B", "Series C+", "Late Stage", "Growth"].map((label) => (
                                <button
                                    key={label}
                                    type="button"
                                    className={`sf-pill ${selectedStages.includes(label) ? "is-selected" : ""}`}
                                    onClick={() => selectStage(label)}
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
                            {INVESTMENT_STYLE_OPTIONS.map((label) => (
                                <button
                                    key={label}
                                    type="button"
                                    className={`sf-pill ${selectedStyles.includes(label) ? "is-selected" : ""}`}
                                    onClick={() => toggleStyle(label)}
                                >
                                    {label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Revenue Status */}
                    <div className="sf-section">
                        <h3 className="sf-h">Revenue Status</h3>
                        <div className="sf-grid sf-grid-2 compact">
                            <button
                                type="button"
                                className={`sf-pill ${revenueStatus === "pre" ? "is-selected" : ""}`}
                                onClick={() => setFunding({ revenueStatus: "pre" })}
                            >
                                Pre Revenue
                            </button>
                            <button
                                type="button"
                                className={`sf-pill ${revenueStatus === "current" ? "is-selected" : ""}`}
                                onClick={() => setFunding({ revenueStatus: "current" })}
                            >
                                Currently Generating Revenue
                            </button>
                        </div>
                    </div>

                    {/* Currently Raising */}
                    <div className="sf-section sf-row-between">
                        <div>
                            <h3 className="sf-h">Currently Raising</h3>
                            <div className="sf-help">Are you actively seeking new funding?</div>
                        </div>
                        <button
                            type="button"
                            className={`sf-switch ${raising ? "is-on" : ""}`}
                            onClick={() => setFunding({ raising: !raising })}
                            aria-pressed={raising}
                            aria-label="Toggle raising"
                        >
                            <span className="sf-knob" />
                        </button>
                    </div>

                    {/* Currently Seeking */}
                    <div className="sf-section">
                        <div className="sf-row-with-icon">
                            <img style={{ width: "50px", height: "50px" }} src={lightArrowIcon} alt="" className="sf-mini-icon" />
                            <h3 className="sf-h">Currently Seeking</h3>
                        </div>
                        <div className="sf-grid sf-grid-4 compact">
                            {[">$500K", "$500K - $1M", "$1M - $5M", "$10 - $15M", "$15 - $20M", "$20M+"].map((label) => (
                                <button
                                    key={label}
                                    type="button"
                                    className={`sf-pill ${seekingRanges.includes(label) ? "is-selected" : ""}`}
                                    onClick={() => toggleSeeking(label)}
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
                            <h3 className="sf-h">Funding Raised Till Date</h3>
                        </div>
                        <div className="sf-grid sf-grid-4 compact">
                            {[">$500K", "$500K - $1M", "$1M - $5M", "$10 - $15M", "$15 - $20M", "$20M+"].map((label) => (
                                <button
                                    key={label}
                                    type="button"
                                    className={`sf-pill ${raisedRange === label ? "is-selected" : ""}`}
                                    onClick={() => setFunding({ raisedRange: label })}
                                >
                                    {label}
                                </button>
                            ))}
                        </div>
                    </div>



                    {/* Investors History Section */}
                    <div className="investors-header">
                        <h2 className="investors-title">Investors History</h2>
                        <button
                            style={{ marginRight: "85px" }}
                            type="button"
                            className="investors-add"
                            onClick={handleAddInvestor}
                        >
                            + Add Investor
                        </button>
                    </div>

                    {normalizedInvestors.map((investor, index) => (
                        <div key={`investor-${index}`} className="investor-block">
                            <div className="investors-form">
                                <div className="investor-field">
                                    <label className="investor-label">Investor Name</label>
                                    <input
                                        className="investor-input"
                                        placeholder="Investor Name"
                                        value={investor.name}
                                        onChange={handleInvestorChange(index, "name")}
                                    />
                                </div>

                                <div className="investor-field investor-field-type">
                                    <label className="investor-label">Investor Type</label>
                                    <select
                                        className="investor-input"
                                        value={investor.type}
                                        onChange={handleInvestorChange(index, "type")}
                                    >
                                        <option value="">Select investor type</option>
                                        {INVESTMENT_STYLE_OPTIONS.map((option) => (
                                            <option key={option} value={option}>
                                                {option}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {normalizedInvestors.length > 1 && (
                                <div className="investor-remove-wrap">
                                    <button
                                        type="button"
                                        className="investor-remove"
                                        onClick={() => handleRemoveInvestor(index)}
                                    >
                                        Remove
                                    </button>
                                </div>
                            )}
                        </div>
                    ))}

                    <style>
                        {`

.investors-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin: 20px 140px 10px 200px;
  font-family: "Poppins", sans-serif;
}

.investors-title {
  font-size: 18px;
  font-weight: 700;
  color: #ffffff;
  margin: 0;
}

.investors-add {
  background: #17181c;
  border: 1px solid rgba(148, 118, 255, .35);
  border-radius: 10px;
  color: #e9eaf2;
  font-family: "Poppins", sans-serif;
  font-size: 13px;
  font-weight: 800;
  padding: 6px 14px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.investors-add:hover {
  background: #111;
  border-color: #8a5cff;
  color: #cfc3ff;
}

.investor-block + .investor-block {
  margin-top: 12px;
}

.investors-form {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 40px;
  margin: 16px 140px 0 200px;
}

.investor-remove-wrap {
  margin: 8px 140px 0 200px;
}

.investor-field {
  display: flex;
  flex-direction: column;
}

.investor-field-type {
  margin-right: 110px;
}

.investor-label {
  font-family: "Poppins", sans-serif;
  color: #ffffff;
  font-size: 13px;
  font-weight: 600;
  margin-bottom: 6px;
  display: block;
}

.investor-input {
  width: 280px;
  background: #000;
  border: 2px solid #292828;
  border-radius: 4px;
  color: #ffffff;
  font-family: "Poppins", sans-serif;
  font-size: 13.5px;
  padding: 9px 12px;
  outline: none;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.investor-remove {
  background: none;
  border: none;
  color: #ff6b6b;
  font-weight: 600;
  cursor: pointer;
  font-size: 13px;
  padding: 4px 0;
}

.investor-input::placeholder {
  color: #808080;
}

.investor-input:hover,
.investor-input:focus {
  border-color: #8a5cff;
  box-shadow: 0 0 0 2px rgba(138, 92, 255, 0.2);
}

@media (max-width: 1024px) {
  .investors-header {
    margin: 20px 60px 10px 80px;
  }

  .investors-form {
    margin: 16px 60px 0 80px;
    gap: 24px;
  }

  .investor-remove-wrap {
    margin: 8px 60px 0 80px;
  }

  .investor-input {
    width: 240px;
  }
}

@media (max-width: 850px) {
  .investors-header,
  .investors-form {
    flex-direction: column;
    align-items: flex-start;
    margin: 0 40px;
  }

  .investors-add {
    margin-top: 10px;
    align-self: flex-start;
  }

  .investor-remove-wrap {
    margin: 8px 40px 0;
  }

  .investor-input {
    width: 100%;
    max-width: 380px;
  }

  .investor-field-type {
    margin-right: 0;
  }

  .investor-remove {
    padding-left: 0;
  }
}

@media (max-width: 600px) {
  .investors-header {
    margin: 16px 24px;
  }

  .investors-form {
    margin: 12px 24px 0;
    gap: 20px;
  }

  .investor-remove-wrap {
    margin: 8px 24px 0;
  }

  .investor-input {
    width: 100%;
  }

  .investors-add {
    width: 100%;
    text-align: center;
    font-size: 14px;
  }
}
`}
                    </style>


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
