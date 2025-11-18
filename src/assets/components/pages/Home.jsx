import React, { useRef, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext.jsx";
import herooImg from "/src/assets/about-image/hero-image.png";

import imb from "/src/assets/about-image/IBM.png";
import mitsui from "/src/assets/about-image/Mitsui&Co.png";
import qoro from "/src/assets/about-image/QORO.png";
import jpmorgan from "/src/assets/about-image/JP Morgan.png";
import vtt from "/src/assets/about-image/VTT.png";
import sparrow from "/src/assets/about-image/Sparrow Quantum.png";
import qolabs from "/src/assets/about-image/QOLAB.png";


export default function Home() {
    const navigate = useNavigate();
    const { isAuthenticated, user, onboardingStatus } = useAuth();

    // ===== your existing user-type helpers =====
    const normalizeUserType = (value) => {
        if (!value || typeof value !== "string") return null;
        const normalized = value.trim().toLowerCase();
        if (normalized.includes("investor")) return "investor";
        if (normalized.includes("startup") || normalized.includes("founder")) return "startup";
        return null;
    };

    const resolveTargetType = (preferredType) => {
        const metadata = user?.user_metadata ?? {};
        return (
            normalizeUserType(metadata.user_type) ||
            normalizeUserType(metadata.userType) ||
            normalizeUserType(metadata.type) ||
            normalizeUserType(onboardingStatus?.formType) ||
            preferredType
        );
    };

    const handleCtaClick = (preferredType) => {
        if (!isAuthenticated) {
            navigate("/signup");
            return;
        }
        const target = resolveTargetType(preferredType);
        navigate(target === "investor" ? "/investor-onboarding" : "/startup-onboarding");
    };

    // ===== extras: parallax tilt + click ripple =====
    const wrapRef = useRef(null);
    const [ripples, setRipples] = useState([]);

    const handleMouseMove = useCallback((e) => {
        const el = wrapRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        // normalize to [-1..1]
        const nx = (x / rect.width) * 2 - 1;
        const ny = (y / rect.height) * 2 - 1;

        const maxX = 10, maxY = 10; // degrees
        el.style.setProperty("--rx", `${(-ny * maxX).toFixed(2)}deg`);
        el.style.setProperty("--ry", `${(nx * maxY).toFixed(2)}deg`);
    }, []);

    const handleMouseLeave = useCallback(() => {
        const el = wrapRef.current;
        if (!el) return;
        el.style.setProperty("--rx", `0deg`);
        el.style.setProperty("--ry", `0deg`);
    }, []);

    const handleClickRipple = useCallback((e) => {
        const el = wrapRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const id = Math.random().toString(36).slice(2);
        setRipples((r) => [...r, { id, x, y }]);
        setTimeout(() => setRipples((r) => r.filter((i) => i.id !== id)), 900);
    }, []);

    return (
        <>
            <section className="hero hero--split">
                <div className="hero-shell">
                    {/* LEFT */}
                    <div className="hero-left">
                        <h1 className="hero-kicker">
                            Making the Quantum Markets Work Smarter. <br />

                        </h1>
                        <h3 style={{ fontFamily: "Poppins", fontWeight: "900px", color: "#FFFFFF", fontSize: "30px" }} className="">
                            Verified. Trusted. Global.
                        </h3>
                        <p className="hero-lead">
                            A verified platform where global quantum starups and investors match together.
                        </p>

                        <div className="hero-cta-row">
                            <button
                                type="button"
                                className="cta cta-primary"
                                style={{ width: "300px" }}
                                onClick={() => handleCtaClick("startup")}
                            >
                                I’m a Startup — Find Investors
                            </button>

                            <button
                                type="button"
                                className="cta cta-ghost"
                                style={{ width: "300px" }}
                                onClick={() => handleCtaClick("investor")}
                            >
                                I’m an Investor — Discover Startups
                            </button>
                        </div>

                        <div className="hero-pill">
                            <span className="pill-dot" />
                            Expert-Verified & Trusted by Design
                        </div>
                    </div>

                    {/* RIGHT (WORLD + effects) */}
                    <div className="hero-right">
                        <div className="logo-glow" />
                        <div className="starfield" />

                        <div
                            className="world-wrap"
                            ref={wrapRef}
                            onMouseMove={handleMouseMove}
                            onMouseLeave={handleMouseLeave}
                            onClick={handleClickRipple}
                            aria-label="Interactive globe"
                        >
                            <div className="world-3d">
                                {/* main world */}
                                <img
                                    src={herooImg}
                                    alt="World"
                                    className="hero-world"
                                />

                                {/* counter-rotating ring */}
                                <img
                                    src={herooImg}
                                    alt="Energy ring"
                                    className="hero-circle"
                                />

                                {/* glow/halo */}
                                <span className="halo" />

                                {/* orbit trails */}
                                <span className="trails trails--outer" />
                                <span className="trails trails--inner" />

                                {/* satellites */}
                                <span className="satellite s1" />
                                <span className="satellite s2" />
                                <span className="satellite s3" />
                                <span className="satellite s4" />

                                {/* sparkles + light sweep */}
                                <span className="sparkles" />
                                <span className="sparkles sparkles--2" />
                                <span className="light-sweep" />

                                {/* click ripples */}
                                {ripples.map((r) => (
                                    <span key={r.id} className="ripple" style={{ left: r.x, top: r.y }} />
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
                {/* background dots (optional) */}
                <span className="bg-dot dot-a" />
                <span className="bg-dot dot-b" />
            </section>

            <section className="frag">
                <div className="frag-inner">
                    {/* Headline */}
                    <h2 className="frag-title">
                        The global deeptech and quantum
                        <br />
                        ecosystem is fragmented. Nexus makes
                        <br />
                        it connected, verified, and investable.
                    </h2>

                    {/* Cards */}
                    <div className="frag-grid">
                        {/* Card 1 */}
                        <article className="frag-card">
                            <div className="frag-icon">
                                {/* replace PNG path */}
                                <svg style={{ width: "28px", height: "28px" }} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-circle-check h-7 w-7 text-white" data-lov-id="src/components/EcosystemPillars.tsx:45:20" data-lov-name="Icon" data-component-path="src/components/EcosystemPillars.tsx" data-component-line="45" data-component-file="EcosystemPillars.tsx" data-component-name="Icon" data-component-content="%7B%22className%22%3A%22h-7%20w-7%20text-white%22%7D"><circle cx="12" cy="12" r="10"></circle><path d="m9 12 2 2 4-4"></path></svg>
                            </div>
                            <h3 className="frag-card-title">Verified Startups</h3>
                            <p className="frag-card-text">
                                Expert-reviewed, due diligence–ready
                                <br />
                                profiles.
                            </p>
                        </article>

                        {/* Card 2 */}
                        <article className="frag-card">
                            <div className="frag-icon">
                                {/* replace PNG path */}
                                <svg style={{ width: "28px", height: "28px" }} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-dollar-sign h-7 w-7 text-white" data-lov-id="src/components/EcosystemPillars.tsx:45:20" data-lov-name="Icon" data-component-path="src/components/EcosystemPillars.tsx" data-component-line="45" data-component-file="EcosystemPillars.tsx" data-component-name="Icon" data-component-content="%7B%22className%22%3A%22h-7%20w-7%20text-white%22%7D"><line x1="12" x2="12" y1="2" y2="22"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>
                            </div>
                            <h3 className="frag-card-title">Investor Matching</h3>
                            <p className="frag-card-text">
                                Smart, data-driven deal discovery.
                            </p>
                        </article>

                        {/* Card 3 */}
                        <article className="frag-card">
                            <div className="frag-icon">
                                {/* replace PNG path */}
                                <svg style={{ width: "28px", height: "28px" }} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-globe h-7 w-7 text-white" data-lov-id="src/components/EcosystemPillars.tsx:45:20" data-lov-name="Icon" data-component-path="src/components/EcosystemPillars.tsx" data-component-line="45" data-component-file="EcosystemPillars.tsx" data-component-name="Icon" data-component-content="%7B%22className%22%3A%22h-7%20w-7%20text-white%22%7D"><circle cx="12" cy="12" r="10"></circle><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"></path><path d="M2 12h20"></path></svg>
                            </div>
                            <h3 className="frag-card-title">Global Connectivity</h3>
                            <p className="frag-card-text">
                                Access to hubs, programs, and
                                <br />
                                partnerships.
                            </p>
                        </article>
                    </div>
                </div>
            </section>

            <section className="about-nexus">
                <div className="about-inner">
                    <h2 className="about-title">What is Nexus?</h2>

                    <p className="about-text">
                        Nexus is the world's first verified deep tech and quantum ecosystem platform.
                        We connect the entire innovation value chain — from cutting-edge research to
                        commercial deployment — ensuring every connection is meaningful, verified,
                        and actionable.
                    </p>

                    <p className="about-text">
                        Unlike traditional platforms, we don't just list companies.
                        We verify credentials, validate technology claims, and facilitate real collaboration
                        between startups, investors, enterprises, and academic institutions.
                    </p>

                    {/* Category cards */}
                    <div className="about-grid">
                        <div className="about-card">
                            <svg style={{ color: "#6b26d9", width: "48px", height: "48px" }} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-rocket h-12 w-12 mx-auto mb-4 text-primary" data-lov-id="src/components/WhatIsNexusSection.tsx:34:14" data-lov-name="item.icon" data-component-path="src/components/WhatIsNexusSection.tsx" data-component-line="34" data-component-file="WhatIsNexusSection.tsx" data-component-name="item.icon" data-component-content="%7B%7D"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"></path><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"></path><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"></path><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"></path></svg>
                            <h3>Startups</h3>
                        </div>

                        <div className="about-card">
                            <svg style={{ color: "#00bfff", width: "48px", height: "48px" }} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-users h-12 w-12 mx-auto mb-4 text-accent" data-lov-id="src/components/WhatIsNexusSection.tsx:34:14" data-lov-name="item.icon" data-component-path="src/components/WhatIsNexusSection.tsx" data-component-line="34" data-component-file="WhatIsNexusSection.tsx" data-component-name="item.icon" data-component-content="%7B%7D"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M22 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
                            <h3>Investors</h3>
                        </div>

                        <div className="about-card">
                            <svg style={{ color: "#6b26d9", width: "48px", height: "48px" }} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-building2 h-12 w-12 mx-auto mb-4 text-primary" data-lov-id="src/components/WhatIsNexusSection.tsx:34:14" data-lov-name="item.icon" data-component-path="src/components/WhatIsNexusSection.tsx" data-component-line="34" data-component-file="WhatIsNexusSection.tsx" data-component-name="item.icon" data-component-content="%7B%7D"><path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"></path><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"></path><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"></path><path d="M10 6h4"></path><path d="M10 10h4"></path><path d="M10 14h4"></path><path d="M10 18h4"></path></svg>
                            <h3>Corporates</h3>
                        </div>

                        <div className="about-card">
                            <svg style={{ color: "#00bfff", width: "48px", height: "48px" }} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-graduation-cap h-12 w-12 mx-auto mb-4 text-accent" data-lov-id="src/components/WhatIsNexusSection.tsx:34:14" data-lov-name="item.icon" data-component-path="src/components/WhatIsNexusSection.tsx" data-component-line="34" data-component-file="WhatIsNexusSection.tsx" data-component-name="item.icon" data-component-content="%7B%7D"><path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"></path><path d="M22 10v6"></path><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"></path></svg>
                            <h3>Academia</h3>
                        </div>
                    </div>
                </div>
            </section>


            <section className="why-nexus">
                <div className="why-inner">
                    <h2 className="why-title">Why Nexus?</h2>
                    <p className="why-sub">
                        Built for the deep tech ecosystem, by deep tech experts
                    </p>

                    <div className="why-grid">
                        <div className="why-card">
                            <svg style={{ color: "#6b26d9", width: "38px", height: "38px" }} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-shield-check h-8 w-8 text-primary" data-lov-id="src/components/WhyNexusSectionNew.tsx:54:16" data-lov-name="benefit.icon" data-component-path="src/components/WhyNexusSectionNew.tsx" data-component-line="54" data-component-file="WhyNexusSectionNew.tsx" data-component-name="benefit.icon" data-component-content="%7B%7D"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"></path><path d="m9 12 2 2 4-4"></path></svg>
                            <h3>Verified <br /> Ecosystem</h3>
                            <p>
                                Every participant is expert-verified, ensuring credibility and trust in
                                every connection.
                            </p>
                        </div>

                        <div className="why-card">
                            <svg style={{ color: "#00bfff", width: "38px", height: "38px" }} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-network h-8 w-8 text-accent" data-lov-id="src/components/WhyNexusSectionNew.tsx:54:16" data-lov-name="benefit.icon" data-component-path="src/components/WhyNexusSectionNew.tsx" data-component-line="54" data-component-file="WhyNexusSectionNew.tsx" data-component-name="benefit.icon" data-component-content="%7B%7D"><rect x="16" y="16" width="6" height="6" rx="1"></rect><rect x="2" y="16" width="6" height="6" rx="1"></rect><rect x="9" y="2" width="6" height="6" rx="1"></rect><path d="M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3"></path><path d="M12 12V8"></path></svg>
                            <h3>Actionable Connections</h3>
                            <p>
                                Smart matching algorithms connect you with the right partners, investors,
                                or solutions.
                            </p>
                        </div>

                        <div className="why-card">
                            <svg style={{ color: "#6b26d9", width: "38px", height: "38px" }} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-lightbulb h-8 w-8 text-primary" data-lov-id="src/components/WhyNexusSectionNew.tsx:54:16" data-lov-name="benefit.icon" data-component-path="src/components/WhyNexusSectionNew.tsx" data-component-line="54" data-component-file="WhyNexusSectionNew.tsx" data-component-name="benefit.icon" data-component-content="%7B%7D"><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"></path><path d="M9 18h6"></path><path d="M10 22h4"></path></svg>
                            <h3>Research Meets Investment</h3>
                            <p>
                                Bridge the gap between academic innovation and commercial opportunity.
                            </p>
                        </div>

                        <div className="why-card">
                            <svg style={{ color: "#00bfff", width: "38px", height: "38px" }} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-globe h-8 w-8 text-accent" data-lov-id="src/components/WhyNexusSectionNew.tsx:54:16" data-lov-name="benefit.icon" data-component-path="src/components/WhyNexusSectionNew.tsx" data-component-line="54" data-component-file="WhyNexusSectionNew.tsx" data-component-name="benefit.icon" data-component-content="%7B%7D"><circle cx="12" cy="12" r="10"></circle><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"></path><path d="M2 12h20"></path></svg>
                            <h3>Global <br /> Collaboration</h3>
                            <p>
                                Connect with the worldwide deep tech community across continents and
                                sectors.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Who It's For */}
            <section className="who-for">
                <div className="wf-inner">
                    <h2 className="wf-title">Who It’s For</h2>
                    <p className="wf-sub">Nexus serves the entire deep tech ecosystem</p>

                    <div className="wf-grid">
                        {/* Startups */}
                        <div className="wf-card">
                            <div className="wf-icon">
                                <svg style={{ width: "32px", height: "32px" }} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-rocket h-8 w-8 text-white" data-lov-id="src/components/WhoItsForSectionNew.tsx:68:16" data-lov-name="audience.icon" data-component-path="src/components/WhoItsForSectionNew.tsx" data-component-line="68" data-component-file="WhoItsForSectionNew.tsx" data-component-name="audience.icon" data-component-content="%7B%22className%22%3A%22h-8%20w-8%20text-white%22%7D"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"></path><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"></path><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"></path><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"></path></svg>
                            </div>
                            <h3 className="wf-card-title">Startups</h3>
                            <p className="wf-card-text">Find investors and enterprise partners</p>
                        </div>

                        {/* Investors */}
                        <div className="wf-card">
                            <div className="wf-icon teal">
                                <svg style={{ width: "32px", height: "32px" }} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-trending-up h-8 w-8 text-white" data-lov-id="src/components/WhoItsForSectionNew.tsx:68:16" data-lov-name="audience.icon" data-component-path="src/components/WhoItsForSectionNew.tsx" data-component-line="68" data-component-file="WhoItsForSectionNew.tsx" data-component-name="audience.icon" data-component-content="%7B%22className%22%3A%22h-8%20w-8%20text-white%22%7D"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"></polyline><polyline points="16 7 22 7 22 13"></polyline></svg>
                            </div>
                            <h3 className="wf-card-title">Investors</h3>
                            <p className="wf-card-text">Discover verified dealflow</p>
                        </div>

                        {/* Corporates */}
                        <div className="wf-card">
                            <div className="wf-icon">
                                <svg style={{ width: "32px", height: "32px" }} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-building2 h-8 w-8 text-white" data-lov-id="src/components/WhoItsForSectionNew.tsx:68:16" data-lov-name="audience.icon" data-component-path="src/components/WhoItsForSectionNew.tsx" data-component-line="68" data-component-file="WhoItsForSectionNew.tsx" data-component-name="audience.icon" data-component-content="%7B%22className%22%3A%22h-8%20w-8%20text-white%22%7D"><path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"></path><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"></path><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"></path><path d="M10 6h4"></path><path d="M10 10h4"></path><path d="M10 14h4"></path><path d="M10 18h4"></path></svg>
                            </div>
                            <h3 className="wf-card-title">Corporates</h3>
                            <p className="wf-card-text">Post innovation challenges</p>
                        </div>

                        {/* Academia */}
                        <div className="wf-card">
                            <div className="wf-icon teal">
                                <svg style={{ width: "32px", height: "32px" }} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-graduation-cap h-8 w-8 text-white" data-lov-id="src/components/WhoItsForSectionNew.tsx:68:16" data-lov-name="audience.icon" data-component-path="src/components/WhoItsForSectionNew.tsx" data-component-line="68" data-component-file="WhoItsForSectionNew.tsx" data-component-name="audience.icon" data-component-content="%7B%22className%22%3A%22h-8%20w-8%20text-white%22%7D"><path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"></path><path d="M22 10v6"></path><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"></path></svg>
                            </div>
                            <h3 className="wf-card-title">Academia</h3>
                            <p className="wf-card-text">Showcase your research</p>
                        </div>

                        {/* Hubs */}
                        <div className="wf-card">
                            <div className="wf-icon">
                                <svg style={{ width: "32px", height: "32px" }} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-globe h-8 w-8 text-white" data-lov-id="src/components/WhoItsForSectionNew.tsx:68:16" data-lov-name="audience.icon" data-component-path="src/components/WhoItsForSectionNew.tsx" data-component-line="68" data-component-file="WhoItsForSectionNew.tsx" data-component-name="audience.icon" data-component-content="%7B%22className%22%3A%22h-8%20w-8%20text-white%22%7D"><circle cx="12" cy="12" r="10"></circle><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"></path><path d="M2 12h20"></path></svg>
                            </div>
                            <h3 className="wf-card-title">Hubs</h3>
                            <p className="wf-card-text">Collaborate <br /> globally</p>
                        </div>
                    </div>
                </div>
            </section>



            <section className="trusted">
                <div className="trusted-inner">
                    <h2 className="trusted-title">Trusted by Industry Leaders</h2>
                    <p className="trusted-sub">
                        Join the world’s leading organizations building the future of deep tech
                    </p>

                    {/* <ul className="trusted-grid" aria-label="Partner names">
                        <li className="trusted-card">
                            <div className="trusted-card-inner">
                                <img style={{width:"100px",height:"45px"}} src={imb} alt="Mitsui" />
                            </div>
                        </li>
                        <li className="trusted-card">
                            <div className="trusted-card-inner">
                                <img style={{width:"80px",height:"100px"}} src={mitsui} alt="Mitsui" />
                            </div>
                        </li>
                        <li className="trusted-card">
                            <div className="trusted-card-inner">
                                <img style={{width:"120px",height:"50px"}} src={qoro} alt="Mitsui" /></div>
                        </li>
                        <li className="trusted-card">
                            <div className="trusted-card-inner">
                                <img style={{width:"170px",height:"100px"}} src={jpmorgan} alt="Mitsui" /></div>
                        </li>
                        <li className="trusted-card">
                            <div className="trusted-card-inner">
                                <img style={{width:"100px",height:"50px"}} src={vtt} alt="Mitsui" /></div>
                        </li>
                        <li className="trusted-card">
                            <div className="trusted-card-inner">
                                <img style={{width:"120px",height:"40px"}} src={sparrow} alt="Mitsui" /></div>
                        </li>
                        <li className="trusted-card"><div className="trusted-card-inner">
                            <img style={{width:"100px",height:"30px"}} src={qolabs} alt="Mitsui" /></div></li>
                    </ul> */}
                </div>
            </section>


            {/* Powered By GQI Section */}
            <section className="powered-by">
                <div className="pb-inner">
                    <div className="pb-icon">
                        <svg style={{ width: "40px", height: "40px" }} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-shield-check h-10 w-10 text-white" data-lov-id="src/components/PoweredByGQISection.tsx:14:14" data-lov-name="ShieldCheck" data-component-path="src/components/PoweredByGQISection.tsx" data-component-line="14" data-component-file="PoweredByGQISection.tsx" data-component-name="ShieldCheck" data-component-content="%7B%22className%22%3A%22h-10%20w-10%20text-white%22%7D"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"></path><path d="m9 12 2 2 4-4"></path></svg>
                    </div>

                    <h2 className="pb-title">
                        Powered by <br /> Global Quantum Intelligence
                    </h2>

                    <p className="pb-text">
                        Ensuring trusted, expert-verified insights across the quantum and deep tech <br /> ecosystem.
                        Every connection, every profile, every claim is validated by industry experts.
                    </p>

                    <div className="pb-note">
                        <span className="pb-dot"></span>
                        Trusted by leading institutions worldwide
                    </div>
                </div>
            </section>


            <section className="jm">
                {/* decorative dots — purely visual */}
                <span className="jm-dot jm-dot--purple" style={{ top: 170, left: "9%" }} />
                <span className="jm-dot jm-dot--blue" style={{ top: 255, right: "12%" }} />
                <span className="jm-dot jm-dot--blue" style={{ bottom: 120, right: "18%" }} />
                <span className="jm-dot jm-dot--purple" style={{ bottom: 90, left: "20%" }} />

                <div className="jm-inner">
                    <div className="jm-title-wrap">

                        {/* <img className="jm-sparkle jm-sparkle--left" src={sparkleLeft} alt="" /> */}

                        <h2 className="jm-title">Join the Movement</h2>

                        {/* <img className="jm-sparkle jm-sparkle--right" src={sparkleRight} alt="" /> */}

                    </div>

                    <p className="jm-sub">
                        Be part of the global ecosystem that's shaping the future of deep tech<br />
                        and quantum innovation. Connect, collaborate, and accelerate your impact.
                    </p>

                    <div className="jm-cta">
                        <button
                            className="jm-btn jm-btn-primary"
                            onClick={() => nav("/startup-onboarding")}
                        >
                            Join as a Startup
                            <span className="jm-arrow">→</span>
                        </button>

                        <button
                            className="jm-btn jm-btn-dark"
                            onClick={() => nav("/investor-onboarding")}
                        >
                            Join as an Investor
                        </button>
                    </div>

                    <div className="jm-pill">
                        <span className="jm-pill-dot" />
                        Join 25+ ecosystem players already building the future
                    </div>
                </div>
            </section>











































            {/*  How It Works Section */}
            {/* <section className="hiw">
                <div className="hiw-wrap">
                    <h2 className="hiw-title">How It Works</h2>
                    <p className="hiw-sub">
                        Three simple steps to find your perfect match in the quantum ecosystem
                    </p>

                    <div className="hiw-grid">
                        <div className="hiw-card">
                            <div className="hiw-icon">
                                <svg viewBox="0 0 24 24">
                                    <path fill="currentColor" d="M12 12a5 5 0 1 0-5-5 5 5 0 0 0 5 5zm0 2c-4.33 0-8 2.17-8 5v1h16v-1c0-2.83-3.67-5-8-5z" />
                                </svg>
                            </div>
                            <h3 className="hiw-card-title">Create your profile</h3>
                            <p className="hiw-card-text">Tell us who you are and what you're looking for.</p>
                        </div>

                        <div className="hiw-card">
                            <div className="hiw-icon">
                                <svg viewBox="0 0 24 24">
                                    <path fill="currentColor" d="M15.5 14h-.79l-.28-.27A6.5 6.5 0 1 0 14 15.5l.27.28v.79L20 22l2-2-5.5-5.5zM10 14a4 4 0 1 1 4-4 4 4 0 0 1-4 4z" />
                                </svg>
                            </div>
                            <h3 className="hiw-card-title">Get matched instantly</h3>
                            <p className="hiw-card-text">Nexus filters based on your focus and needs.</p>
                        </div>

                        <div className="hiw-card">
                            <div className="hiw-icon">
                                <svg viewBox="0 0 24 24">
                                    <path fill="currentColor" d="M20 2H4a2 2 0 0 0-2 2v14l4-4h14a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2z" />
                                </svg>
                            </div>
                            <h3 className="hiw-card-title">Start connecting</h3>
                            <p className="hiw-card-text">Secure intros and start real conversations.</p>
                        </div>
                    </div>

                    <div className="hiw-notice">
                        <span>Information on Nexus is authenticated before being listed</span>
                        <span className="hiw-check">✔</span>
                    </div>
                </div>
            </section> */}



        </>
    );
}
