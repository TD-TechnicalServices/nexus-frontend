import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
// import "./Form.css";
import { useInvestorFormData } from "../../../context/InvestorFormContext.jsx";
import {
    SECTOR_LABELS,
    MODALITY_LABELS,
    TECH_TAG_LABELS,
    EMPLOYEE_BANDS,
    COLLAB_GOAL_LABELS,
    REVENUE_LABELS,
    TRL_LABELS,
} from "../../../services/onboardingMappings.js";
import { submitInvestorOnboarding } from "../../../services/investorApi.js";
import { buildFocusSelectionLabels } from "../../../services/technologyTransform.js";
import reviewSubmitIcon from "../../../assets/components/form/icons/Review &  Submit.png";
import representativeIcon from "../../../assets/components/form/icons/Representative.png";
import startupDetailsIcon from "../../../assets/components/form/icons/Startup Details.png";
import technologyIcon from "../../../assets/components/form/icons/Technologyy.png";
import whiteArrowIcon from "../../../assets/components/form/icons/White Arrow.png";
import useScrollToTop from "../../../hooks/useScrollToTop.js";

const FOUNDER_LABEL_LOOKUP = {
    "1": "Solo Founder",
    "2": "2 Founders",
    "3": "3 Founders",
    "4": "4+ Founders",
};

