import React, { useEffect, useMemo, useState } from "react";
import logo from "../../Logo/Nexus-Circle-Logo.png"; // circle logo
import { fetchDirectoryStartups } from "../../../services/directoryApi.js";

const toList = (value) => {
    if (!value && value !== 0) return [];
    if (Array.isArray(value)) return value.filter(Boolean);
    return [value].filter(Boolean);
};

const extractLabels = (value) =>
    toList(value)
        .map((item) => (typeof item === "string" ? item : item?.label))
        .filter(Boolean);

const buildStartupChips = (startup) => {
    const chips = [];
    const seen = new Set();
    const addChip = (value) => {
        const label = typeof value === "string" ? value.trim() : "";
        if (!label || seen.has(label.toLowerCase())) return;
        seen.add(label.toLowerCase());
        chips.push(label);
    };

    toList(startup.technology_sectors).forEach(addChip);
    extractLabels(startup.technology_focus).forEach(addChip);
    if (startup.currently_raising) {
        addChip("Currently Raising");
    }

    return chips;
};

const formatLocation = (startup) => {
    const parts = [
        startup.headquarter_city,
        startup.headquarter_country,
        startup.headquarter_region,
    ].filter(Boolean);
    return parts.join(", ") || "Location coming soon";
};

const extractUsername = (record = {}) => {
    const raw =
        record.user_name ||
        record.username ||
        record.userName ||
        record?.user?.user_name ||
        record?.user?.username ||
        record?.user?.userName ||
        record?.auth?.user_name ||
        record?.auth?.username ||
        record?.auth?.userName ||
        "";
    return typeof raw === "string" ? raw.trim() : "";
};

const buildProfileHref = (type, record) => {
    const userName = extractUsername(record);
    if (!userName) return null;
    const params = new URLSearchParams({ source: "directory" });
    if (record.id) {
        params.set("userId", record.id);
    }
    return `/profilepage/${type}/${encodeURIComponent(userName)}?${params.toString()}`;
};

