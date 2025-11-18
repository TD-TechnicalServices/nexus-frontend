import React from "react";
import { useNavigate } from "react-router-dom";
import "../form/Form.css";


export default function InvestorPendingApproval() {
    const navigate = useNavigate();

    return (
        <>


            {/* PENDING APPROVAL PAGE */}
            <section className="pa-wrap">
                <div className="pa-card">
                    <h2 className="pa-title">Pending Approval</h2>
                    <p className="pa-sub">Your card will be posted on your profile upon approval</p>

                    {/* WHAT HAPPENS NEXT (single tinted container, two columns) */}
                    <div className="rs-notes-2">
                        <div className="rs-note">
                            <h4>What happens next?</h4>
                            <ul>
                                <li>Browse investor and Quantum company profiles</li>
                                
                            </ul>
                        </div>

                        <div className="rs-note">
                            <h4>Within 48 Hours</h4>
                            <ul>
                                <li>Profile review for Trusted Badge</li>
                              
                            </ul>
                        </div>
                    </div>

                    <button className="pa-btn" onClick={() => navigate("/profilepage")}>Enter Account</button>
                </div>
            </section>

        </>
    );
}
