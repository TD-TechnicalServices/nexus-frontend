import React from "react";
import logo from "../../assets/Logo/Nexus-Logo.png";

export default function Footer() {
    return (
        <footer className="nx-footer">
            <div className="nx-footer__wrap">
                {/* Left: logo + blurb + social */}
                <div className="nx-footer__brand">
                    <a href="/" className="nx-footer__logo">
                        <img src={logo} alt="Nexus" />
                    </a>

                    <p className="nx-footer__blurb">
                        Connecting the global quantum technology ecosystem through intelligent
                        matchmaking and comprehensive data insights.
                    </p>

                    <div className="nx-footer__social">
                        <a aria-label="Twitter" href="#" className="social-btn">
                            <svg viewBox="0 0 24 24"><path fill="currentColor" d="M22 5.8c-.7.3-1.4.5-2.2.6.8-.5 1.3-1.2 1.6-2.1-.8.5-1.6.8-2.6 1a3.7 3.7 0 0 0-6.4 3.4A10.5 10.5 0 0 1 3.1 4.8a3.7 3.7 0 0 0 1.1 5 3.7 3.7 0 0 1-1.7-.5v.1c0 1.8 1.3 3.3 3 3.6-.3.1-.7.2-1.1.2-.3 0-.5 0-.8-.1.5 1.6 2 2.7 3.7 2.7A7.4 7.4 0 0 1 2 18.5 10.6 10.6 0 0 0 7.7 20c6.8 0 10.6-5.6 10.6-10.6v-.5c.8-.6 1.4-1.3 1.7-2.1Z" /></svg>
                        </a>
                        <a aria-label="LinkedIn" href="#" className="social-btn">
                            <svg viewBox="0 0 24 24"><path fill="currentColor" d="M6.9 6.7A2 2 0 1 1 7 2.8a2 2 0 0 1-.1 3.9ZM4.9 8.7h4v12h-4v-12Zm6 0h3.8v1.6h.1c.5-.9 1.8-1.9 3.7-1.9 4 0 4.8 2.6 4.8 6v6.3h-4v-5.6c0-1.4 0-3.3-2-3.3s-2.4 1.6-2.4 3.2v5.7h-4v-12Z" /></svg>
                        </a>
                        <a aria-label="GitHub" href="#" className="social-btn">
                            <svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 .5a12 12 0 0 0-3.8 23.4c.6.1.8-.2.8-.5v-2c-3.3.7-4-1.4-4-1.4-.5-1.3-1.3-1.6-1.3-1.6-1-.7.1-.7.1-.7 1.1.1 1.7 1.2 1.7 1.2 1 .1.7-2.1 2.9-2.1 0-.8.3-1.4.7-1.8-2.7-.3-5.6-1.4-5.6-6.2 0-1.3.5-2.4 1.2-3.2a4.3 4.3 0 0 1 .1-3.1s1-.3 3.3 1.2a11.4 11.4 0 0 1 6 0c2.2-1.5 3.2-1.2 3.2-1.2.4 1 .4 2 .1 3a4.5 4.5 0 0 1 1.2 3.1c0 4.8-2.9 5.9-5.6 6.2.5.4.8 1.1.8 2.2v3.2c0 .3.2.6.8.5A12 12 0 0 0 12 .5Z" /></svg>
                        </a>
                        <a aria-label="Email" href="#" className="social-btn">
                            <svg viewBox="0 0 24 24"><path fill="currentColor" d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2Zm0 4-8 5-8-5V6l8 5 8-5v2Z" /></svg>
                        </a>
                    </div>
                </div>

                {/* Link columns */}
                <div className="nx-footer__cols">
                    <div className="col">
                        <h4>PLATFORM</h4>
                        <a href="#">Startups</a>
                        <a href="#">Research</a>
                        <a href="#">Investors</a>
                        <a href="#">Use Cases</a>
                        <a href="#">Reports</a>
                        <a href="#">Experts</a>
                    </div>

                    <div className="col">
                        <h4>RESOURCES</h4>
                        <a href="#">Documentation</a>
                        <a href="#">API Reference</a>
                        <a href="#">Blog</a>
                        <a href="#">Events</a>
                        <a href="#">Webinars</a>
                    </div>

                    <div className="col">
                        <h4>COMPANY</h4>
                        <a href="#">About Us</a>
                        <a href="#">Careers</a>
                        <a href="#">Contact</a>
                        <a href="#">Privacy Policy</a>
                        <a href="#">Terms of Service</a>
                    </div>

                    <div className="col">
                        <h4>COMMUNITY</h4>
                        <a href="#">Join Slack</a>
                        <a href="#">Discussion Forums</a>
                        <a href="#">Newsletter</a>
                        <a href="#">Partner Program</a>
                    </div>
                </div>
            </div>

            {/* Bottom bar */}
            <div className="nx-footer__bottom">
                <div className="nx-footer__copyright">
                    © 2025 NEXUS. POWERED BY GLOBAL QUANTUM INTELLIGENCE. ALL RIGHTS RESERVED.
                </div>
                <div className="nx-footer__meta">
                    <span className="updated">LAST UPDATED: 8/11/2025</span>
                    <span className="status">System Status: Operational</span>
                </div>
            </div>
        </footer>
    );
}