export default function QuantumStartups() {
    const [startups, setStartups] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        let cancelled = false;
        setIsLoading(true);
        setError(null);

        fetchDirectoryStartups({ limit: 24 })
            .then(({ startups: records }) => {
                if (cancelled) return;
                setStartups(records);
                setIsLoading(false);
            })
            .catch((err) => {
                if (cancelled) return;
                setError(err.message || "Unable to load startups.");
                setStartups([]);
                setIsLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, []);

    const renderedStartups = useMemo(() => startups.filter(Boolean), [startups]);

    return (
        <section className="qs">
            {/* Inline CSS as requested */}
            <style>{`
        .qs-empty {
          text-align: center;
          padding: 60px 20px;
          color: #94a3b8;
        }
        .qs-card.loading {
          opacity: 0.5;
        }
        .rs-chips {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-top: 10px;
        }
        .rs-chip {
          display: inline-flex;
          align-items: center;
          padding: 4px 12px;
          border-radius: 999px;
          border: 1px solid rgba(255,255,255,0.3);
          font-size: 10px;
          color: #e0e7ff;
          background: rgba(255,255,255,0.05);
        }
      `}</style>

            <div className="container">
                <header className="qs-head">
                    <h1 className="qs-title">Quantum Startups</h1>
                    <p className="qs-sub">
                        Discover verified quantum companies ready for collaboration and investment
                    </p>
                </header>

                {/* <div className="qs-filters">
                    <div className="qs-select">
                        <select defaultValue="all">
                            <option value="all">All Sectors</option>
                            <option>Computing</option><option>Networking</option><option>Sensing</option>
                            <option>Security</option><option>Control</option>
                        </select>
                    </div>
                    <div className="qs-select">
                        <select defaultValue="all">
                            <option value="all">All Countries</option>
                            <option>UK</option><option>USA</option><option>DE</option><option>FR</option><option>JP</option>
                        </select>
                    </div>
                    <div className="qs-select">
                        <select defaultValue="all">
                            <option value="all">All TRL Levels</option>
                            <option>TRL 4</option><option>TRL 5</option><option>TRL 6</option>
                            <option>TRL 7</option><option>TRL 8</option>
                        </select>
                    </div>
                    <div className="qs-select">
                        <select defaultValue="all">
                            <option value="all">All Matches</option>
                            <option>Open to Pilot</option><option>Corporate</option><option>Seeking Funding</option>
                        </select>
                    </div>
                </div> */}

                <div className="qs-grid">
                    {isLoading && (
                        <article className="qs-card loading">
                            <div className="qs-card-main">
                                <div className="qs-top">
                                    <div className="qs-logoWrap skeleton" />
                                    <div className="qs-titleBlock">
                                        <div className="qs-name skeleton-text" style={{ width: "60%" }} />
                                        <div className="qs-meta skeleton-text" style={{ width: "80%", height: "16px" }} />
                                    </div>
                                </div>
                                <p className="qs-blurb skeleton-text" style={{ height: "60px" }} />
                            </div>
                        </article>
                    )}

                    {!isLoading && renderedStartups.length === 0 && (
                        <div className="qs-empty">
                            {error || "No startups are published yet. Please check back soon."}
                        </div>
                    )}

                    {renderedStartups.map((startup) => {
                        const chips = buildStartupChips(startup).slice(0, 8);
                        const location = formatLocation(startup);
                        const employees =
                            startup.number_of_employees || startup.preferred_num_employees || "Team size pending";
                        const funding = startup.funding_raised_till_date || "n/a";
                        const oneLineIntro = (startup.one_line_intro || "").trim();
                        const profileHref = buildProfileHref("startup", startup);
                        const isApproved = Boolean(startup.adminApproved);

                        return (
                            <article key={startup.id} className="qs-card">
                                <div className="qs-card-main">
                                    <div className="qs-top">
                                        <div className="qs-logoWrap">
                                            <img
                                                src={startup.logo_url || logo}
                                                alt={`${startup.startup_name || "Startup"} logo`}
                                                className="qs-logoImg"
                                            />
                                        </div>

                                        <div className="qs-titleBlock">
                                            <h3 className="qs-name">
                                                {startup.startup_name || "Quantum Startup"}
                                                {isApproved && (
                                                    <svg style={{ marginTop: "0px", marginLeft: "-2px" }} xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 13 13" fill="none"><path d="M11.6849 7.22265C11.7585 6.85046 12.2285 6.50802 12.2285 6.11426C12.2285 5.7205 11.7585 5.37806 11.6849 5.00587C11.609 4.62239 11.9108 4.12661 11.7645 3.77382C11.6156 3.41483 11.0503 3.27832 10.8366 2.95922C10.6214 2.63773 10.7103 2.06344 10.4377 1.79081C10.1651 1.51819 9.59079 1.60713 9.26929 1.39189C8.9502 1.17827 8.81368 0.612872 8.45469 0.463981C8.10191 0.317728 7.60613 0.619487 7.22265 0.543609C6.85046 0.469969 6.50802 0 6.11426 0C5.7205 0 5.37806 0.469983 5.00587 0.543609C4.62239 0.619487 4.12662 0.317742 3.77382 0.463981C3.41483 0.612886 3.27832 1.17827 2.95922 1.39189C2.63775 1.60714 2.06344 1.51819 1.79081 1.79081C1.51819 2.06343 1.60713 2.63773 1.39189 2.95922C1.17827 3.27832 0.612872 3.41483 0.463981 3.77382C0.317728 4.12661 0.619487 4.62239 0.543609 5.00587C0.469969 5.37805 0 5.7205 0 6.11426C0 6.50802 0.469983 6.85046 0.543609 7.22265C0.619487 7.60613 0.317742 8.10189 0.463981 8.45469C0.612886 8.81368 1.17827 8.9502 1.39189 9.26929C1.60714 9.59079 1.51819 10.1651 1.79081 10.4377C2.06343 10.7103 2.63773 10.6214 2.95922 10.8366C3.27832 11.0503 3.41483 11.6156 3.77382 11.7645C4.12661 11.9108 4.62239 11.609 5.00587 11.6849C5.37805 11.7585 5.7205 12.2285 6.11426 12.2285C6.50802 12.2285 6.85046 11.7585 7.22265 11.6849C7.60613 11.609 8.10189 11.9108 8.45469 11.7645C8.81368 11.6156 8.9502 11.0503 9.26929 10.8366C9.59077 10.6214 10.1651 10.7103 10.4377 10.4377C10.7103 10.1651 10.6214 9.59079 10.8366 9.26929C11.0503 8.9502 11.6156 8.81368 11.7645 8.45469C11.9108 8.10189 11.609 7.60612 11.6849 7.22265ZM6.11426 10.6243C3.62344 10.6243 1.60422 8.60508 1.60422 6.11426C1.60422 3.62344 3.62344 1.60422 6.11426 1.60422C8.60508 1.60422 10.6243 3.62344 10.6243 6.11426C10.6243 8.60508 8.60508 10.6243 6.11426 10.6243Z" fill="#00BFFF"></path><path d="M5.60132 8.25566C5.44458 8.25566 5.28783 8.19586 5.16824 8.07627L3.71553 6.62356C3.47633 6.38438 3.47633 5.99658 3.71553 5.75738C3.95471 5.51818 4.34253 5.51818 4.58171 5.75738L5.60132 6.77699L7.64717 4.73116C7.88635 4.49196 8.27417 4.49196 8.51335 4.73116C8.75254 4.97034 8.75254 5.35814 8.51335 5.59734L6.03442 8.07627C5.91483 8.19586 5.75807 8.25566 5.60132 8.25566Z" fill="#00BFFF"></path></svg>
                                                )}
                                            </h3>

                                            <div className="qs-meta">
                                                <span className="qs-metaItem">
                                                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 32 29" fill="none"><path fill-rule="evenodd" clip-rule="evenodd" d="M16 2.71875C8.8203 2.71875 3 7.9934 3 14.5C3 21.0066 8.8203 26.2812 16 26.2812C23.1797 26.2812 29 21.0066 29 14.5C29 7.9934 23.1797 2.71875 16 2.71875ZM11.3958 5.44384C7.62022 7.02295 5 10.4842 5 14.5C5 20.0056 9.92487 24.4688 16 24.4688C21.7521 24.4688 26.473 20.4676 26.9588 15.3689L26.3443 14.812C26.1163 14.6053 25.9265 14.3668 25.7823 14.1054L24.3422 11.4952C24.1739 11.1901 23.7252 11.1241 23.459 11.3653C23.1757 11.622 22.7612 11.7194 22.376 11.6197L20.6788 11.1802C20.0342 11.0133 19.3653 11.3635 19.2027 11.9528C19.0812 12.3934 19.2784 12.8557 19.6953 13.1076L20.4776 13.5802C21.2652 14.0561 21.3756 15.0659 20.7062 15.6725L20.4394 15.9143C20.1581 16.1693 20 16.515 20 16.8756V17.372C20 17.8647 19.8523 18.3482 19.5725 18.7707L17.8197 21.4182C17.3112 22.1863 16.3953 22.6562 15.4069 22.6562C14.6299 22.6562 14 22.0854 14 21.3813V19.9657C14 18.854 13.2532 17.8543 12.1142 17.4414L11.242 17.1252C9.93303 16.6507 9.16524 15.4142 9.39701 14.154L9.40639 14.1029C9.46827 13.7665 9.59945 13.4436 9.7931 13.1511L9.91231 12.971C10.5646 11.9858 11.8299 11.4785 13.0731 11.7039L14.6436 11.9885C15.4098 12.1274 16.1654 11.7099 16.3801 11.029L16.658 10.1473C16.8563 9.51829 16.5322 8.85051 15.8866 8.55796L15 8.15625L14.8787 8.2662C14.3161 8.77606 13.553 9.0625 12.7574 9.0625H12.5162C12.1857 9.0625 11.868 9.18218 11.6343 9.39395C11.2563 9.73648 10.6776 9.82263 10.1995 9.606C9.55247 9.31282 9.31781 8.58253 9.68998 8.02039L11.3958 5.44384Z" fill="#6B2BD8"></path></svg>
                                                    {location}
                                                </span>
                                                <span className="qs-metaItem">
                                                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 31 28" fill="none"><path fill-rule="evenodd" clip-rule="evenodd" d="M10.6563 7.875C10.6563 5.45875 12.8249 3.5 15.5 3.5C18.1751 3.5 20.3438 5.45875 20.3438 7.875C20.3438 10.2912 18.1751 12.25 15.5 12.25C12.8249 12.25 10.6563 10.2912 10.6563 7.875Z" fill="#6B2BD8"></path><path fill-rule="evenodd" clip-rule="evenodd" d="M20.3438 11.375C20.3438 9.442 22.0786 7.875 24.2188 7.875C26.3589 7.875 28.0938 9.442 28.0938 11.375C28.0938 13.308 26.3589 14.875 24.2188 14.875C22.0786 14.875 20.3438 13.308 20.3438 11.375Z" fill="#6B2BD8"></path><path fill-rule="evenodd" clip-rule="evenodd" d="M2.90625 11.375C2.90625 9.442 4.64115 7.875 6.78125 7.875C8.92135 7.875 10.6563 9.442 10.6563 11.375C10.6563 13.308 8.92135 14.875 6.78125 14.875C4.64115 14.875 2.90625 13.308 2.90625 11.375Z" fill="#6B2BD8"></path><path fill-rule="evenodd" clip-rule="evenodd" d="M8.15024 17.6371C9.69762 15.4518 12.4108 14 15.5 14C18.5896 14 21.3031 15.4522 22.8503 17.6379C23.92 19.149 24.3828 20.9711 24.1658 22.7476C24.1318 23.0252 23.9532 23.2715 23.685 23.4105C21.273 24.6606 18.4774 25.375 15.5 25.375C12.5226 25.375 9.72701 24.6606 7.31503 23.4105C7.04681 23.2715 6.86818 23.0252 6.83425 22.7476C6.61712 20.9707 7.08015 19.1483 8.15024 17.6371Z" fill="#6B2BD8"></path><path d="M6.56462 16.6293C6.54906 16.6509 6.5336 16.6725 6.51824 16.6942C5.27118 18.4554 4.70048 20.5528 4.87567 22.6205C4.09028 22.5128 3.32823 22.3394 2.5968 22.1068L2.44832 22.0595C2.17744 21.9734 1.98817 21.7512 1.96539 21.4926L1.9529 21.3509C1.94269 21.235 1.9375 21.1179 1.9375 21C1.9375 18.6493 3.99002 16.7316 6.56462 16.6293Z" fill="#6B2BD8"></path><path d="M26.1248 22.6204C26.2999 20.5532 25.7295 18.4562 24.4829 16.6952C24.4673 16.6732 24.4516 16.6512 24.4359 16.6293C27.0102 16.7319 29.0625 18.6495 29.0625 21C29.0625 21.1179 29.0573 21.235 29.0471 21.3509L29.0346 21.4926C29.0118 21.7512 28.8226 21.9734 28.5517 22.0595L28.4032 22.1068C27.6719 22.3394 26.91 22.5127 26.1248 22.6204Z" fill="#6B2BD8"></path></svg>
                                                    {employees}
                                                </span>
                                                <span className="qs-metaItem">
                                                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 30 27" fill="none"><path fill-rule="evenodd" clip-rule="evenodd" d="M19.0233 7.05137C19.2089 6.61633 19.7511 6.39904 20.2345 6.56603L27.6611 9.13175C27.8932 9.21195 28.0805 9.37185 28.1816 9.57628C28.2827 9.78071 28.2895 10.0129 28.2004 10.2218L25.3496 16.9058C25.164 17.3408 24.6217 17.5581 24.1384 17.3911C23.655 17.2241 23.4135 16.7361 23.5991 16.301L25.6388 11.5188L24.2807 12.063C21.2141 13.2918 18.8785 15.3852 17.4678 17.8832C17.3318 18.1241 17.0757 18.2918 16.7792 18.3342C16.4826 18.3766 16.1815 18.2886 15.9691 18.0976L11.249 13.8495L3.47444 20.8466C3.10832 21.1761 2.51473 21.1761 2.14861 20.8466C1.78249 20.5171 1.78249 19.9828 2.14861 19.6533L10.5861 12.0596C10.7619 11.9014 11.0004 11.8125 11.249 11.8125C11.4977 11.8125 11.7361 11.9014 11.9119 12.0596L16.4194 16.1163C18.0452 13.7301 20.4628 11.7456 23.518 10.5214L24.8762 9.97718L19.5626 8.14145C19.0792 7.97446 18.8378 7.48641 19.0233 7.05137Z" fill="#6B2BD8"></path></svg>
                                                    {funding}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <p className="qs-blurb">{oneLineIntro}</p>

                                    <div className="qs-chips rs-chips">
                                        {chips.map((chip, idx) => (
                                            <span key={`${startup.id}-chip-${idx}`} className="rs-chip">{chip}</span>
                                        ))}
                                    </div>

                                    {/* <div style={{ marginLeft: "3px" }} className="qs-team">
                                        <span>
                                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 13 13" fill="none"><path d="M11.6849 7.22265C11.7585 6.85046 12.2285 6.50802 12.2285 6.11426C12.2285 5.7205 11.7585 5.37806 11.6849 5.00587C11.609 4.62239 11.9108 4.12661 11.7645 3.77382C11.6156 3.41483 11.0503 3.27832 10.8366 2.95922C10.6214 2.63773 10.7103 2.06344 10.4377 1.79081C10.1651 1.51819 9.59079 1.60713 9.26929 1.39189C8.9502 1.17827 8.81368 0.612872 8.45469 0.463981C8.10191 0.317728 7.60613 0.619487 7.22265 0.543609C6.85046 0.469969 6.50802 0 6.11426 0C5.7205 0 5.37806 0.469983 5.00587 0.543609C4.62239 0.619487 4.12662 0.317742 3.77382 0.463981C3.41483 0.612886 3.27832 1.17827 2.95922 1.39189C2.63775 1.60714 2.06344 1.51819 1.79081 1.79081C1.51819 2.06343 1.60713 2.63773 1.39189 2.95922C1.17827 3.27832 0.612872 3.41483 0.463981 3.77382C0.317728 4.12661 0.619487 4.62239 0.543609 5.00587C0.469969 5.37805 0 5.7205 0 6.11426C0 6.50802 0.469983 6.85046 0.543609 7.22265C0.619487 7.60613 0.317742 8.10189 0.463981 8.45469C0.612886 8.81368 1.17827 8.9502 1.39189 9.26929C1.60714 9.59079 1.51819 10.1651 1.79081 10.4377C2.06343 10.7103 2.63773 10.6214 2.95922 10.8366C3.27832 11.0503 3.41483 11.6156 3.77382 11.7645C4.12661 11.9108 4.62239 11.609 5.00587 11.6849C5.37805 11.7585 5.7205 12.2285 6.11426 12.2285C6.50802 12.2285 6.85046 11.7585 7.22265 11.6849C7.60613 11.609 8.10189 11.9108 8.45469 11.7645C8.81368 11.6156 8.9502 11.0503 9.26929 10.8366C9.59077 10.6214 10.1651 10.7103 10.4377 10.4377C10.7103 10.1651 10.6214 9.59079 10.8366 9.26929C11.0503 8.9502 11.6156 8.81368 11.7645 8.45469C11.9108 8.10189 11.609 7.60612 11.6849 7.22265ZM6.11426 10.6243C3.62344 10.6243 1.60422 8.60508 1.60422 6.11426C1.60422 3.62344 3.62344 1.60422 6.11426 1.60422C8.60508 1.60422 10.6243 3.62344 10.6243 6.11426C10.6243 8.60508 8.60508 10.6243 6.11426 10.6243Z" fill="#00BFFF"></path><path d="M5.60132 8.25566C5.44458 8.25566 5.28783 8.19586 5.16824 8.07627L3.71553 6.62356C3.47633 6.38438 3.47633 5.99658 3.71553 5.75738C3.95471 5.51818 4.34253 5.51818 4.58171 5.75738L5.60132 6.77699L7.64717 4.73116C7.88635 4.49196 8.27417 4.49196 8.51335 4.73116C8.75254 4.97034 8.75254 5.35814 8.51335 5.59734L6.03442 8.07627C5.91483 8.19586 5.75807 8.25566 5.60132 8.25566Z" fill="#00BFFF"></path></svg>
                                        </span>
                                        {startup.value_proposition || " Founder roster will be published after review"}

                                    </div> */}


                                    <div className="qs-actionsRow">
                                        {profileHref ? (
                                            <a
                                                className="qs-btn"
                                                href={profileHref}
                                                target="_blank"
                                                rel="noreferrer noopener"
                                            >
                                                Explore Profile
                                            </a>
                                        ) : (
                                            <button className="qs-btn" disabled>
                                                Explore Profile
                                            </button>
                                        )}
                                    </div>
                                </div>

                                {/* Right rail */}
                                {/* <div className="qs-rail">
                                <button className="qs-fab" title="Save / Add">+</button>
                                <button className="qs-fab" title="Info">i</button>
                            </div> */}
                            </article>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
