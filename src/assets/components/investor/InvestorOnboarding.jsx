// StartupOnboarding.jsx
import React from "react";
import { Link } from "react-router-dom";
import purpleArrowIcon from "../../../assets/components/form/icons/Purple Arrow.png";
import smartMatchmakingIcon from "../../../assets/components/form/icons/SMART MATCHMAKING.png";
import verifiedStartupsIcon from "../../../assets/components/form/icons/Verified Startups.png";
import marketInsightsIcon from "../../../assets/components/form/icons/Market Insights.png";

/** Purple icon above the headline */
const AtomIcon = () => (
  <img
    src={purpleArrowIcon}
    alt=""
    width={72}
    height={72}
  />
);

export default function StartupOnboarding({
  title = "Investor Onboarding",
  stepText = "Step 0 of 8",
  percent = 0,
}) {
  const pct = Math.max(0, Math.min(100, percent));

  return (
    <>
      {/* Top bar + progress */}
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

      {/* Onboarding Card */}
      <section className="obc-card">
        {/* Hero */}
        <div className="obc-hero obc-hero--stack">
          <AtomIcon />
          <h1 className="obc-title">Join The Global Quantum Network</h1>
        </div>

        <p className="obc-sub">
          Discover the most promising quantum startups, get matched with
          high-potential opportunities, and build your quantum portfolio.
        </p>

        {/* 3 Features */}
        <div className="obc-features">
          <div className="obc-feature">
            <div className="obc-ic" aria-hidden="true">
              <img
                src={smartMatchmakingIcon}
                alt=""
                width="72"
                height="72"
              />
            </div>
            <h3 className="obc-ftitle">SMART MATCHMAKING</h3>
            <p className="obc-ftext">
              AI-powered matching based on your investment thesis, stage
              preferences, and sector focus.
            </p>
          </div>

          <div className="obc-feature">
            <div className="obc-ic" aria-hidden="true">
              <img
                src={verifiedStartupsIcon}
                alt=""
                width="72"
                height="72"
              />
            </div>
            <h3 className="obc-ftitle">VERIFIED STARTUPS</h3>
            <p className="obc-ftext">
              Access curated, verified quantum startups with detailed profiles
              and due diligence data.
            </p>
          </div>

          <div className="obc-feature">
            <div className="obc-ic" aria-hidden="true">
              <img
                src={marketInsightsIcon}
                alt=""
                width="72"
                height="72"
              />
            </div>
            <h3 className="obc-ftitle">MARKET INSIGHTS</h3>
            <p className="obc-ftext">
              Stay ahead with exclusive market reports, trend analysis, and deal
              flow intelligence.
            </p>
          </div>
        </div>

        {/* What you'll get */}
        <h2 className="obc-what">WHAT YOU’LL GET</h2>

        <div className="obc-list">
          <ul className="obc-col obc-col--left">
            <li>STARTUP DEAL FLOW</li>
            <li>FOUNDER ACCESS</li>
            <li>INVESTMENT BRIEFS</li>
          </ul>
          <ul className="obc-col obc-col--right">
            <li>MARKET INTELLIGENCE</li>
            <li>CO - INVESTMENTS OPPORTUNITIES</li>
            <li>EXPERT ACCESS</li>
          </ul>
        </div>

        {/* Badge + Footnote */}
        <div className="obc-badge" aria-label="Backed By GQI">
          Backed By GQI
        </div>
        <p className="obc-note">Takes 5–10 minutes • Your data is secure.</p>

        {/* CTA */}
        <div className="obc-cta">
          <Link to="/investor-basic-information" className="obc-btn">
            Start Onboarding
          </Link>
        </div>
      </section>

      {/* Page-scoped CSS */}
      <style>{`
/* ===== Investor Onboarding Card (responsive) ===== */
.obc-card{
  max-width:1210px;
  margin:26px auto 0;
  padding:36px 28px 34px;
  background:#0C0E13;
  border:1px solid var(--border);
  border-radius:18px;
  box-shadow:0 16px 40px rgba(0,0,0,.45);
  color:var(--text);
  text-align:center;
  font-family:"Montserrat",system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif;
  margin-bottom:50px;
}

/* Hero */
.obc-hero{ display:flex; flex-direction:column; align-items:center; gap:12px; }
.obc-hero--stack{ flex-direction:column; }
.obc-hero img{ width:72px; height:72px; }

/* Title + subtitle */
.obc-title{
  margin:0;
  font-weight:900;
  line-height:1.05;
  font-size:clamp(28px,4.2vw,38px);
  letter-spacing:.3px;
  color:#fff;
}
.obc-sub{
  max-width:820px;
  margin:12px auto 28px;
  color:#bfc1c9;
  font-size:clamp(14px,1.4vw,17px);
  line-height:1.55;
}

/* Features (3 columns -> 1 on mobile) */
.obc-features{
  max-width:980px;
  margin:0 auto 26px;
  display:grid;
  grid-template-columns:repeat(3,1fr);
  gap:28px;
}
.obc-feature{
  padding:14px 10px;
  display:flex; flex-direction:column; align-items:center; justify-content:flex-start;
  min-height:160px;
}
.obc-ic,.obc{ /* .obc is alias in case older markup used it */
  width:64px; height:64px;
  display:grid; place-items:center;

  border-radius:14px;
  margin-bottom:10px;
}
.obc-ic img,.obc img{ width:60px; height:60px; object-fit:contain; display:block; }
.obc-ftitle{
  margin:0 0 6px;
  font-size:12.5px;
  font-weight:900;
  letter-spacing:.9px;
  color:#ffffff;
  text-transform:uppercase;
}
.obc-ftext{
  margin:0;
  max-width:320px;
  color:#b9bbc3;
  font-size:14px;
  line-height:1.55;
}

/* "What you'll get" */
.obc-what{
  margin:24px 0 6px;
  font-weight:900;
  font-size:clamp(18px,2.2vw,24px);
  letter-spacing:.2px;
}
.obc-list{
  max-width:760px;
  margin:12px auto 18px;
  display:grid;
  grid-template-columns:1fr 1fr;
  gap:24px 48px;
  text-align:left;
}
.obc-col{
  margin:0; padding:0; list-style:none;
}
.obc-col li{
  position:relative;
  padding-left:18px;
  margin:10px 0;
  font-weight:800;
  color:#fff;
  font-size:14px;
  letter-spacing:.2px;
}
.obc-col li::before{
  content:"";
  position:absolute; left:0; top:8px;
  width:8px; height:8px; border-radius:50%;
  background:#8A5CFF;           /* purple dots left */
  box-shadow:0 0 0 3px rgba(138,92,255,.18) inset;
}
.obc-col--right li::before{
  background:#00E0E6;           /* cyan dots right */
  box-shadow:0 0 0 3px rgba(0,224,230,.18) inset;
}

/* Badge */
.obc-badge{
  display:inline-block;
  padding:8px 14px;
  border-radius:5px;
  background:#6B26D9;
  border:1px solid rgba(138,92,255,.4);
  color:#e8deff;
  font-weight:800;
  font-size:12.5px;
  letter-spacing:.4px;
}

/* Footnote */
.obc-note{
  margin:30px 0 30px;
  color:#9ea2ac;
  font-size:12.5px;
}

/* CTA */
.obc-cta{ display:grid; place-items:center; margin-top:10px; }
.obc-btn{
  display:inline-flex; align-items:center; justify-content:center; gap:8px;
  text-decoration:none;
  width:clamp(220px,32vw,260px); height:50px; padding:0 28px;
  font-weight:800; font-size:clamp(16px,2vw,18px);
  color:#fff; border:0; border-radius:14px;
  
background: linear-gradient(90deg, #4f46e5, #9333ea);
  box-shadow:0 14px 36px rgba(109,49,255,.4), 0 2px 0 rgba(0,0,0,.35) inset;
  transition:transform .06s ease, filter .15s ease, box-shadow .15s ease;
  cursor:pointer;
}
.obc-btn:hover{ filter:brightness(1.05); box-shadow:0 16px 40px rgba(109,49,255,.45), 0 2px 0 rgba(0,0,0,.35) inset; }
.obc-btn:active{ transform:translateY(1px); }

/* ===== Responsive ===== */
@media (max-width:1024px){
  .obc-card{ padding:32px 22px 30px; }
}
@media (max-width:900px){
  .obc-features{ grid-template-columns:1fr; gap:22px; }
  .obc-list{ grid-template-columns:1fr; gap:8px 24px; }
}
@media (max-width:600px){
  .obc-card{ border-radius:16px; }
  .obc-ic,.obc{ width:58px; height:58px; }
  .obc-ic img,.obc img{ width:32px; height:32px; }
}
@media (max-width:380px){
  .obc-title{ font-size:26px; }
  .obc-btn{ width:100%; }
}
      `}</style>
    </>
  );
}
