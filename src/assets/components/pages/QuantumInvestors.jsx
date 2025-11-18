import React, { useEffect, useMemo, useState } from "react";
import circleLogo from "../../Logo/Nexus-Circle-Logo.png";
import { fetchDirectoryInvestors } from "../../../services/directoryApi.js";

const toList = (value) => {
  if (!value && value !== 0) return [];
  if (Array.isArray(value)) return value.filter(Boolean);
  return [value].filter(Boolean);
};

const extractLabels = (value) =>
  toList(value)
    .map((item) => (typeof item === "string" ? item : item?.label))
    .filter(Boolean);

const buildInvestorChips = (investor) => {
  const chips = [];
  const seen = new Set();
  const addChip = (value) => {
    const label = typeof value === "string" ? value.trim() : "";
    if (!label || seen.has(label.toLowerCase())) return;
    seen.add(label.toLowerCase());
    chips.push(label);
  };

  toList(investor.technology_sectors).forEach(addChip);
  extractLabels(investor.technology_focus).forEach(addChip);
  if (investor.currently_investing) {
    addChip("Currently Investing");
  }

  return chips;
};

const formatLocation = (investor) => {
  const parts = [
    investor.headquarter_city,
    investor.headquarter_country,
    investor.headquarter_region,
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

const buildProfileHref = (record) => {
  const userName = extractUsername(record);
  if (!userName) return null;
  const params = new URLSearchParams({ source: "directory" });
  if (record.id) {
    params.set("userId", record.id);
  }
  return `/profilepage/investor/${encodeURIComponent(userName)}?${params.toString()}`;
};

export default function InvestorCard() {
  const rowStyle = {
    display: "grid",
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
    columnGap: "36px",
    rowGap: "20px",
    alignItems: "start",
  };

  const [investors, setInvestors] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);

    fetchDirectoryInvestors({ limit: 24 })
      .then(({ investors: records }) => {
        if (cancelled) return;
        setInvestors(records);
        setIsLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setInvestors([]);
        setError(err.message || "Unable to load investors.");
        setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const renderedInvestors = useMemo(() => investors.filter(Boolean), [investors]);

  return (
    <section className="inv1">
      <style>{`
        .inv1-empty {
          text-align: center;
          padding: 60px 20px;
          color: #94a3b8;
        }
        .inv1-card.loading {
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
          font-size: 12px;
          color: #e0e7ff;
          background: rgba(255,255,255,0.05);
        }
      `}</style>

      <div className="container">
        <header className="qi-head">
          <h1 className="qi-title">Quantum Investors</h1>
          <p className="qi-sub">
            Connect with VCs, corporates, and institutions investing in quantum technologies
          </p>
        </header>

        {/* <div className="qi-filters">
          <div className="qi-select">
            <select defaultValue="all">
              <option value="all">All Sectors</option>
              <option>Computing</option><option>Networking</option>
              <option>Sensing</option><option>Security</option><option>Control</option>
            </select>
          </div>
          <div className="qi-select">
            <select defaultValue="all">
              <option value="all">All Countries</option>
              <option>US</option><option>UK</option><option>DE</option>
              <option>FR</option><option>JP</option>
            </select>
          </div>
          <div className="qi-select">
            <select defaultValue="all">
              <option value="all">All TRL Levels</option>
              <option>TRL 4</option><option>TRL 5</option><option>TRL 6</option>
              <option>TRL 7</option><option>TRL 8</option>
            </select>
          </div>
          <div className="qi-select">
            <select defaultValue="all">
              <option value="all">All Matches</option>
              <option>Currently Investing</option>
              <option>Open to Pilot</option>
              <option>Corporate</option>
            </select>
          </div>
        </div> */}

        <div className="inv1-grid" style={rowStyle}>
          {isLoading && (
            <div className="inv1-wrap">
              <article className="inv1-card loading">
                <div className="inv1-top">
                  <div className="inv1-logoWrap skeleton" />
                  <div className="inv1-topRight">
                    <div className="inv1-titleRow skeleton-text" style={{ width: "70%", height: "24px" }} />
                    <div className="inv1-meta skeleton-text" style={{ width: "90%", height: "16px" }} />
                  </div>
                </div>
                <p className="inv1-blurb skeleton-text" style={{ height: "60px" }} />
              </article>
            </div>
          )}

          {!isLoading && renderedInvestors.length === 0 && (
            <div className="inv1-empty">
              {error || "No investors are published yet. Please check back soon."}
            </div>
          )}

          {renderedInvestors.map((investor) => {
            const chips = buildInvestorChips(investor).slice(0, 8);
            const location = formatLocation(investor);
            const companies = (() => {
              if (investor.startups_funded_till_date) {
                const label = String(investor.startups_funded_till_date).trim();
                if (label) return label;
              }
              const portfolios = toList(investor.preferred_startup_portfolios);
              if (portfolios.length > 0) {
                return portfolios.join(", ");
              }
              return "Portfolio size pending";
            })();
            const funding = investor.funding_amount || "Capital range pending";
            const oneLineIntro = (investor.one_line_intro || "").trim();
            const profileHref = buildProfileHref(investor);
            const isApproved = Boolean(investor.adminApproved);

            return (
              <div className="inv1-wrap" key={investor.id}>
                <article className="inv1-card">
                  {/* <button className="inv1-fab inv1-fab-top" title="Save / Add">+</button>
                  <button className="inv1-fab inv1-fab-bottom" title="Info">i</button> */}

                  <header className="inv1-top">
                    <div className="inv1-logoWrap">
                      <img
                        src={investor.logo_url || circleLogo}
                        alt={`${investor.investor_name || "Investor"} logo`}
                        className="inv1-logoImg"
                      />
                    </div>

                    <div className="inv1-topRight">
                      <div className="inv1-titleRow">
                        <h2 className="inv1-title">{investor.investor_name || "Quantum Investor"}</h2>
                        {isApproved && <span className="inv1-verified" title="Verified">✓</span>}
                      </div>

                      <div className="inv1-meta">
                        <span className="inv1-metaItem">
                          <svg viewBox="0 0 24 24" className="i">
                            <path d="M12 21s7-6.2 7-11a7 7 0 10-14 0c0 4.8 7 11 7 11z" fill="none" stroke="currentColor" strokeWidth="1.6" />
                          </svg>
                          {location}
                        </span>
                        <span className="inv1-metaItem">
                          <svg viewBox="0 0 24 24" className="i">
                            <path d="M4 4h16v14H4zM8 4v14M16 4v14" fill="none" stroke="currentColor" strokeWidth="1.6" />
                          </svg>
                          {companies}
                        </span>
                        <span className="inv1-metaItem">
                          <svg viewBox="0 0 24 24" className="i">
                            <path d="M4 12h16M6 8h12M6 16h12" fill="none" stroke="currentColor" strokeWidth="1.6" />
                          </svg>
                          {funding}
                        </span>
                      </div>
                    </div>
                  </header>

                  <p className="inv1-blurb">{oneLineIntro}</p>

                  <div className="inv1-chips rs-chips">
                    {chips.map((chip, idx) => (
                      <span key={`${investor.id}-chip-${idx}`} className="rs-chip">
                        {chip}
                      </span>
                    ))}
                  </div>

                  {/* <div className="inv1-team">
                    <span className="inv1-teamCheck">✓</span>
                    {investor.technology_differentiation ||
                      investor.technology_use_cases ||
                      "Investment thesis will be published after review"}
                  </div> */}

                  <div className="inv1-actions">
                    {profileHref ? (
                      <a
                        className="inv1-btn"
                        href={profileHref}
                        target="_blank"
                        rel="noreferrer noopener"
                      >
                        Explore Profile
                      </a>
                    ) : (
                      <button className="inv1-btn" disabled>
                        Explore Profile
                      </button>
                    )}
                  </div>
                </article>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
