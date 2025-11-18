import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Form.css";
import { useFormData } from "../../../context/FormDataContext.jsx";
import technologySectorIcon from "../../../assets/components/form/icons/Technology Sector.png";
import useScrollToTop from "../../../hooks/useScrollToTop.js";

import academiaIcon from "./icons/Academia.png";
import aerospaceIcon from "./icons/Aerospace.png";
import agricultureIcon from "./icons/Agriculture2.png";
import automotiveIcon from "./icons/Automotive2.png";
import chemicalsIcon from "./icons/Chemicals2.png";
import climateIcon from "./icons/Climate2.png";
import cyberIcon from "./icons/Cybersecurity.png";
import defenseIcon from "./icons/defense2.png";
import energyIcon from "./icons/Energy2.png";
import financeIcon from "./icons/Finance2.png";
import governmentIcon from "./icons/Government.png";
import healthcareIcon from "./icons/Healthcare2.png";
import logisticsIcon from "./icons/Logistics2.png";
import manufacturingIcon from "./icons/Manufacturing2.png";
import materialsIcon from "./icons/Materials.png";
import pharmaIcon from "./icons/Pharmaceuticals.png";
import telecomIcon from "./icons/Telecom2.png";
import transportIcon from "./icons/Transportation.png";
import LifeSciencesIcon from "./icons/Life Sciences.png";
import roboticsIcon from "./icons/Robotics .png";


/* Top bar */
function OnboardTopBar({ title = "Startup Onboarding", stepText = "Step 2 of 8", percent = 20 }) {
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

const SECTORS = [
  { id: "manufacturing", title: "Advanced Manufacturing", desc: "Innovative methods driving efficient production." },
  { id: "agriculture", title: "Agriculture & Food Production", desc: "Modern approaches to farming and food systems." },
  { id: "automotive", title: "Automotive & Aerospace", desc: "Advancing transportation on land & air." },
  { id: "chemicals", title: "Chemicals & Materials", desc: "Creating next-generation industrial solutions." },
  { id: "defense", title: "Defense & Cybersecurity", desc: "Strengthening security across physical & digital fronts." },
  { id: "energy", title: "Energy & Oil/Gas", desc: "Delivering reliable/clean renewable energy sources." },
  { id: "climate", title: "Environmental & Climate Tech", desc: "Sustainable technology and climate resilience." },
  { id: "finance", title: "Financial Services & Insurance", desc: "Shaping the future of finance & risk." },
  { id: "healthcare", title: "Healthcare & Medical Devices", desc: "Enhancing patient care through innovation." },
  { id: "logistics", title: "Logistics & Supply Chain", desc: "Streamlining global movement of goods." },
  { id: "pharma", title: "Pharmaceuticals", desc: "Driving breakthrough therapies & biotech." },
  { id: "robotics", title: "Robotics", desc: "Automating workflows with intelligent machines." },
  { id: "telecom", title: "Telecommunications", desc: "Expanding global connectivity and communication." },
  { id: "Life", title: "Life Sciences", desc: "Pioneering in healthcare and biological sciences." },
];

const ICONS = {
  aerospace: aerospaceIcon,
  automotive: automotiveIcon,
  defense: defenseIcon,
  energy: energyIcon,
  finance: financeIcon,
  healthcare: healthcareIcon,
  pharma: pharmaIcon,
  chemicals: chemicalsIcon,
  manufacturing: manufacturingIcon,
  materials: materialsIcon,
  telecom: telecomIcon,
  Life: LifeSciencesIcon,
  transport: transportIcon,
  logistics: logisticsIcon,
  government: governmentIcon,
  academia: academiaIcon,
  cyber: cyberIcon,
  agriculture: agricultureIcon,
  climate: climateIcon,
  robotics: roboticsIcon
};

export default function TechnologySector() {
  const navigate = useNavigate();
  const { data, setTechnology } = useFormData();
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
        <div className="obf-card ts-card" style={{ background: "#0C0E13" }}>
          <div  className="bi2-head">
            <img className="bi2-head-icon" src={technologySectorIcon}
              style={{ width: "72px", height: "72px" }} />
            <h1 className="bi2-title">Application Sector</h1>
            <p className="bi2-sub">Which sectors can benefit from your quantum solution?</p>
          </div>

          <div className="ts-grid">
            {SECTORS.map((s) => {
              const isSel = selectedSectors.includes(s.id);
              const icon = ICONS[s.id] || technologySectorIcon;
              const disableSelection = !isSel && limitReached;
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
                    <img style={{width:"38px",height:"38px"}} src={icon} alt={s.title} />
                  </span>
                  <span style={{ fontSize: "20px" }} className="ts-text">
                    <span className="ts-title-sm">{s.title}</span>
                    <span style={{fontSize:"12px"}} className="ts-desc">{s.desc}</span>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="ts-note-wrap">
            <p className="ts-note">Select up to 5 sectors.</p>
            {limitMessage && <p className="ts-note is-error">{limitMessage}</p>}
          </div>

          <div className="ts-actions">
            <button className="obf-btn obf-btn-ghost" type="button" onClick={() => navigate("/basic-information")} style={{ background: "#000000",height:"45px" }}>
              Previous
            </button>
            <button className="obf-btn obf-btn-primary" type="button" onClick={() => navigate("/technology-focus")} style={{ background: "#6B26D9",height:"45px" }}>
              Next
            </button>
          </div>
        </div>
      </section>
    </>
  );
}


