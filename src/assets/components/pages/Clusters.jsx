import React from "react";
import worldMapImg from "../../map/world-map.png";

export default function Clusters() {
    return (
        <section className="clusters">
            <div className="clusters-wrap">
                {/* Title */}
                <h2 className="clusters-title">Global Quantum Innovation Clusters</h2>
                <p className="clusters-sub">
                    Explore quantum technology hubs around the world and their ecosystem metrics
                </p>

                {/* Main grid: map (left) + side panels (right) */}
                <div className="clusters-grid">
                    {/* LEFT: Map card */}
                    <article className="map-card">
                        <div className="map-frame">
                            {/* World map image */}
                            <img src={worldMapImg} alt="World map" className="map-img" />

                            {/* Region heat areas (optional accent) */}
                            <span className="area area-us" />
                            <span className="area area-eu" />
                            <span className="area area-in" />
                            <span className="area area-jp" />
                            <span className="area area-au" />

                            {/* Pins (approx positions; tweak if needed) */}
                            <span className="pin pin-sf" title="San Francisco" />
                            <span className="pin pin-ny" title="New York" />
                            <span className="pin pin-lon" title="London" />
                            <span className="pin pin-par" title="Paris" />
                            <span className="pin pin-ber" title="Berlin" />
                            <span className="pin pin-sin" title="Singapore" />
                            <span className="pin pin-tok" title="Tokyo" />
                            <span className="pin pin-syd" title="Sydney" />
                        </div>
                    </article>

                    {/* RIGHT: Panels */}
                    <aside className="side">
                        <h3 className="side-title">Regional Insights</h3>

                        {/* Region Panel */}
                        <div className="panel">
                            <h4 className="panel-title">Europe</h4>

                            <div className="stat">
                                <div className="stat-ico stat-ico-buildings" />
                                <div className="stat-text">
                                    <div className="stat-value">623</div>
                                    <div className="stat-label">Quantum Startups</div>
                                </div>
                            </div>

                            <div className="stat">
                                <div className="stat-ico stat-ico-dollar" />
                                <div className="stat-text">
                                    <div className="stat-value">$2.8B</div>
                                    <div className="stat-label">Total Funding</div>
                                </div>
                            </div>

                            <div className="stat">
                                <div className="stat-ico stat-ico-pin" />
                                <div className="stat-text">
                                    <div className="stat-value">Top Cities</div>
                                    <div className="stat-label">Quantum Startups</div>
                                </div>
                            </div>
                        </div>

                        {/* Global Overview Panel */}
                        <div className="panel small">
                            <h4 className="panel-title">Global Overview</h4>

                            <div className="kv">
                                <span className="k">Total Startups</span>
                                <span className="v">2,847</span>
                            </div>
                            <div className="kv">
                                <span className="k">Countries</span>
                                <span className="v">47</span>
                            </div>
                            <div className="kv">
                                <span className="k">Total Funding</span>
                                <span className="v">$12.4B</span>
                            </div>
                            <div className="kv">
                                <span className="k">Active Investors</span>
                                <span className="v">1,256</span>
                            </div>
                        </div>
                    </aside>
                </div>
            </div>
        </section>
    );
}
