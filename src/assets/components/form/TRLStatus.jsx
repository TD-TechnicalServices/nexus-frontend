// import React from "react";
// import { useNavigate } from "react-router-dom";
// import "../form/Form.css";
// import { useFormData } from "../../../context/FormDataContext.jsx";

// /* ------------ Reusable Top Bar (inline) ------------ */
// function OnboardTopBar({ title = "STARTUP ONBOARDING", stepText = "STEP 6 OF 10", percent = 60 }) {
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

// /* ------------ Page ------------ */
// export default function TRLStatus() {
//     const navigate = useNavigate();
//     const { data, setTechnology } = useFormData();
//     const { trl } = data.technology;

//     const list = [
//         { id: "trl1", title: "TRL 1 — Basic Principles Observed" },
//         { id: "trl2", title: "TRL 2 — Technology Concept Formulated" },
//         { id: "trl3", title: "TRL 3 — Experimental Proof of Concept" },
//         { id: "trl4", title: "TRL 4 — Technology Validated in Lab" },
//         { id: "trl5", title: "TRL 5 — Technology Validated in Relevant Environment" },
//         { id: "trl6", title: "TRL 6 — Technology Demonstrated in Relevant Environment" },
//         { id: "trl7", title: "TRL 7 — System Prototype Demonstration in Operational Environment" },
//         { id: "trl8", title: "TRL 8 — System Complete and Qualified" },
//         { id: "trl9", title: "TRL 9 — Actual System Proven in Operational Environment" },
//     ];

//     const onPrev = () => navigate("/technology-tags");
//     const onNext = () => {
//         // TODO: change this when Step 7 is ready
//         navigate("/stage-funding");
//     };

//     return (
//         <>
//             <OnboardTopBar stepText="STEP 6 OF 10" percent={60} />

//             <section className="obf-wrap">
//                 <div className="obf-card trl-card">
//                     {/* centered icon + title + sub */}
//                     <div className="trl-hero">

//                       <img style={{ width: "70px", height: "70px" }} src="src/assets/components/form/icons/TRL Status.png" />
//                         <h1 className="trl-title">TRL STATUS</h1>
//                     </div>

//                     <p className="trl-sub">
//                         Indicate the current Technology Readiness Level (TRL) of your solution
//                     </p>

//                     <div className="trl-list">
//                         {list.map((item) => (
//                             <button
//                                 type="button"
//                                 key={item.id}
//                                 className={`trl-item ${trl === item.id ? "is-selected" : ""}`}
//                                 onClick={() => setTechnology({ trl: item.id })}
//                             >
//                                 <span className="trl-check" />
//                                 <div className="trl-text">TRL {item.id.replace("trl", "")}</div>
//                             </button>
//                         ))}
//                     </div>
//                 </div>
//             </section>

//             {/* outside actions (same layout as other steps) */}
//             <div className="obf-actions-outside">
//                 <button type="button" className="obf-btn obf-btn-ghost" onClick={onPrev}>
//                     Previous
//                 </button>
//                 <button
//                     type="button"
//                     className="obf-btn obf-btn-primary"
//                     onClick={onNext}
//                 >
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
import trlStatusIcon from "../../../assets/components/form/icons/TRL Status.png";
import useScrollToTop from "../../../hooks/useScrollToTop.js";

/* ------------ Reusable Top Bar (inline) ------------ */
function OnboardTopBar({ title = "STARTUP ONBOARDING", stepText = "STEP 6 OF 10", percent = 60 }) {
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
export default function TRLStatus() {
    const navigate = useNavigate();
    const { data, setTechnology } = useFormData();
    useScrollToTop();
    const { trl } = data.technology;

    const list = [
        { id: "trl1", label: "TRL 1", desc: "Basic Principles Observed" },
        { id: "trl2", label: "TRL 2", desc: "Technology Concept Formulated" },
        { id: "trl3", label: "TRL 3", desc: "Experimental Proof of Concept" },
        { id: "trl4", label: "TRL 4", desc: "Validated in Lab" },
        { id: "trl5", label: "TRL 5", desc: "Validated in Relevant Environment" },
        { id: "trl6", label: "TRL 6", desc: "Demonstrated in Relevant Environment" },
        { id: "trl7", label: "TRL 7", desc: "Demonstration in Operational Environment" },
        { id: "trl8", label: "TRL 8", desc: "Complete and Qualified" },
        { id: "trl9", label: "TRL 9", desc: "Proven in Operational Environment" },
    ];

    const onPrev = () => navigate("/technology-tags");
    const onNext = () => navigate("/stage-funding");

    return (
        <>
            <OnboardTopBar stepText="STEP 6 OF 10" percent={60} />

            <section className="obf-wrap">
                <div className="obf-card trl-card">
                    {/* centered icon + title + sub */}
                    <div className="trl-hero">
                        <img
                            style={{ width: "70px", height: "70px" }}
                            src={trlStatusIcon}
                            alt="TRL Status"
                        />
                        <h1 className="trl-title">TRL STATUS</h1>
                    </div>

                    <p className="trl-sub">
                        Indicate the current Technology Readiness Level (TRL) of your solution
                    </p>

                    <div className="trl-list">
                        {list.map((item) => {
                            const isSel = trl === item.id;
                            return (
                                <button
                                    key={item.id}
                                    type="button"
                                    className={`trl-row ${isSel ? "is-selected" : ""}`}
                                    onClick={() => setTechnology({ trl: item.id })}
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
