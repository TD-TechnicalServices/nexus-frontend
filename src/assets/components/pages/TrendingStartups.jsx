import React from "react";
import logo from "../../Logo/Nexus-Circle-Logo.png";

export default function TrendingStartups() {
    return (
        <section className="trend">
            <div className="trend-wrap">
                <h2 className="trend-title">Trending Quantum Startups</h2>
                <p className="trend-sub">
                    Discover the most promising quantum technology companies making waves in the ecosystem
                </p>

                {/* Grid of 6 cards */}
                <div className="trend-grid">
                    {[...Array(6)].map((_, i) => (
                        <article className="scard" key={i}>
                            {/* Header row */}
                            <div className="scard-head">
                                <img className="scard-logo" src={logo} alt="Nexus logo" />
                                <div className="scard-title">
                                    <h3>
                                        Nexus <span className="scard-verified">✔</span>
                                    </h3>
                                    <div className="scard-meta">
                                        <span className="scard-chipmeta">📍 London, UK</span>
                                        <span className="scard-chipmeta">👥 20+ Employees</span>
                                        <span className="scard-chipmeta">💰 $29M Pre Seed</span>
                                    </div>
                                </div>
                                <button className="scard-plus" aria-label="Add or follow">+</button>
                            </div>

                            {/* About */}
                            <p className="scard-about">
                                Nexus connects the global quantum ecosystem through validated data, expert insights,
                                and transparent matchmaking.
                            </p>

                            {/* Tag pills */}
                            <div className="scard-tags">
                                <span className="pill">Communication</span>
                                <span className="pill">Software</span>
                                <span className="pill">TRL 7</span>
                                <span className="pill">Seeking Funding</span>
                                <span className="pill">Corporate</span>
                                <span className="pill">Open to Pilot</span>
                            </div>

                            {/* Team */}
                            <div className="scard-team">
                                <span className="dot"></span>
                                André M. König, Connor Teague, Dr Sara Chen, Michael Rodriguez, +5 more
                            </div>

                            {/* Actions */}
                            <div className="scard-actions">
                                <button className="btn btn-primary">Explore Profile</button>
                                <button className="btn btn-secondary">Request Intro</button>
                                <button className="btn-icon" aria-label="Info">i</button>
                            </div>
                        </article>
                    ))}
                </div>


<style>
{`
.trend-grid > .scard:nth-child(n + 2) {
  filter: blur(15px);
  opacity: 0.75;            
  pointer-events: none;      
  user-select: none;         
  will-change: filter;
}

.trend-grid > .scard:nth-child(n + 2):hover {
  filter: blur(4px);
}
                
`}
</style>

                {/* Footer */}
                <div className="trend-foot">
                    <a href="#" className="trend-view">
                        View All Startups →
                    </a>
                </div>
            </div>
        </section>
    );
}
