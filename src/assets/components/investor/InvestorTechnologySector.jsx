import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
// import "./Form.css";
import { useInvestorFormData } from "../../../context/InvestorFormContext.jsx";
import technologySectorIcon from "../../../assets/components/form/icons/Technology Sector.png";
import agricultureIcon from "../../../assets/components/form/icons/Agriculture2.png";
import automotiveIcon from "../../../assets/components/form/icons/Automotive2.png";
import chemicalsIcon from "../../../assets/components/form/icons/Chemicals2.png";
import climateIcon from "../../../assets/components/form/icons/Climate2.png";
import defenseIcon from "../../../assets/components/form/icons/Defense2.png";
import energyIcon from "../../../assets/components/form/icons/Energy2.png";
import financeIcon from "../../../assets/components/form/icons/Finance2.png";
import healthcareIcon from "../../../assets/components/form/icons/Healthcare2.png";
import logisticsIcon from "../../../assets/components/form/icons/Logistics2.png";
import manufacturingIcon from "../../../assets/components/form/icons/Manufacturing2.png";
import pharmaIcon from "../../../assets/components/form/icons/Pharmaceuticals.png";
import roboticsIcon from "../../../assets/components/form/icons/Robotics .png";
import telecomIcon from "../../../assets/components/form/icons/Telecom2.png";
import LifeSciencesIcon from "../../../assets/components/form/icons/Life Sciences.png";
import useScrollToTop from "../../../hooks/useScrollToTop.js";

/* Top bar */
function OnboardTopBar({
  title = "Investor Onboarding",
  stepText = "Step 2 of 8",
  percent = 20,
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

/* Header badge icon */
// import tsBadge from "./icons/Technology Sector.png";

/* Sectors displayed in the selection grid */
const SECTORS = [
  { id: "manufacturing", title: "Advanced Manufacturing", desc: "Innovative methods driving efficient production." },
  { id: "agriculture", title: "Agriculture & Food Production", desc: "Modern approaches to farming and food systems." },
  { id: "automotive", title: "Automotive & Aerospace", desc: "Advancing transportation on land & air." },
  { id: "chemicals", title: "Chemicals & Materials", desc: "Creating next-generation industrial solutions." },
  { id: "defense", title: "Defense & Cybersecurity", desc: "Strengthening security across physical & digital fronts." },
  { id: "energy", title: "Energy & Oil/Gas", desc: "Delivering reliable/clean renewable energy sources." },
  { id: "climate", title: "Environmental Sciences & Climate Tech", desc: "Sustainable technology and climate resilience." },
  { id: "finance", title: "Financial Services & Insurance", desc: "Shaping the future of finance & risk." },
  { id: "healthcare", title: "Healthcare & Medical Devices", desc: "Enhancing patient care through innovation." },
  { id: "logistics", title: "Logistics & Supply Chain", desc: "Streamlining global movement of goods." },
  { id: "pharma", title: "Pharmaceuticals & Life Sciences", desc: "Driving breakthrough therapies & biotech." },
  { id: "robotics", title: "Robotics", desc: "Automating workflows with intelligent machines." },
  { id: "telecom", title: "Telecommunications", desc: "Expanding global connectivity and communication." },
  { id: "Life", title: "Life Sciences", desc: "Pioneering in healthcare and biological sciences." },
  
];

const ICONS = {
  manufacturing: manufacturingIcon,
  agriculture: agricultureIcon,
  automotive: automotiveIcon,
  chemicals: chemicalsIcon,
  defense: defenseIcon,
  energy: energyIcon,
  climate: climateIcon,
  finance: financeIcon,
  healthcare: healthcareIcon,
  logistics: logisticsIcon,
  pharma: pharmaIcon,
  robotics: roboticsIcon,
  telecom: telecomIcon,
  Life: LifeSciencesIcon,
};

export default function TechnologySector() {
  const navigate = useNavigate();
  const { data, setTechnology } = useInvestorFormData();
  useScrollToTop();
  const selectedSectors = Array.isArray(data.technology?.sectors) ? data.technology.sectors : [];
  const [limitMessage, setLimitMessage] = useState("");

  const toggle = (id) => {
    const isSelected = selectedSectors.includes(id);

    if (isSelected) {
      const next = selectedSectors.filter((value) => value !== id);
      setTechnology({ sectors: next });
      if (limitMessage) setLimitMessage("");
      return;
    }

    if (selectedSectors.length >= 5) {
      setLimitMessage("You can select up to 5 sectors.");
      return;
    }

    setTechnology({ sectors: [...selectedSectors, id] });
    if (limitMessage) setLimitMessage("");
  };

  useEffect(() => {
    if (!limitMessage) return undefined;
    const timer = setTimeout(() => setLimitMessage(""), 3000);
    return () => clearTimeout(timer);
  }, [limitMessage]);

  const limitReached = selectedSectors.length >= 5;

  return (
    <>
      <OnboardTopBar stepText="Step 2 of 8" percent={25} />

      <section className="obf-wrap">
        <div style={{ background: "#0C0E13" }} className="obf-card ts-card">
          {/* centered header */}
          <div className="bi2-head">
            <img
              className="bi2-head-icon"
              src={technologySectorIcon}
              style={{ width: "72px", height: "72px" }}
            />
            <h1 className="bi2-title">Application Sector</h1>
            <p className="bi2-sub">
              Which sectors can benefit from your quantum solution?
            </p>
          </div>

          {/* grid */}
          <div className="ts-grid">
            {SECTORS.map((s) => {
              const isSel = selectedSectors.includes(s.id);
              const disableSelection = !isSel && limitReached;
              const icon = ICONS[s.id] || technologySectorIcon;
              return (
                <button
                  key={s.id}
                  type="button"
                  className={`ts-item${isSel ? " is-selected" : ""}${disableSelection ? " is-disabled" : ""}`}
                  onClick={() => toggle(s.id)}
                  disabled={disableSelection}
                >
                  <span className="ts-check" aria-hidden="true" />
                  <span className="ts-icon" aria-hidden="true">
                    <img style={{width:"38px",height:"38px"}}  src={icon} alt={s.title} />
                  </span>
                  <span style={{ fontSize: "20px" }} className="ts-text">
                    <span className="ts-title-sm">{s.title}</span>
                    <span className="ts-desc">{s.desc}</span>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="ts-note-wrap">
            <p className="ts-note">Select up to 5 sectors.</p>
            {limitMessage && <p className="ts-note is-error">{limitMessage}</p>}
          </div>

          {/* actions INSIDE card */}
          <div className="ts-actions">
            <button style={{ background: "#000000", height: "45px" }} className="obf-btn obf-btn-ghost" type="button" onClick={() => navigate("/investor-basic-information")}>
              Previous
            </button>
            <button style={{ background: "#6B26D9", height: "45px" }} className="obf-btn obf-btn-primary" type="button" onClick={() => navigate("/investor-technology-focus")}>
              Next
            </button>
          </div>
        </div>
      </section>
    </>
  );
}