/* ---------- Top bar ---------- */
function OnboardTopBar({ title = "Investor Onboarding", stepText = "Step 8 of 8", percent = 100 }) {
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
    const { data, resetForm } = useInvestorFormData();
    useScrollToTop();

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState("");
    const [submitSuccess, setSubmitSuccess] = useState(false);
    const [logoPreview, setLogoPreview] = useState(null);
    const [pcOpen, setPcOpen] = useState(true); // Profile Completion accordion

    const onPrev = () => navigate("/investor-verification-badge");

    const onSubmit = async () => {
        if (isSubmitting) return;
        setSubmitError("");
        setSubmitSuccess(false);
        setIsSubmitting(true);
        try {
            await submitInvestorOnboarding(data);
            setSubmitSuccess(true);
            resetForm();
            navigate("/investorpending", { replace: true });
        } catch (error) {
            console.error("Investor submission failed", error);
            setSubmitError(error.message || "Unable to submit profile. Please try again.");
            alert("Something went wrong submitting the profile. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const { basicInformation, technology, investment, team, collaborationGoals } = data;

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

    const sectorTitles = (technology.sectors || []).map((id) => SECTOR_LABELS[id] ?? id);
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
    const founderLabels = (
        Array.isArray(team.preferredFounders)
            ? team.preferredFounders
            : [team.preferredFounders]
    )
        .map((value) => {
            if (value === undefined || value === null) return "";
            const key = String(value);
            return FOUNDER_LABEL_LOOKUP[key] ?? key;
        })
        .filter(Boolean);
    const employeeLabels = (Array.isArray(team.preferredEmployees) ? team.preferredEmployees : [team.preferredEmployees])
        .map((entry) => {
            if (entry === undefined || entry === null || entry === "") return "";
            if (typeof entry === "number") return EMPLOYEE_BANDS[entry] ?? "";
            const numeric = Number(entry);
            if (Number.isFinite(numeric) && EMPLOYEE_BANDS[numeric]) {
                return EMPLOYEE_BANDS[numeric];
            }
            return String(entry);
        })
        .filter((value) => value && value.trim() !== "");
    const employeeLabel = employeeLabels.join(", ");
    const collaborationTitles = (collaborationGoals || []).map((key) => COLLAB_GOAL_LABELS[key] ?? key);
    const revenueLabel = investment.revenueStatuses[0] ? REVENUE_LABELS[investment.revenueStatuses[0]] ?? investment.revenueStatuses[0] : "";
    const seekingLabel = investment.fundingAmount || "";
    const raisedLabel = investment.startupsFunded;
    const investmentStyleLabel = investment.styles.join(", ");

    const summaryChips = [
        ...sectorTitles,
        ...(focusChipLabels.length ? focusChipLabels : []),
        ...(investment.currentlyInvesting ? ["Currently Investing"] : []),
    ].filter(Boolean);

    const summaryLocation = [basicInformation.city, basicInformation.country].filter(Boolean).join(", ");

    const S = {
        summary: {
            name: basicInformation.investorName || "—",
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
            name: basicInformation.investorName || "—",
            url: basicInformation.website || "—",
            founded: basicInformation.yearFounded || "—",
            region: basicInformation.region || "—",
            country: basicInformation.country || "—",
            city: basicInformation.city || "—",
            founders: founderLabels.join(", ") || "—",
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
            stage: investment.stages.join(", ") || "—",
            style: investmentStyleLabel || "—",
            revenue: revenueLabel || "—",
            raising: investment.currentlyInvesting ? "Yes" : "No",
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
                                        <svg xmlns="http://www.w3.org/2000/svg" width="23" height="23" viewBox="0 0 23 23" fill="none">
                                            <path d="M19.0758 8.625C19.4419 8.625 19.7938 8.67928 20.1246 8.77983V8.625C20.1246 7.03718 18.8374 5.75 17.2496 5.75H13.5325C13.3419 5.75 13.159 5.67427 13.0243 5.53948L10.9913 3.50655C10.5869 3.10218 10.0385 2.875 9.46662 2.875H5.74956C4.16174 2.875 2.87456 4.16218 2.87456 5.75V8.77979C3.20526 8.67927 3.55711 8.625 3.92318 8.625H19.0758Z" fill="#6B2BD8" />
                                            <path d="M3.92326 10.0625C2.61107 10.0625 1.60311 11.2247 1.78868 12.5237L2.61011 18.2737C2.76186 19.336 3.67163 20.125 4.74469 20.125H18.2545C19.3275 20.125 20.2373 19.336 20.3891 18.2737L21.2105 12.5237C21.396 11.2247 20.3881 10.0625 19.0759 10.0625H3.92326Z" fill="#6B2BD8" />
                                        </svg>
                                    </span>
                                    {S.summary.employees}
                                    <span className="rs-dot"></span>
                                    <span className="rs-mini" aria-hidden>
                                        <svg xmlns="http://www.w3.org/2000/svg" width="23" height="23" viewBox="0 0 23 23" fill="none">
                                            <path d="M10.0276 8.38184C10.2454 8.20886 10.504 8.08307 10.7812 8.00447V10.683C10.4987 10.6027 10.2408 10.475 10.0276 10.3057C9.65029 10.0059 9.50429 9.65324 9.50429 9.34375C9.50429 9.03425 9.65029 8.68158 10.0276 8.38184Z" fill="#6B2BD8" />
                                            <path d="M12.2188 15.009V12.3034C12.5515 12.3843 12.8549 12.5214 13.1017 12.7065C13.5104 13.013 13.6562 13.3638 13.6562 13.6562C13.6562 13.9486 13.5104 14.2994 13.1017 14.6059C12.8549 14.7911 12.5515 14.9281 12.2188 15.009Z" fill="#6B2BD8" />
                                            <path fill-rule="evenodd" clip-rule="evenodd" d="M11.5 2.15625C6.33959 2.15625 2.15625 6.33959 2.15625 11.5C2.15625 16.6604 6.33959 20.8438 11.5 20.8438C16.6604 20.8438 20.8438 16.6604 20.8438 11.5C20.8438 6.33959 16.6604 2.15625 11.5 2.15625ZM12.2188 5.75C12.2188 5.35305 11.897 5.03125 11.5 5.03125C11.103 5.03125 10.7812 5.35305 10.7812 5.75V6.53164C10.1805 6.63808 9.6076 6.87962 9.13348 7.25627C8.45079 7.79859 8.06679 8.54958 8.06679 9.34375C8.06679 10.1379 8.45079 10.8889 9.13347 11.4312C9.615 11.8138 10.1896 12.0511 10.7812 12.1558V15.009C10.4486 14.9281 10.1453 14.791 9.89851 14.6059L9.05626 13.9742C8.7387 13.736 8.28819 13.8004 8.05001 14.1179C7.81183 14.4355 7.87618 14.886 8.19374 15.1242L9.03599 15.7559C9.54698 16.1392 10.1564 16.3737 10.7812 16.4741V17.25C10.7812 17.647 11.103 17.9688 11.5 17.9688C11.897 17.9688 12.2188 17.647 12.2188 17.25V16.4741C12.8437 16.3737 13.4532 16.1392 13.9642 15.7559C14.6782 15.2204 15.0938 14.4675 15.0938 13.6562C15.0938 12.845 14.6782 12.0921 13.9642 11.5565C13.4532 11.1732 12.8437 10.9387 12.2188 10.8384V8.00454C12.4959 8.08316 12.7544 8.20892 12.9721 8.38184L13.3697 8.69769C13.6805 8.9446 14.1327 8.8928 14.3796 8.58198C14.6265 8.27116 14.5747 7.81904 14.2639 7.57212L13.8663 7.25627C13.3922 6.87968 12.8194 6.63815 12.2188 6.53169V5.75Z" fill="#6B2BD8" />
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
                                    <h3>Investor Details</h3>
                                </div>
                                <ul className="rs-kv">
                                    <li><b>Investor Name:</b> {S.company.name}</li>

                                    {/* {extra line} */}
                                    <li><b>Investor Type:</b> {basicInformation.investorType}</li>

                                    <li><b>Website URL:</b> {S.company.url}</li>
                                    <li><b>Year Founded:</b> {S.company.founded}</li>
                                    <li><b>Region:</b> {S.company.region}</li>
                                    <li><b>Country:</b> {S.company.country}</li>
                                    <li><b>City:</b> {S.company.city}</li>
                                    {/* <li><b>Number of Founders:</b> {S.company.founders}</li> */}
                                    {/* <li><b>Employees:</b> {S.company.employees}</li> */}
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
                                    <li><b>Currently Funding:</b> {S.invest.raising}</li>
                                    <li><b>Funding Amount:</b> {S.invest.seeking}</li>
                                    <li><b>Startups Portfolio:</b> {S.invest.raised}</li>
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
                        <button style={{ background: "#000000", height: "45px" }} className="obf-btn obf-btn-ghost" onClick={onPrev}>Previous</button>
                        <button style={{ background: "#6B26D9", height: "45px" }}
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

