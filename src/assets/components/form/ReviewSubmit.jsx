import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Form.css";
import { useFormData } from "../../../context/FormDataContext.jsx";
import {
    SECTOR_LABELS,
    MODALITY_LABELS,
    TECH_TAG_LABELS,
    EMPLOYEE_BANDS,
    COLLAB_GOAL_LABELS,
    REVENUE_LABELS,
    TRL_LABELS,
} from "../../../services/onboardingMappings.js";
import { submitStartupOnboarding } from "../../../services/startupApi.js";
import { buildFocusSelectionLabels } from "../../../services/technologyTransform.js";
import reviewSubmitIcon from "../../../assets/components/form/icons/Review & Submit.png";
import representativeIcon from "../../../assets/components/form/icons/Representative.png";
import startupDetailsIcon from "../../../assets/components/form/icons/Startup Details.png";
import technologyIcon from "../../../assets/components/form/icons/Technologyy.png";
import whiteArrowIcon from "../../../assets/components/form/icons/White Arrow.png";
import useScrollToTop from "../../../hooks/useScrollToTop.js";

/* ---------- Top bar ---------- */
function OnboardTopBar({ title = "Startup Onboarding", stepText = "Step 8 of 8", percent = 100 }) {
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

/* ---------- Single KV row (read-only) ---------- */
function Row({ label, val }) {
    return (
        <div className="rs-row2">
            <div className="rs-row2-label">{label}</div>
            <input readOnly className="rs-row2-input" value={val} />
        </div>
    );
}

/* ---------- Component ---------- */
export default function ReviewSubmit() {
    const navigate = useNavigate();
    const { data, resetForm } = useFormData();
    useScrollToTop();

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState("");
    const [submitSuccess, setSubmitSuccess] = useState(false);
    const [logoPreview, setLogoPreview] = useState(null);
    const [pcOpen, setPcOpen] = useState(true); // Profile Completion accordion

    const onPrev = () => navigate("/verification-badge");

    const onSubmit = async () => {
        if (isSubmitting) return;
        setSubmitError("");
        setSubmitSuccess(false);
        setIsSubmitting(true);
        try {
            await submitStartupOnboarding(data);
            setSubmitSuccess(true);
            resetForm();
            navigate("/pending", { replace: true });
        } catch (error) {
            console.error("Startup submission failed", error);
            setSubmitError(error.message || "Unable to submit profile. Please try again.");
            alert("Something went wrong submitting the profile. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const { basicInformation, technology, funding, team, collaborationGoals } = data;

    useEffect(() => {
        const file = basicInformation.logoFile;
        const existingUrl = typeof basicInformation.logoUrl === "string" ? basicInformation.logoUrl.trim() : "";

        const isFileLike =
            file &&
            typeof file === "object" &&
            (typeof File === "undefined" ? "size" in file : file instanceof File);

        if (isFileLike) {
            const objectUrl = URL.createObjectURL(file);
            setLogoPreview(objectUrl);
            return () => {
                URL.revokeObjectURL(objectUrl);
            };
        }

        if (existingUrl) {
            setLogoPreview(existingUrl);
        } else {
            setLogoPreview(null);
        }

        return undefined;
    }, [basicInformation.logoFile, basicInformation.logoUrl]);

    const sectorTitles = (technology.sectors || []).map((id) => SECTOR_LABELS[id.toLowerCase()] ?? id);
    const focusSelections = buildFocusSelectionLabels(technology);
    const focusChipLabels = [];
    const focusChipSeen = new Set();
    focusSelections.forEach((entry) => {
        if (!entry) return;
        const parts = entry.split("›").map((part) => part.trim()).filter(Boolean);
        if (!parts.length || parts.length > 3) return;
        const label = parts[parts.length - 1];
        if (!label || focusChipSeen.has(label)) return;
        focusChipSeen.add(label);
        focusChipLabels.push(label);
    });
    const modalityTitles = (technology.modalities || []).map((id) => MODALITY_LABELS[id] ?? id);
    const tagTitles = (technology.tags || []).map((id) => TECH_TAG_LABELS[id] ?? id);
    const trlTitles = (technology.trl || []).map((id) => TRL_LABELS[id] ?? id);
    const employeeLabel = team.employeesBand !== null ? EMPLOYEE_BANDS[team.employeesBand] ?? "" : "";
    const collaborationTitles = (collaborationGoals || []).map((key) => COLLAB_GOAL_LABELS[key] ?? key);
    const revenueLabel = funding.revenueStatus ? REVENUE_LABELS[funding.revenueStatus] ?? funding.revenueStatus : "";
    const seekingLabel = funding.seekingRanges[0] || "";
    const raisedLabel = funding.raisedRange;
    const investmentStyleLabel = funding.investmentStyles.join(", ");

    const founderEntries = Array.isArray(team.founders) ? team.founders : [];
    const formattedFounders = founderEntries
        .map((founder) => {
            const name = founder?.name?.trim();
            const role = founder?.role?.trim();
            if (name && role) return `${name} — ${role}`;
            return name || role || "";
        })
        .filter(Boolean);
    const foundersCountLabel = formattedFounders.length ? String(formattedFounders.length) : "—";

    const summaryChips = [
        ...sectorTitles,
        ...(focusChipLabels.length ? focusChipLabels : []),
        ...(funding.raising ? ["Currently Raising"] : []),
    ].filter(Boolean);

    const summaryLocation = [basicInformation.city, basicInformation.country].filter(Boolean).join(", ");

    const S = {
        summary: {
            name: basicInformation.startupName || "—",
            location: summaryLocation || basicInformation.region || "—",
            employees: employeeLabel || "—",
            range: seekingLabel || raisedLabel || "—",
            about: basicInformation.intro || basicInformation.profileOverview || "—",
            chips: summaryChips,
        },
        basic: {
            first: basicInformation.firstName || "—",
            last: basicInformation.lastName || "—",
            email: basicInformation.email || "—",
        },
        company: {
            name: basicInformation.startupName || "—",
            url: basicInformation.website || "—",
            founded: basicInformation.yearFounded || "—",
            region: basicInformation.region || "—",
            country: basicInformation.country || "—",
            city: basicInformation.city || "—",
            foundersCount: foundersCountLabel,
            foundersList: formattedFounders,
            employees: employeeLabel || "—",
        },
        tech: {
            sector: sectorTitles.join(", ") || "—",
            focus: focusSelections.length ? focusSelections.join("\n") : "—",
            modality: modalityTitles.join(", ") || "—",
            tags: tagTitles.join(", ") || "—",
            trl: trlTitles.join(", ") || "—",
        },
        invest: {
            stage: funding.currentStages[0] || "—",
            style: investmentStyleLabel || "—",
            revenue: revenueLabel || "—",
            raising: funding.raising ? "Yes" : "No",
            seeking: seekingLabel || "—",
            raised: raisedLabel || "—",
            goals: collaborationTitles.join(", ") || "—",
        },
    };

    return (
        <>
            <OnboardTopBar stepText="Step 8 of 8" percent={100} />

            <section className="obf-wrap">
                <div style={{ background: "#0C0E13" }} className="obf-card rs-card">
                    {/* HERO */}
                    <div className="rs-hero">
                        <div className="rs-hero" aria-hidden>
                            {/* inline SVG icon */}
                            <img className="bi2-head" src={reviewSubmitIcon}
                                style={{ width: "72px", height: "72px" }} />
                        </div>
                        <h1 className="rs-title">Review & Submit</h1>
                        <p className="rs-sub">Review your profile information before completing your onboarding.</p>
                    </div>


                    {/* SUMMARY HEADER */}
                    <div className="rs-summary">
                        <div className="rs-s-head">
                            <div className="rs-avatar" aria-hidden>
                                {logoPreview ? (
                                    <img 
                                        src={logoPreview} 
                                        alt={`${S.summary.name} logo`} 
                                        style={{
                                            width: '100%',
                                            height: '100%',
                                            objectFit: 'contain',
                                            borderRadius: '50%',
                                            border: '2px solid #8A5CFF'
                                        }}
                                    />
                                ) : (
                                    <svg viewBox="0 0 24 24" aria-hidden>
                                        <defs>
                                            <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
                                                <stop offset="0" stopColor="#8A5CFF" />
                                                <stop offset="1" stopColor="#5E43F3" />
                                            </linearGradient>
                                        </defs>
                                        <circle cx="12" cy="12" r="10" fill="url(#g)" />
                                    </svg>
                                )}
                            </div>

                            <div className="rs-s-meta">
                                <div className="rs-s-title">{S.summary.name}</div>

                                <div className="rs-s-row">
                                    <span className="rs-mini" aria-hidden>
                                        <svg xmlns="http://www.w3.org/2000/svg" width="32" height="29" viewBox="0 0 32 29" fill="none">
                                            <path fill-rule="evenodd" clip-rule="evenodd" d="M16 2.71875C8.8203 2.71875 3 7.9934 3 14.5C3 21.0066 8.8203 26.2812 16 26.2812C23.1797 26.2812 29 21.0066 29 14.5C29 7.9934 23.1797 2.71875 16 2.71875ZM11.3958 5.44384C7.62022 7.02295 5 10.4842 5 14.5C5 20.0056 9.92487 24.4688 16 24.4688C21.7521 24.4688 26.473 20.4676 26.9588 15.3689L26.3443 14.812C26.1163 14.6053 25.9265 14.3668 25.7823 14.1054L24.3422 11.4952C24.1739 11.1901 23.7252 11.1241 23.459 11.3653C23.1757 11.622 22.7612 11.7194 22.376 11.6197L20.6788 11.1802C20.0342 11.0133 19.3653 11.3635 19.2027 11.9528C19.0812 12.3934 19.2784 12.8557 19.6953 13.1076L20.4776 13.5802C21.2652 14.0561 21.3756 15.0659 20.7062 15.6725L20.4394 15.9143C20.1581 16.1693 20 16.515 20 16.8756V17.372C20 17.8647 19.8523 18.3482 19.5725 18.7707L17.8197 21.4182C17.3112 22.1863 16.3953 22.6562 15.4069 22.6562C14.6299 22.6562 14 22.0854 14 21.3813V19.9657C14 18.854 13.2532 17.8543 12.1142 17.4414L11.242 17.1252C9.93303 16.6507 9.16524 15.4142 9.39701 14.154L9.40639 14.1029C9.46827 13.7665 9.59945 13.4436 9.7931 13.1511L9.91231 12.971C10.5646 11.9858 11.8299 11.4785 13.0731 11.7039L14.6436 11.9885C15.4098 12.1274 16.1654 11.7099 16.3801 11.029L16.658 10.1473C16.8563 9.51829 16.5322 8.85051 15.8866 8.55796L15 8.15625L14.8787 8.2662C14.3161 8.77606 13.553 9.0625 12.7574 9.0625H12.5162C12.1857 9.0625 11.868 9.18218 11.6343 9.39395C11.2563 9.73648 10.6776 9.82263 10.1995 9.606C9.55247 9.31282 9.31781 8.58253 9.68998 8.02039L11.3958 5.44384Z" fill="#6B2BD8" />
                                        </svg>
                                    </span>
                                    {S.summary.location}
                                    <span className="rs-dot"></span>
                                    <span className="rs-mini" aria-hidden>
                                        <svg xmlns="http://www.w3.org/2000/svg" width="31" height="28" viewBox="0 0 31 28" fill="none">
                                            <path fill-rule="evenodd" clip-rule="evenodd" d="M10.6563 7.875C10.6563 5.45875 12.8249 3.5 15.5 3.5C18.1751 3.5 20.3438 5.45875 20.3438 7.875C20.3438 10.2912 18.1751 12.25 15.5 12.25C12.8249 12.25 10.6563 10.2912 10.6563 7.875Z" fill="#6B2BD8" />
                                            <path fill-rule="evenodd" clip-rule="evenodd" d="M20.3438 11.375C20.3438 9.442 22.0786 7.875 24.2188 7.875C26.3589 7.875 28.0938 9.442 28.0938 11.375C28.0938 13.308 26.3589 14.875 24.2188 14.875C22.0786 14.875 20.3438 13.308 20.3438 11.375Z" fill="#6B2BD8" />
                                            <path fill-rule="evenodd" clip-rule="evenodd" d="M2.90625 11.375C2.90625 9.442 4.64115 7.875 6.78125 7.875C8.92135 7.875 10.6563 9.442 10.6563 11.375C10.6563 13.308 8.92135 14.875 6.78125 14.875C4.64115 14.875 2.90625 13.308 2.90625 11.375Z" fill="#6B2BD8" />
                                            <path fill-rule="evenodd" clip-rule="evenodd" d="M8.15024 17.6371C9.69762 15.4518 12.4108 14 15.5 14C18.5896 14 21.3031 15.4522 22.8503 17.6379C23.92 19.149 24.3828 20.9711 24.1658 22.7476C24.1318 23.0252 23.9532 23.2715 23.685 23.4105C21.273 24.6606 18.4774 25.375 15.5 25.375C12.5226 25.375 9.72701 24.6606 7.31503 23.4105C7.04681 23.2715 6.86818 23.0252 6.83425 22.7476C6.61712 20.9707 7.08015 19.1483 8.15024 17.6371Z" fill="#6B2BD8" />
                                            <path d="M6.56462 16.6293C6.54906 16.6509 6.5336 16.6725 6.51824 16.6942C5.27118 18.4554 4.70048 20.5528 4.87567 22.6205C4.09028 22.5128 3.32823 22.3394 2.5968 22.1068L2.44832 22.0595C2.17744 21.9734 1.98817 21.7512 1.96539 21.4926L1.9529 21.3509C1.94269 21.235 1.9375 21.1179 1.9375 21C1.9375 18.6493 3.99002 16.7316 6.56462 16.6293Z" fill="#6B2BD8" />
                                            <path d="M26.1248 22.6204C26.2999 20.5532 25.7295 18.4562 24.4829 16.6952C24.4673 16.6732 24.4516 16.6512 24.4359 16.6293C27.0102 16.7319 29.0625 18.6495 29.0625 21C29.0625 21.1179 29.0573 21.235 29.0471 21.3509L29.0346 21.4926C29.0118 21.7512 28.8226 21.9734 28.5517 22.0595L28.4032 22.1068C27.6719 22.3394 26.91 22.5127 26.1248 22.6204Z" fill="#6B2BD8" />
                                        </svg>
                                    </span>
                                    {S.summary.employees}
                                    <span className="rs-dot"></span>
                                    <span className="rs-mini" aria-hidden>
                                        <svg xmlns="http://www.w3.org/2000/svg" width="30" height="27" viewBox="0 0 30 27" fill="none">
                                            <path fill-rule="evenodd" clip-rule="evenodd" d="M19.0233 7.05137C19.2089 6.61633 19.7511 6.39904 20.2345 6.56603L27.6611 9.13175C27.8932 9.21195 28.0805 9.37185 28.1816 9.57628C28.2827 9.78071 28.2895 10.0129 28.2004 10.2218L25.3496 16.9058C25.164 17.3408 24.6217 17.5581 24.1384 17.3911C23.655 17.2241 23.4135 16.7361 23.5991 16.301L25.6388 11.5188L24.2807 12.063C21.2141 13.2918 18.8785 15.3852 17.4678 17.8832C17.3318 18.1241 17.0757 18.2918 16.7792 18.3342C16.4826 18.3766 16.1815 18.2886 15.9691 18.0976L11.249 13.8495L3.47444 20.8466C3.10832 21.1761 2.51473 21.1761 2.14861 20.8466C1.78249 20.5171 1.78249 19.9828 2.14861 19.6533L10.5861 12.0596C10.7619 11.9014 11.0004 11.8125 11.249 11.8125C11.4977 11.8125 11.7361 11.9014 11.9119 12.0596L16.4194 16.1163C18.0452 13.7301 20.4628 11.7456 23.518 10.5214L24.8762 9.97718L19.5626 8.14145C19.0792 7.97446 18.8378 7.48641 19.0233 7.05137Z" fill="#6B2BD8" />
                                        </svg>
                                    </span>
                                    {S.summary.range}
                                </div>

                                <p className="rs-s-desc">{S.summary.about}</p>

                                <div className="rs-chips">
                                    {S.summary.chips.map((c, i) => (
                                        <span key={i} className="rs-chip">{c}</span>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>




                    {/* FOUR MINI CARDS (2 columns) */}
                    {pcOpen && (
                        <div className="rs-grid-2">
                            {/* Representative Details */}
                            <div className="rs-mini-card">
                                <div className="rs-mini-head">
                                    <span className="rs-mini-icon" aria-hidden>
                                        <img className="bi2-head-icon" src={representativeIcon}
                                            style={{ width: "25px", height: "25px" }} />
                                    </span>
                                    <h3>Representative Details</h3>
                                </div>
                                <ul className="rs-kv">
                                    <li><b>Representative First Name:</b> {S.basic.first}</li>
                                    <li><b>Representative Last Name:</b> {S.basic.last}</li>
                                    <li><b>Representative Email:</b> {S.basic.email}</li>
                                </ul>
                            </div>

                            {/* Startup Details */}
                            <div className="rs-mini-card">
                                <div className="rs-mini-head">
                                    <span className="rs-mini-icon" aria-hidden>
                                        <img className="bi2-head-icon" src={startupDetailsIcon}
                                            style={{ width: "25px", height: "25px" }} />
                                    </span>
                                    <h3>Startup Details</h3>
                                </div>
                                <ul className="rs-kv">
                                    <li><b>Startup Name:</b> {S.company.name}</li>
                                    <li><b>Website URL:</b> {S.company.url}</li>
                                    <li><b>Year Founded:</b> {S.company.founded}</li>
                                    <li><b>Region:</b> {S.company.region}</li>
                                    <li><b>Country:</b> {S.company.country}</li>
                                    <li><b>City:</b> {S.company.city}</li>
                                    <li><b>Number of Founders:</b> {S.company.foundersCount}</li>
                                    {S.company.foundersList.length > 0 && (
                                        <li><b>Founders:</b>{S.company.foundersList.join("\n")}</li>
                                    )}
                                    <li><b>Employees:</b> {S.company.employees}</li>
                                </ul>
                            </div>

                            {/* Technology */}
                            <div className="rs-mini-card">
                                <div className="rs-mini-head">
                                    <span className="rs-mini-icon" aria-hidden>
                                        <img className="bi2-head-icon" src={technologyIcon}
                                            style={{ width: "25px", height: "25px" }} />
                                    </span>
                                    <h3>Technology</h3>
                                </div>
                                <ul className="rs-kv">
                                    <li><b>Sector:</b> {S.tech.sector}</li>
                                    <li><b>Focus:</b> {S.tech.focus}</li>
                                    {/* <li><b>Modality:</b> {S.tech.modality}</li>
                                    <li><b>Tags:</b> {S.tech.tags}</li>
                                    <li><b>TRL:</b> {S.tech.trl}</li> */}
                                </ul>
                            </div>

                            {/* Investment Alignment */}
                            <div className="rs-mini-card">
                                <div className="rs-mini-head">
                                    <span className="rs-mini-icon" aria-hidden>
                                        <img className="bi2-head-icon" src={whiteArrowIcon}
                                            style={{ width: "25px", height: "25px" }} />
                                    </span>
                                    <h3>Investment Alignment</h3>
                                </div>
                                <ul className="rs-kv">
                                    <li><b>Current Stage:</b> {S.invest.stage}</li>
                                    <li><b>Investment Style:</b> {S.invest.style}</li>
                                    <li><b>Revenue Status:</b> {S.invest.revenue}</li>
                                    <li><b>Currently Raising:</b> {S.invest.raising}</li>
                                    <li><b>Currently Seeking:</b> {S.invest.seeking}</li>
                                    <li><b>Raised Till Date:</b> {S.invest.raised}</li>
                                    <li><b>Collaboration Goals:</b> {S.invest.goals}</li>
                                </ul>
                            </div>
                        </div>
                    )}

                    {/* WHAT HAPPENS NEXT (2 tinted notes) */}
                    {/* <div className="rs-notes-2">
                        <div className="rs-note">
                            <h4>What happens next?</h4>
                            <ul>
                                <li>Immediate account and category profile</li>
                                <li>Auto-curated tags improve matching</li>
                                <li>Faster discovery for investors & partners</li>
                                <li>Community discussion</li>
                            </ul>
                        </div>
                        <div className="rs-note">
                            <h4>Within 48 Hours</h4>
                            <ul>
                                <li>Manual check for Trusted Badge</li>
                                <li>Recommendations unlocked</li>
                                <li>Priority placement in matchmaking</li>
                                <li>Intro requests reviewed</li>
                            </ul>
                        </div>
                    </div> */}

                    {/* ACTIONS — now INSIDE the card */}
                    <div className="obf-actions">
                        <button style={{ background: "#000000",height:"45px" }} className="obf-btn obf-btn-ghost" onClick={onPrev}>Previous</button>
                        <button style={{ background: "#6B26D9",height:"45px" }}
                            className="obf-btn obf-btn-primary"
                            onClick={onSubmit}
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? "Submitting..." : "Submit Card"}
                        </button>
                    </div>

                    {/* Inline feedback */}
                    {submitError && <div className="vb-file-error" role="alert">{submitError}</div>}
                    {submitSuccess && !submitError && <div className="vb-file-meta">Submission sent successfully.</div>}
                </div>
            </section>
        </>
    );
}
