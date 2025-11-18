import React, { useState } from "react";
import "../UserDashboard/Userdashboard.css";

export default function Login() {
    const [remember, setRemember] = useState(false);

    const onSubmit = (e) => {
        e.preventDefault();
        alert("Logged in (demo)");
    };

    return (
        <main className="login-wrap">
            <section className="login-card">
                <div className="login-head">
                    <h1>Welcome Back to Nexus</h1>
                    <p>Log in to access the quantum ecosystem.</p>
                </div>

                {/* centered & narrow like mock */}
                <form className="login-form" onSubmit={onSubmit}>
                    <label className="lf-label">
                        <span>User Name or Email Address</span>
                        <input defaultValue="" />
                    </label>

                    <label className="lf-label">
                        <span>Password</span>
                        <input type="password" defaultValue="••••••••••••" />
                    </label>

                    <div className="lf-row">
                        <label className="lf-remember">
                            <input
                                type="checkbox"
                                checked={remember}
                                onChange={(e) => setRemember(e.target.checked)}
                            />
                            <i className="switch" />
                            Remember me
                        </label>

                        <a href="#" className="lf-forgot">
                            Forget your password
                        </a>
                    </div>

                    <button className="btn-primary" type="submit">Log In</button>

                    <div className="lf-divider">Or Continue With</div>

                    <button className="btn-ghost" type="button">
                        Continue with LinkedIn
                    </button>
                    <button className="btn-ghost" type="button">
                        Continue with Google
                    </button>
                </form>
            </section>
        </main>
    );
}
