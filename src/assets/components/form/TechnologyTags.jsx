import React from "react";
import { useNavigate } from "react-router-dom";
import "./Form.css";
import { useFormData } from "../../../context/FormDataContext.jsx";
import technologyTagsIcon from "../../../assets/components/form/icons/Technology Tags.png";
import useScrollToTop from "../../../hooks/useScrollToTop.js";

/* ---------- Reusable Top Bar (inline to avoid import paths) ---------- */
function OnboardTopBar({
    title = "STARTUP ONBOARDING",
    stepText = "STEP 5 OF 10",
    percent = 50,
}) {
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

/* ---------- Small placeholder SVGs (rotate through) ---------- */
const Icons = [
    // tag
    () => (
        <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">

        </svg>
    ),
    // spark

    // shield

];

/* ---------- Page ---------- */
export default function TechnologyTags() {
    const navigate = useNavigate();
    const { data, setTechnology } = useFormData();
    useScrollToTop();
    const { tags: selectedTags } = data.technology;

    const tags = [
        { t: "Error Correction", d: "Techniques to detect and fix quantum errors." },
        { t: "Error Mitigation", d: "Reducing noise without full correction." },
        { t: "NISQ", d: "Near-term intermediate-scale quantum devices." },
        { t: "QEC Codes", d: "Encoding schemes for quantum error correction." },
        { t: "QKD", d: "Quantum key distribution for secure communications." },
        { t: "PQC Readiness", d: "Preparing for post-quantum cryptography." },
        { t: "Compilation", d: "Translating algorithms into hardware instructions." },
        { t: "Optimization", d: "Improving processes with quantum methods." },
        { t: "Simulation", d: "Modeling systems using quantum platforms." },
        { t: "Benchmarking", d: "Measuring performance of quantum devices." },
        { t: "Verification", d: "Ensuring correctness of quantum results." },
        { t: "Calibration", d: "Fine-tuning hardware for accuracy." },
        { t: "Cryogenics", d: "Cooling systems for quantum operations." },
        { t: "Control Electronics", d: "Electronics to manage quantum devices." },
        { t: "Middleware", d: "Software bridging apps and hardware." },
        { t: "Cloud Access", d: "Delivering quantum via the cloud." },
        { t: "Algorithms", d: "Quantum methods for solving problems." },
        { t: "Materials Discovery", d: "Using quantum to design new materials." },
        { t: "Supply Chain", d: "Supporting hardware & resources." },
        { t: "Security Compliance", d: "Standards for data protection." },
    ];

    const toggle = (label) => {
        const next = selectedTags.includes(label)
            ? selectedTags.filter((item) => item !== label)
            : [...selectedTags, label];
        setTechnology({ tags: next });
    };

    const onPrev = () => navigate("/technology-modality");
    const onNext = () => {
        // TODO: point to your step 6 route when you have it
        // e.g., navigate("/business-readiness");
        navigate("/trl-status"); // temp: stay here until next page exists
    };

    return (
        <>
            <OnboardTopBar stepText="STEP 5 OF 10" percent={50} />

            <section className="obf-wrap">
                <div className="obf-card tt-card">
                    {/* Centered hero: icon + title on one line, subtitle below */}
                    <div className="tt-hero">
                        <img style={{ width: "60px", height: "60px" }} src={technologyTagsIcon} />

                        <h1 className="tt-title">TECHNOLOGY TAGS</h1>
                    </div>
                    <p className="tt-sub">
                        Which technology focus areas apply to your solution?
                    </p>

                    {/* Grid */}
                    <div className="tt-grid">
                        {tags.map((x, i) => {
                            const Icon = Icons[i % Icons.length];
                            const selectedCls = selectedTags.includes(x.t) ? "is-selected" : "";
                            return (
                                <button
                                    key={i}
                                    type="button"
                                    className={`tt-item ${selectedCls}`}
                                    onClick={() => toggle(x.t)}
                                >
                                    <span className="tt-check" aria-hidden="true" />
                                    <span className="tt-icon" aria-hidden="true">
                                        <Icon />
                                    </span>
                                    <span className="tt-text">
                                        <span className="tt-title-sm">{x.t}</span>
                                        <span className="tt-desc">{x.d}</span>
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* Actions (outside card, same layout as other steps) */}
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
