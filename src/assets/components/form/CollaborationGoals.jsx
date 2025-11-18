// import React from "react";
// import { useNavigate } from "react-router-dom";
// import "../form/Form.css";
// import { useFormData } from "../../../context/FormDataContext.jsx";



// /* ---------- Reusable Top Bar (same style) ---------- */
// function OnboardTopBar({
//     title = "STARTUP ONBOARDING",
//     stepText = "STEP 9 OF 10",
//     percent = 90,
// }) {
//     const pct = Math.max(0, Math.min(100, percent));
//     return (
//         <div className="ob-top">
//             <div className="ob-top-row">
//                 <div className="ob-title">{title}</div>
//                 <div className="ob-step">{stepText}</div>
//             </div>
//             <div className="ob-progress">
//                 <div className="ob-progress-bar">
//                     <div className="ob-progress-fill" style={{ width: `${pct}%` }} />
//                     <div className="ob-progress-label">{pct}% Complete</div>
//                 </div>
//             </div>
//         </div>
//     );
// }

// /* ---------- Page ---------- */
// export default function CollaborationGoals() {
//     const navigate = useNavigate();
//     const { data, setCollaborationGoals } = useFormData();
//     const picked = data.collaborationGoals;

//     const toggle = (key) => {
//         const next = picked.includes(key)
//             ? picked.filter((item) => item !== key)
//             : [...picked, key];
//         setCollaborationGoals(next);
//     };

//     const goals = [
//         {
//             key: "investors",
//             title: "Seeking Investors",
//             desc: "Connect with investors for your next funding round.",
//             // placeholder icon
//             Icon: () => (
//                 <svg viewBox="0 0 24 24">
//                     <path
//                         fill="currentColor"
//                         d="M12 3a4 4 0 1 1 0 8 4 4 0 0 1 0-8Zm-8 16a8 8 0 0 1 16 0v2H4v-2Z"
//                     />
//                 </svg>
//             ),
//         },
//         {
//             key: "corp",
//             title: "Corporate Partnerships",
//             desc: "Collaborate with enterprises on projects and pilots.",
//             Icon: () => (
//                 <svg viewBox="0 0 24 24">
//                     <path
//                         fill="currentColor"
//                         d="M3 3h8v6H3V3Zm10 0h8v10h-8V3ZM3 11h8v10H3V11Zm10 4h8v6h-8v-6Z"
//                     />
//                 </svg>
//             ),
//         },
//         {
//             key: "research",
//             title: "Research Collaborations",
//             desc: "Partner with universities and research institutions.",
//             Icon: () => (
//                 <svg viewBox="0 0 24 24">
//                     <path
//                         fill="currentColor"
//                         d="M12 3 2 8l10 5 8-4V8l-8 4L4.5 8.75 12 5l7.5 3.75V20h2V8L12 3Z"
//                     />
//                 </svg>
//             ),
//         },
//         {
//             key: "talent",
//             title: "Talent Hunt & Advisors",
//             desc: "Find skilled professionals and advisors to join your team.",
//             Icon: () => (
//                 <svg viewBox="0 0 24 24">
//                     <path
//                         fill="currentColor"
//                         d="M12 12a5 5 0 1 0-5-5 5 5 0 0 0 5 5Zm0 2c-4.42 0-8 2.24-8 5v2h16v-2c0-2.76-3.58-5-8-5Z"
//                     />
//                 </svg>
//             ),
//         },
//     ];

//     const onPrev = () => navigate("/go-to-market");
//     const onNext = () => {
//         // point this to your Step 10 route
//         navigate("/verification-badge");
//     };

//     return (
//         <>
//             <OnboardTopBar stepText="STEP 9 OF 10" percent={90} />

//             <section className="obf-wrap">
//                 <div className="obf-card cg-card">
//                     {/* centered hero (icon left of text, whole row centered) */}
//                     <div className="cg-hero">
//                         <img style={{ width: "70px", height: "70px" }} src="src/assets/components/form/icons/Research Collaborations.png" />
//                         <h1 className="cg-title">COLLABORATION GOALS</h1>
//                     </div>

//                     <p className="cg-sub">
//                         What are you looking for from the Quantum Nexus community?
//                     </p>

//                     <div className="cg-list">
//                         {goals.map(({ key, title, desc, Icon }) => {
//                             const isOn = picked.includes(key);
//                             return (
//                                 <button
//                                     key={key}
//                                     type="button"
//                                     className={`cg-item ${isOn ? "is-selected" : ""}`}
//                                     onClick={() => toggle(key)}
//                                 >
//                                     <span className="cg-check" />
//                                     <span className="cg-icon">
//                                         <Icon />
//                                     </span>
//                                     <span className="cg-text">
//                                         <span className="cg-title-sm">{title}</span>
//                                         <span className="cg-desc">{desc}</span>
//                                     </span>
//                                 </button>
//                             );
//                         })}
//                     </div>

//                 </div>
//             </section>

//             <div className="obf-actions-outside">
//                 <button type="button" className="obf-btn obf-btn-ghost" onClick={onPrev}>
//                     Previous
//                 </button>
//                 <button type="button" className="obf-btn obf-btn-primary" onClick={onNext}>
//                     Next
//                 </button>
//             </div>
//         </>
//     );
// }



import React from "react";
import { useNavigate } from "react-router-dom";
import "../form/Form.css";
import { useFormData } from "../../../context/FormDataContext.jsx";

/* Tile icons */
import investorsIcon from "../../../assets/components/form/icons/Dollar.png";
import corpIcon from "../../../assets/components/form/icons/Corporate Partnerships Blue.png";
import researchIcon from "../../../assets/components/form/icons/Research Collaborations.png";
import talentIcon from "../../../assets/components/form/icons/Talent Hunt.png";
import collaborationGoalsIcon from "../../../assets/components/form/icons/Collaboration Goals.png";
import yellowPinIcon from "../../../assets/components/form/icons/Yellow Pin.png";
import useScrollToTop from "../../../hooks/useScrollToTop.js";

/* Top bar */
function OnboardTopBar({ title = "Startup Onboarding", stepText = "Step 6 of 8", percent = 75 }) {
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
    const { data, setCollaborationGoals } = useFormData();
    useScrollToTop();
    const picked = data.collaborationGoals;

    const toggle = (key) => {
        const next = picked.includes(key)
            ? picked.filter((k) => k !== key)
            : [...picked, key];
        setCollaborationGoals(next);
    };

    const goals = [
        { key: "investors", title: "Seeking Investors", desc: "Connect with investors for your next funding round.", icon: investorsIcon },
        { key: "corp", title: "Corporate Partnerships", desc: "Collaborate with enterprises on projects and pilots.", icon: corpIcon },
        { key: "research", title: "Research Collaborations", desc: "Partner with universities and research institutions.", icon: researchIcon },
        { key: "talent", title: "Talent Hunt & Advisors", desc: "Find skilled professionals and advisors to join your team.", icon: talentIcon },
    ];

    const onPrev = () => navigate("/go-to-market");
    const onNext = () => navigate("/verification-badge");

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
                    <div style={{ marginLeft: "150px", marginRight: "150px", marginTop: "20px" }} className="cg-list">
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
