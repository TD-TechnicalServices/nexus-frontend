import React from "react";
import { useNavigate } from "react-router-dom";

/* ===== Images ===== */
import heroImg from "../../about-image/matchmaking-1.png";     // right hero image
import aboutImg from "../../about-image/matchmaking-2.png";    // about section image

// how-it-works PNGs
import step1Img from "../../about-image/matchmaking-3.png";
import step2Img from "../../about-image/matchmaking-4.png";
import step3Img from "../../about-image/matchmaking-5.png";

export default function Matchmaking() {
  const nav = useNavigate();

  return (
    <>
      {/* ========== HERO ========== */}
      <section className="mm-hero">
        <div className="mm-inner">
          <div className="mm-copy">
            <h1 className="mm-title">
              Find Your
              <br />
              <span>Quantum Match</span>
            </h1>

            <p className="mm-sub">
              Nexus connects startups and investors through verified profiles and
              AI-driven matchmaking.
            </p>

            {/* <div className="mm-cta">
              <button
                className="mm-btn mm-btn-primary"
                onClick={() => nav("/startup-onboarding")}
              >
                I’m a Startup
              </button>
              <button
                className="mm-btn mm-btn-outline"
                onClick={() => nav("/investor-onboarding")}
              >
                I’m an Investor
              </button>
            </div> */}
          </div>

          <div className="mm-art">
            <img src={heroImg} alt="Quantum burst" />
          </div>
        </div>
      </section>

      {/* ========== STATS BAR ========== */}
      <section className="mm-stats">
        <div className="mm-stats-inner">
          <div className="mm-stat">
            <div className="mm-stat-num">350+</div>
            <div className="mm-stat-label">Startups onboarded</div>
          </div>
          <div className="mm-stat">
            <div className="mm-stat-num">20+</div>
            <div className="mm-stat-label">Countries represented</div>
          </div>
          <div className="mm-stat">
            <div className="mm-stat-num">200M+</div>
            <div className="mm-stat-label">Total funding on platform</div>
          </div>
        </div>
      </section>

      {/* ========== ABOUT ========== */}
      <section className="mm-about">
        <div className="mm-inner">
          <div className="mm-copy">
            <h2 className="mm-heading">What is Nexus Matchmaking?</h2>
            <h4 className="mm-subhead">
              A smarter way to connect startups and investors in the quantum
              ecosystem.
            </h4>

            <p className="mm-text">
              Nexus Matchmaking is designed to take the guesswork out of
              building partnerships. Instead of endless networking and cold
              outreach, startups and investors are matched based on focus areas,
              technology readiness, funding stage, and collaboration goals. This
              creates faster, smarter, and more meaningful opportunities.
            </p>

            <p className="mm-text">
              By combining verified data with intelligent filters, Nexus ensures
              that the right people find each other at the right time. Whether
              you’re a founder looking for capital or an investor searching for
              your next big bet, Matchmaking turns complexity into clarity and
              connections into results.
            </p>

            {/* <div className="mm-cta">
              <button
                className="mm-btn mm-btn-primary"
                onClick={() => nav("/startup-onboarding")}
              >
                I’m a Startup
              </button>
              <button
                className="mm-btn mm-btn-outline"
                onClick={() => nav("/investor-onboarding")}
              >
                I’m an Investor
              </button>
            </div> */}
          </div>

          <div className="mm-art">
            <img style={{ width: "477px", height: "422px" }} src={aboutImg} alt="Matchmaking dashboard" />
          </div>
        </div>
      </section>

      {/* ========== HOW IT WORKS ========== */}
      <section className="mm-how">
        <div className="mm-how-inner">
          <header className="mm-how-head">
            <h2 className="mm-how-title">How It Works</h2>
            <p className="mm-how-sub">Three simple steps to your perfect match.</p>
          </header>

          {/* Step 1 – image right */}
          <div className="mm-step">
            <div className="mm-step-left">
              <div className="mm-step-num">1</div>
              <h3 className="mm-step-title">Create Your Profile</h3>
              <p className="mm-step-text">
                Tell us who you are, a startup looking for funding or an
                investor looking for opportunities.
              </p>
            </div>
            <div className="mm-step-art">
              <img style={{ width: "426px", height: "256px" }} src={step1Img} alt="Create profile" />
            </div>
          </div>

          {/* Step 2 – image left (reversed row) */}
          <div className="mm-step is-reverse">
            <div className="mm-step-left">
              <div className="mm-step-num">2</div>
              <h3 className="mm-step-title">Get Smart Matches</h3>
              <p className="mm-step-text">
                Our intelligent filters align your focus, technology
                readiness, and funding stage with the right partners.
              </p>
            </div>
            <div className="mm-step-art">
              <img style={{ width: "334px", height: "318px" }} src={step2Img} alt="Smart matches" />
            </div>
          </div>

          {/* Step 3 – image right */}
          <div className="mm-step">
            <div className="mm-step-left">
              <div className="mm-step-num">3</div>
              <h3 className="mm-step-title">Connect with Confidence</h3>
              <p className="mm-step-text">
                Every profile is verified before being listed. Request
                introductions and start conversations knowing trust is built
                in.
              </p>
            </div>
            <div className="mm-step-art">
              <img style={{ width: "421px", height: "409px" }} src={step3Img} alt="Connect with confidence" />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
