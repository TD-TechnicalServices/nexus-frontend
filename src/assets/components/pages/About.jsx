import React from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext.jsx";
// import "./About.css";
// import teamImage from "../../../assets/about-image/Andre.jpg";
// import andreImage from "../../../assets/about-image/Andre.png";
import andreImage from "../../../assets/about-image/Andre.jpg";
import connorImage from "../../../assets/about-image/Connor.jpeg";
// // import teamImage from "../../../assets/about-image/Team2.png";    

export default function About() {
    const navigate = useNavigate();
    const { isAuthenticated } = useAuth();

    const handleStartupClick = () => {
        if (isAuthenticated) {
            navigate("/startup-onboarding");
            return;
        }
        navigate("/signup");
    };

    const handleInvestorClick = () => {
        if (isAuthenticated) {
            navigate("/investor-onboarding");
            return;
        }
        navigate("/signup");
    };

    return (
        <>
            {/* ===== TOP (ABOUT / WHO WE ARE / GQI / MISSION) ===== */}
            <section className="hero-top">
                <div className="hero-top-inner">
                    {/* pill */}
                    <div className="ht-pill">
                        <span className="ht-pill-dot" />
                        Powered by Global Quantum Intelligence
                    </div>

                    {/* title */}
                    <h1 className="ht-title">
                        The Verified Global Hub for
                        <br />
                        <span>Quantum & Deep Tech</span>
                    </h1>

                    {/* subtitle */}
                    <p className="ht-sub">
                        Connecting startups with investors through expert-validated insights
                        and strategic matchmaking.
                    </p>

                    {/* CTAs */}
                    <div className="ht-actions">
                        <button type="button" className="ht-btn ht-btn-primary" onClick={handleStartupClick}>
                            Join as a Startup <span className="ht-arrow">→</span>
                        </button>
                        <button type="button" className="ht-btn ht-btn-ghost" onClick={handleInvestorClick}>
                            Join as an Investor
                        </button>
                    </div>
                </div>

                {/* soft background glows */}
                <div className="ht-glow ht-glow-a" />
                <div className="ht-glow ht-glow-b" />
                <div className="ht-glow ht-glow-c" />
            </section>

            <section className="wwa">
                <div className="wwa-inner">
                    <h2 className="wwa-title">Who We Are</h2>

                    <div className="wwa-card">
                        <p className="wwa-lead">
                            Nexus is a verified platform built to connect deeptech and quantum startups with
                            global investors. Powered by Global Quantum Intelligence, we bring trust, data,
                            and expert validation into an industry that has long lacked visibility and coordination.
                            Our mission is simple: accelerate investment and commercial adoption by connecting
                            the right founders to the right capital—early, globally, and at scale.
                        </p>

                        <div className="wwa-features">
                            {/* Feature 1 */}
                            <div className="wwa-item">
                                <div className="wwa-icon">
                                    {/* replace with your PNG/SVG */}
                                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="hsl(263 70% 50%)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-circle-check h-6 w-6 text-primary" data-lov-id="src/pages/AboutUs.tsx:109:18" data-lov-name="CheckCircle2" data-component-path="src/pages/AboutUs.tsx" data-component-line="109" data-component-file="AboutUs.tsx" data-component-name="CheckCircle2" data-component-content="%7B%22className%22%3A%22h-6%20w-6%20text-primary%22%7D"><circle cx="12" cy="12" r="10"></circle><path d="m9 12 2 2 4-4"></path></svg>
                                </div>
                                <div className="wwa-text">
                                    <div className="wwa-item-title">Verified Startup Profiles</div>
                                    <div className="wwa-item-sub">Expert-validated companies you can trust</div>
                                </div>
                            </div>

                            {/* Feature 2 */}
                            <div className="wwa-item">
                                <div className="wwa-icon">
                                    {/* replace with your PNG/SVG */}
                                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="hsl(263 70% 50%)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-target h-6 w-6 text-primary" data-lov-id="src/pages/AboutUs.tsx:119:18" data-lov-name="Target" data-component-path="src/pages/AboutUs.tsx" data-component-line="119" data-component-file="AboutUs.tsx" data-component-name="Target" data-component-content="%7B%22className%22%3A%22h-6%20w-6%20text-primary%22%7D"><circle cx="12" cy="12" r="10"></circle><circle cx="12" cy="12" r="6"></circle><circle cx="12" cy="12" r="2"></circle></svg>
                                </div>
                                <div className="wwa-text">
                                    <div className="wwa-item-title">Investor-Ready Insights</div>
                                    <div className="wwa-item-sub">Due diligence that saves you time</div>
                                </div>
                            </div>

                            {/* Feature 3 */}
                            <div className="wwa-item">
                                <div className="wwa-icon">
                                    {/* replace with your PNG/SVG */}
                                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="hsl(263 70% 50%)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-globe h-6 w-6 text-primary" data-lov-id="src/pages/AboutUs.tsx:129:18" data-lov-name="Globe" data-component-path="src/pages/AboutUs.tsx" data-component-line="129" data-component-file="AboutUs.tsx" data-component-name="Globe" data-component-content="%7B%22className%22%3A%22h-6%20w-6%20text-primary%22%7D"><circle cx="12" cy="12" r="10"></circle><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"></path><path d="M2 12h20"></path></svg>
                                </div>
                                <div className="wwa-text">
                                    <div className="wwa-item-title">Global Connectivity</div>
                                    <div className="wwa-item-sub">Access to international networks</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <section className="wwe">
                <div className="wwe-inner">
                    {/* Title */}
                    <h2 className="wwe-title">Why We Exist</h2>

                    {/* Problem pill */}
                    <div className="wwe-problem">
                        <p>
                            Deeptech and quantum founders struggle to find strategic capital. Investors
                            can't easily discover validated early-stage ventures. The ecosystem is
                            fragmented, and deal flow is inefficient.
                        </p>
                    </div>

                    {/* Solution line */}
                    <p className="wwe-solution">
                        Nexus solves this by providing a trusted hub where startups, investors, and industry
                        leaders meet, match, and scale—<span className="wwe-underline">with expert verification at the core.</span>
                    </p>

                    {/* Three items */}
                    <div className="wwe-grid">
                        {/* 1 */}
                        <article className="wwe-feature">
                            <div className="wwe-badge">
                                {/* Put your icon here (PNG/SVG). No extra backgrounds are applied. */}
                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-circle-check h-8 w-8 text-primary" data-lov-id="src/pages/AboutUs.tsx:164:18" data-lov-name="CheckCircle2" data-component-path="src/pages/AboutUs.tsx" data-component-line="164" data-component-file="AboutUs.tsx" data-component-name="CheckCircle2" data-component-content="%7B%22className%22%3A%22h-8%20w-8%20text-primary%22%7D"><circle cx="12" cy="12" r="10"></circle><path d="m9 12 2 2 4-4"></path></svg>
                            </div>
                            <h3 className="wwe-h3">Verified Startup Profiles</h3>
                            <p className="wwe-sub">
                                Every company validated by industry experts
                            </p>
                        </article>

                        {/* 2 */}
                        <article className="wwe-feature">
                            <div className="wwe-badge">
                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-zap h-8 w-8 text-primary" data-lov-id="src/pages/AboutUs.tsx:174:18" data-lov-name="Zap" data-component-path="src/pages/AboutUs.tsx" data-component-line="174" data-component-file="AboutUs.tsx" data-component-name="Zap" data-component-content="%7B%22className%22%3A%22h-8%20w-8%20text-primary%22%7D"><path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"></path></svg>
                            </div>
                            <h3 className="wwe-h3">Investor-Ready Insights</h3>
                            <p className="wwe-sub">
                                Due diligence and data that accelerates decisions
                            </p>
                        </article>

                        {/* 3 */}
                        <article className="wwe-feature">
                            <div className="wwe-badge">
                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-globe h-8 w-8 text-primary" data-lov-id="src/pages/AboutUs.tsx:184:18" data-lov-name="Globe" data-component-path="src/pages/AboutUs.tsx" data-component-line="184" data-component-file="AboutUs.tsx" data-component-name="Globe" data-component-content="%7B%22className%22%3A%22h-8%20w-8%20text-primary%22%7D"><circle cx="12" cy="12" r="10"></circle><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"></path><path d="M2 12h20"></path></svg>
                            </div>
                            <h3 className="wwe-h3">Global Connectivity</h3>
                            <p className="wwe-sub">
                                International network spanning 32+ countries
                            </p>
                        </article>
                    </div>
                </div>
            </section>


            <section className="edgeX">
                <div className="edgeX-inner">
                    <h2 className="edgeX-title">Our Edge</h2>

                    {/* Top row cards */}
                    <div className="edgeX-grid">
                        {/* Card 1 */}
                        <article className="edgeX-card edgeX-card--purple">
                            <div className="edgeX-icon">
                                {/* PNG? Replace svg with <img src="..." alt="" /> */}
                                <svg viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="currentColor" strokeWidth="2">
                                    <circle cx="12" cy="12" r="10" />
                                    <path d="M2 12h20" />
                                    <path d="M12 2a15.3 15.3 0 0 1 0 20" />
                                    <path d="M12 22a15.3 15.3 0 0 1 0-20" />
                                </svg>
                            </div>
                            <div className="edgeX-big">32+</div>
                            <div className="edgeX-sub">Countries in our global<br />network</div>
                        </article>

                        {/* Card 2 */}
                        <article className="edgeX-card edgeX-card--teal">
                            <div className="edgeX-icon">
                                <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-shield h-12 w-12 text-accent mx-auto mb-4" data-lov-id="src/pages/AboutUs.tsx:210:16" data-lov-name="Shield" data-component-path="src/pages/AboutUs.tsx" data-component-line="210" data-component-file="AboutUs.tsx" data-component-name="Shield" data-component-content="%7B%22className%22%3A%22h-12%20w-12%20text-accent%20mx-auto%20mb-4%22%7D"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"></path></svg>
                            </div>
                            <div className="edgeX-big">Expert</div>
                            <div className="edgeX-sub">Verification through GQI</div>
                        </article>

                        {/* Card 3 */}
                        <article className="edgeX-card edgeX-card--purple">
                            <div className="edgeX-icon">
                                <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-rocket h-12 w-12 text-primary mx-auto mb-4" data-lov-id="src/pages/AboutUs.tsx:218:16" data-lov-name="Rocket" data-component-path="src/pages/AboutUs.tsx" data-component-line="218" data-component-file="AboutUs.tsx" data-component-name="Rocket" data-component-content="%7B%22className%22%3A%22h-12%20w-12%20text-primary%20mx-auto%20mb-4%22%7D"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"></path><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"></path><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"></path><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"></path></svg>
                            </div>
                            <div className="edgeX-big">Early</div>
                            <div className="edgeX-sub">Access to emerging<br />startups</div>
                        </article>

                        {/* Card 4 */}
                        <article className="edgeX-card edgeX-card--teal">
                            <div className="edgeX-icon">
                                <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-users-round h-12 w-12 text-accent mx-auto mb-4" data-lov-id="src/pages/AboutUs.tsx:226:16" data-lov-name="Users2" data-component-path="src/pages/AboutUs.tsx" data-component-line="226" data-component-file="AboutUs.tsx" data-component-name="Users2" data-component-content="%7B%22className%22%3A%22h-12%20w-12%20text-accent%20mx-auto%20mb-4%22%7D"><path d="M18 21a8 8 0 0 0-16 0"></path><circle cx="10" cy="8" r="5"></circle><path d="M22 20c0-3.37-2-6.5-4-8a5 5 0 0 0-.45-8.3"></path></svg>
                            </div>
                            <div className="edgeX-big">Live</div>
                            <div className="edgeX-sub">Investor-startup matching</div>
                        </article>
                    </div>

                    {/* Phase panel (centered, exact width) */}
                    <div className="phaseX-wrap">
                        <div className="phaseX">
                            <div className="phaseX-left">
                                <div className="phaseX-icon">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-target h-8 w-8 text-primary" data-lov-id="src/pages/AboutUs.tsx:241:16" data-lov-name="Target" data-component-path="src/pages/AboutUs.tsx" data-component-line="241" data-component-file="AboutUs.tsx" data-component-name="Target" data-component-content="%7B%22className%22%3A%22h-8%20w-8%20text-primary%22%7D"><circle cx="12" cy="12" r="10"></circle><circle cx="12" cy="12" r="6"></circle><circle cx="12" cy="12" r="2"></circle></svg>
                                </div>
                            </div>

                            <div className="phaseX-body">
                                <h3 className="phaseX-title">Phase 1: Startup–Investor Matching</h3>
                                <p className="phaseX-desc">
                                    Our initial launch focuses on verified startup profiles and investor matching.
                                    Future phases will include corporate challenges, academic discovery, and ecosystem hubs.
                                </p>

                                <div className="phaseX-divider" />

                                <div className="phaseX-points">
                                    <span className="ppx"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="hsl(195 100% 50%)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-circle-check h-5 w-5 text-accent flex-shrink-0" data-lov-id="src/pages/AboutUs.tsx:255:18" data-lov-name="CheckCircle2" data-component-path="src/pages/AboutUs.tsx" data-component-line="255" data-component-file="AboutUs.tsx" data-component-name="CheckCircle2" data-component-content="%7B%22className%22%3A%22h-5%20w-5%20text-accent%20flex-shrink-0%22%7D"><circle cx="12" cy="12" r="10"></circle><path d="m9 12 2 2 4-4"></path></svg> Verified startup profiles</span>
                                    <span className="ppx"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="hsl(195 100% 50%)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-circle-check h-5 w-5 text-accent flex-shrink-0" data-lov-id="src/pages/AboutUs.tsx:255:18" data-lov-name="CheckCircle2" data-component-path="src/pages/AboutUs.tsx" data-component-line="255" data-component-file="AboutUs.tsx" data-component-name="CheckCircle2" data-component-content="%7B%22className%22%3A%22h-5%20w-5%20text-accent%20flex-shrink-0%22%7D"><circle cx="12" cy="12" r="10"></circle><path d="m9 12 2 2 4-4"></path></svg> Strategic investor matching</span>
                                    <span className="ppx"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="hsl(195 100% 50%)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-circle-check h-5 w-5 text-accent flex-shrink-0" data-lov-id="src/pages/AboutUs.tsx:255:18" data-lov-name="CheckCircle2" data-component-path="src/pages/AboutUs.tsx" data-component-line="255" data-component-file="AboutUs.tsx" data-component-name="CheckCircle2" data-component-content="%7B%22className%22%3A%22h-5%20w-5%20text-accent%20flex-shrink-0%22%7D"><circle cx="12" cy="12" r="10"></circle><path d="m9 12 2 2 4-4"></path></svg> Expert due diligence</span>
                                </div>
                            </div>
                        </div>
                    </div>

                </div>
            </section>


            <section className="foundersX">
                <div className="foundersX-inner">
                    <h2 className="foundersX-title">Founders</h2>

                    <div className="foundersX-grid">
                        {/* André */}
                        <article className="founder-card">
                            <div className="founder-avatar">
                                <img src={andreImage} alt="André König" loading="lazy" />
                            </div>

                            <h3 className="founder-name">André König</h3>
                            <div className="founder-role">Co-Founder</div>

                            <p className="founder-bio">
                                André is a published author, speaker and expert on DeepTech with 30 years of
                                Fortune 500, investing and startup experience. He is the CEO of Global Quantum
                                Intelligence, the premier market &amp; business intelligence provider in Quantum
                                Tech, and Chairman of OneQuantum, the leading Quantum Tech community globally with
                                15K+ members. He studied Quantum Computing at MIT certificates and holds an MBA in
                                Economics from the University of Chicago Booth School of Business as well as a
                                Masters in Business from ICN School of Management. He speaks English, German, French
                                and poor Italian, has competed in national sailing championships and pursues special
                                forces combat training.
                            </p>
                        </article>

                        {/* Connor */}
                        <article className="founder-card">
                            <div className="founder-avatar">
                                <img src={connorImage} alt="Connor Teague" loading="lazy" />
                            </div>

                            <h3 className="founder-name">Connor Teague</h3>
                            <div className="founder-role">Founder & CEO</div>

                            <p className="founder-bio">
                                Connor Teague is a recognized expert in the field of quantum computing, renowned
                                for his expertise in strategic partnerships and ecosystem development. With a
                                passion for driving innovation, Connor plays a pivotal role in connecting key
                                stakeholders within the quantum community. With a proven track record of fostering
                                collaboration between investors and deeptech founders, Connor bridges the gap
                                between capital and commercial innovation, driving early stage growth and adoption
                                across the industry. Connor holds a Masters degree in Business Management from UCL.
                            </p>
                        </article>
                    </div>
                </div>
            </section>


            <section className="ctaJoin">
                <div className="ctaJoin-inner">
                    <h2 className="ctaJoin-title">Join Us / Get Involved</h2>

                    <p className="ctaJoin-sub">
                        Be part of the verified platform connecting quantum and deeptech
                        innovation with global capital.
                    </p>

                    <div className="ctaJoin-actions">
                        <button style={{ width: "220px",background:"hsl(263 70% 50%)" }} className="btn-cta btn-primary" onClick={handleStartupClick} >
                            <span>Join as a Startup</span>
                            <svg
                                className="cta-arrow"
                                width="18"
                                height="18"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                            >
                                <path d="M5 12h14" />
                                <path d="m12 5 7 7-7 7" />
                            </svg>
                        </button>

                        <button style={{ width: "203px",background:"hsl(263 70% 50%)" }} className="btn-cta btn-primary btn-secondaryTone" onClick={handleInvestorClick} >
                            Join as an Investor
                        </button>

                        {/* <button className="btn-cta btn-dark" >
                            Contact the Team
                        </button> */}
                    </div>

                    <div className="ctaJoin-pill">
                        <span className="pill-dot" />
                        Trusted by leading quantum innovators worldwide
                    </div>
                </div>
            </section>


        </>
    );
}
