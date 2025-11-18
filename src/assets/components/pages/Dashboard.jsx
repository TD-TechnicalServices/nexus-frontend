import React, { useEffect, useState } from "react";
import { popAuthMessage } from "../../../services/authSession.js";
import { useAuth } from "../../../context/AuthContext.jsx";

export default function Dashboard() {
    const { user } = useAuth();
    const [message, setMessage] = useState(null);

    useEffect(() => {
        const flash = popAuthMessage();
        if (flash) {
            setMessage(flash);
        }
    }, []);

    const displayName = user?.user_metadata?.first_name || user?.user_metadata?.firstName || user?.email || "there";

    return (
        <section className="dashboard-wrap">
            <div className="dashboard-card">
                <h1>Welcome back, {displayName}!</h1>
                <p>You are now inside the protected dashboard area.</p>
                {message && <p className="dashboard-flash">{message}</p>}
                <p style={{ marginTop: "24px", fontSize: "0.95rem", color: "#cfd1d8" }}>
                    This is a placeholder dashboard. Replace it with your actual content when ready.
                </p>
            </div>
        </section>
    );
}
