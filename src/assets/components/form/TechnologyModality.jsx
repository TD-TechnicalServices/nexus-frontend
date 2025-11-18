import React from "react";
import { useNavigate } from "react-router-dom";
import "./Form.css";
import { useFormData } from "../../../context/FormDataContext.jsx";
import technologyModalityIcon from "../../../assets/components/form/icons/Technology Modality.png";
import useScrollToTop from "../../../hooks/useScrollToTop.js";

/* --- Reusable top bar (same look as other steps) --- */
function OnboardTopBar({
    title = "STARTUP ONBOARDING",
    stepText = "STEP 4 OF 10",
    percent = 40,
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

/* --- Simple placeholder icon (replace anytime) --- */
const ChipIcon = () => (
    <img style={{ width: "80px", height: "80px" }} src={technologyModalityIcon} />
        
    
);

/* --- Page --- */
export default function TechnologyModality() {
    const navigate = useNavigate();
    const { data, setTechnology } = useFormData();
    useScrollToTop();
    const { modality } = data.technology;

    const items = [
        {
            id: "ti",
            title: "Trapped Ion (TI)",
            desc: "Qubits from ions in electromagnetic traps.",
        },
        {
            id: "sc",
            title: "Superconducting Qubits (SC)",
            desc: "Quantum circuits at cryogenic temps.",
        },
        {
            id: "pic",
            title: "Photonics (PIC)",
            desc: "Qubits encoded in photons on chips.",
        },
        { id: "na", title: "Neutral Atoms (NA)", desc: "Laser-trapped atoms as qubits." },
        {
            id: "spin",
            title: "Spin Qubits",
            desc: "Quantum states in electron or nuclear spins.",
        },
        {
            id: "dots",
            title: "Silicon Quantum Dots",
            desc: "Confinement in semiconductor nanostructures.",
        },
        {
            id: "gate",
            title: "Gate-based Computing",
            desc: "Qubits manipulated by quantum gates.",
        },
        {
            id: "anneal",
            title: "Annealing",
            desc: "Optimization via energy landscapes.",
        },
        {
            id: "topological",
            title: "Topological Qubits",
            desc: "Error-resistant qubits from topological states.",
        },
        {
            id: "rydberg",
            title: "Rydberg Arrays",
            desc: "Entanglement using excited neutral atoms.",
        },
        {
            id: "qnet",
            title: "Quantum Networks",
            desc: "Large-scale quantum connectivity.",
        },
        {
            id: "iphot",
            title: "Integrated Photonics",
            desc: "On-chip photon-based systems.",
        },
        {
            id: "cryo",
            title: "Cryogenic Systems",
            desc: "Low-temperature systems for stability.",
        },
        {
            id: "qkd",
            title: "Quantum Key Distributions",
            desc: "Crypto keys built on quantum principles.",
        },
    ];

    const onPrev = () => navigate("/technology-focus");
    const onNext = () => {
        // For now ek sensible placeholder:
        navigate("/technology-tags"); // change this when you make step 5
    };

    return (
        <>
            <OnboardTopBar stepText="STEP 4 OF 10" percent={40} />

            <section className="obf-wrap">
                <div className="obf-card tm-card">
                    {/* centered header */}
                    <div className="tm-hero">
                     
                            <ChipIcon />
                        <h1 className="tm-title">TECHNOLOGY MODALITY</h1>
                        <p className="tm-sub">
                            Please select the technology modality that defines your solution
                        </p>
                    </div>

                    {/* grid */}
                    <div className="tm-grid">
                        {items.map((it) => {
                            const isSel = modality === it.id;
                            return (
                                <button
                                    key={it.id}
                                    type="button"
                                    className={`tm-item ${isSel ? "is-selected" : ""}`}
                                    onClick={() => setTechnology({ modality: it.id })}
                                >
                                    <span className="tm-check" />
                                    <span className="tm-icon">
                                        {/* <ChipIcon /> */}
                                    </span>
                                    <span className="tm-text">
                                        <span className="tm-title-sm">{it.title}</span>
                                        <span className="tm-desc">{it.desc}</span>
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* actions outside card (same positions as other steps) */}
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
