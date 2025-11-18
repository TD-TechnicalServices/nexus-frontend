import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
// import "./Form.css";
import { useInvestorFormData } from "../../../context/InvestorFormContext.jsx";
import { useAuth } from "../../../context/AuthContext.jsx";
import basicInfoIcon from "../../../assets/components/form/icons/Basic Information Icon.png";
import uploadIcon from "../../../assets/components/form/icons/Upload.png";
import { getRegions, getCountries, getCities } from "../../constants/geography.js";
import useScrollToTop from "../../../hooks/useScrollToTop.js";

/* ---------- Reusable Top Bar ---------- */
function OnboardTopBar({
  title = "Investor Onboarding",
  stepText = "Step 1 of 8",
  percent = 10,
}) {
  const pct = Math.max(0, Math.min(100, percent));
  return (
    <div className="ob-top">
      <div className="ob-top-row">
        <div className="ob-title">{title}</div>
        <div className="ob-step">{stepText}</div>
      </div>

      <div className="ob-progress">
        <div className="ob-progress-bar">
          <div className="ob-progress-fill" style={{ width: `${pct}%` }} />
          <div className="ob-progress-label">{pct}% Complete</div>
        </div>
      </div>
    </div>
  );
}

/* ---------- Page ---------- */
export default function BasicInformation() {
  const navigate = useNavigate();
  const { data, setBasicInformation } = useInvestorFormData();
  const { basicInformation } = data;
  const { user } = useAuth();
  useScrollToTop();

  // compact line uploader
  const [logoErr, setLogoErr] = useState("");
  const fileRef = useRef(null);
  const dropRef = useRef(null);

  const handleChange = (field, limit = null) => (e) => {
    const { value } = e.target;
    setBasicInformation({ [field]: limit ? value.slice(0, limit) : value });
  };

  const acceptLogo = (f) => {
    if (!f) return;
    const ok =
      f.type === "image/png" ||
      f.type === "image/jpeg" ||
      f.name.toLowerCase().endsWith(".png") ||
      f.name.toLowerCase().endsWith(".jpg") ||
      f.name.toLowerCase().endsWith(".jpeg");

    if (!ok) {
      setBasicInformation({ logoFile: null });
      setLogoErr("PNG or JPEG only (max 5MB).");
      return;
    }
    if (f.size > 5 * 1024 * 1024) {
      setBasicInformation({ logoFile: null });
      setLogoErr("Max size 5MB.");
      return;
    }
    setLogoErr("");
    setBasicInformation({ logoFile: f });
  };

  const onFilePick = (e) => acceptLogo(e.target.files?.[0]);

  const onDragOver = (e) => {
    e.preventDefault();
    dropRef.current?.classList.add("bi2-drop--hover");
  };
  const onDragLeave = () => dropRef.current?.classList.remove("bi2-drop--hover");
  const onDrop = (e) => {
    e.preventDefault();
    dropRef.current?.classList.remove("bi2-drop--hover");
    acceptLogo(e.dataTransfer.files?.[0]);
  };

  const onPrev = () => navigate("/investor-onboarding");
  const onNext = (e) => {
    e.preventDefault();
    navigate("/investor-technology-sector");
  };

  const logo = basicInformation.logoFile;
  const logoUrl = basicInformation.logoUrl;

  useEffect(() => {
    if (!user) return;

    const metadata = user.user_metadata ?? {};
    const defaultFirstName = metadata.first_name ?? metadata.firstName ?? metadata.given_name ?? metadata.givenName ?? "";
    const defaultLastName = metadata.last_name ?? metadata.lastName ?? metadata.family_name ?? metadata.familyName ?? "";
    const defaultEmail = user.email ?? metadata.email ?? "";

    const updates = {};
    if (!basicInformation.firstName && defaultFirstName) updates.firstName = defaultFirstName;
    if (!basicInformation.lastName && defaultLastName) updates.lastName = defaultLastName;
    if (!basicInformation.email && defaultEmail) updates.email = defaultEmail;

    if (Object.keys(updates).length > 0) {
      setBasicInformation(updates);
    }
  }, [user, basicInformation.firstName, basicInformation.lastName, basicInformation.email, setBasicInformation]);

  const regionOptions = getRegions();
  const activeRegion = regionOptions.includes(basicInformation.region)
    ? basicInformation.region
    : regionOptions[0] ?? "";

  const countryOptions = getCountries(activeRegion);
  const activeCountry = countryOptions.includes(basicInformation.country)
    ? basicInformation.country
    : countryOptions[0] ?? "";

  const cityOptions = getCities(activeRegion, activeCountry);
  const activeCity = cityOptions.includes(basicInformation.city)
    ? basicInformation.city
    : cityOptions[0] ?? "";

  useEffect(() => {
    const next = {};
    if (activeRegion && activeRegion !== basicInformation.region) next.region = activeRegion;
    if (activeCountry && activeCountry !== basicInformation.country) next.country = activeCountry;
    if (activeCity !== basicInformation.city) next.city = activeCity;
    if (!activeCity && basicInformation.city) next.city = "";
    if (Object.keys(next).length > 0) {
      setBasicInformation(next);
    }
  }, [activeRegion, activeCountry, activeCity, basicInformation.region, basicInformation.country, basicInformation.city, setBasicInformation]);

  const handleRegionChange = (event) => {
    const nextRegion = event.target.value;
    const [nextCountry = ""] = getCountries(nextRegion);
    const [nextCity = ""] = getCities(nextRegion, nextCountry);
    setBasicInformation({ region: nextRegion, country: nextCountry, city: nextCity });
  };

  const handleCountryChange = (event) => {
    const nextCountry = event.target.value;
    const [nextCity = ""] = getCities(activeRegion, nextCountry);
    setBasicInformation({ country: nextCountry, city: nextCity });
  };

  const handleCityChange = (event) => {
    setBasicInformation({ city: event.target.value });
  };

  return (
    <>
      <OnboardTopBar stepText="Step 1 of 8" percent={12.5} />

      <section className="obf-wrap">
        {/* CARD */}
        <div style={{ background: "#0C0E13" }} className="obf-card bi2-card">
          {/* Icon + Title (CENTERED) */}
          <div className="bi2-head">
            <img
              className="bi2-head-icon"
              src={basicInfoIcon}
              style={{ width: "72px", height: "72px" }}
            />
            <h1 className="bi2-title">Basic Information</h1>
            <p className="bi2-sub">
              Tell us about your startup’s fundamental details
            </p>
          </div>

          {/* FORM */}
          <form style={{ marginTop: "50px" }} id="obfForm" className="bi2-form" onSubmit={onNext}>
            {/* First row: two columns */}
            <div className="bi2-row2">
              <div className="bi2-field">
                <label style={{ maxWidth: "100%" }} className="bi2-label">First Name *</label>
                <input style={{ background: "#000000", maxWidth: "100%" }}
                  className="bi2-input"
                  placeholder=""
                  value={basicInformation.firstName}
                  onChange={handleChange("firstName")}
                />
              </div>

              <div className="bi2-field">
                <label className="bi2-label">Last Name *</label>
                <input style={{ background: "#000000" }}
                  className="bi2-input"
                  placeholder=""
                  value={basicInformation.lastName}
                  onChange={handleChange("lastName")}
                />
              </div>
            </div>

            {/* Email full width */}
            <div className="bi2-field">
              <label className="bi2-label">Email Address *</label>
              <input style={{ background: "#000000" }}
                className="bi2-input"
                type="email"
                placeholder=""
                value={basicInformation.email}
                onChange={handleChange("email")}
              />
            </div>

            <div className="obf-field">
              <label className="obf-label">Investor Type</label>
              <div className="bi-pill-toggle">
                {[
                  { label: "Individual", value: "Individual" },
                  { label: "Organization / Firm", value: "Organization / Firm" },
                ].map((option) => (
                  <button style={{ background: "#000000" }}
                    key={option.value}
                    type="button"
                    className={`bi-toggle-pill ${basicInformation.investorType === option.value ? "is-selected" : ""
                      }`}
                    onClick={() => setBasicInformation({ investorType: option.value })}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            <style>{`/* ===== Pill Toggle Styling (Equal Width + Border Select) ===== */
.bi-pill-toggle {
  display: flex;
  gap: 12px;
  margin-top: 12px;
}

.bi-toggle-pill {
  flex: 1; /* 👈 Equal width buttons */
  padding: 12px 0; /* 👈 Height thodi bari but slim look */
  border-radius: 10px;
  border: 2px solid rgba(138, 92, 255, 0.4);
  background: transparent; /* 👈 No fill background */
  color: #d8d9e0;
  font-size: 15px;
  font-weight: 600;
  letter-spacing: 0.3px;
  cursor: pointer;
  transition: all 0.25s ease;
}

/* Hover effect */
.bi-toggle-pill:hover {
  border-color: #8a5cff;
  color: #fff;
  box-shadow: 0 0 6px rgba(138, 92, 255, 0.5);
  transform: translateY(-1px);
}

/* Selected state = only border highlight */
.bi-toggle-pill.is-selected {
  background: transparent;  /* 👈 no background */
  border: 2px solid #8a5cff;
  color: #fff;
  font-weight: 700;
  box-shadow: 0 0 8px rgba(138, 92, 255, 0.6);
}

/* Active (click) state */
.bi-toggle-pill:active {
  transform: scale(0.97);
}

/* Responsive tweak */
@media (max-width: 480px) {
  .bi-toggle-pill {
    font-size: 14px;
    padding: 12px 0;
  }
}

`}</style>

            {/* Section label */}
            <div className="bi2-section">Company Details</div>

            {/* Startup name full width */}
            <div className="bi2-field">
              <label className="bi2-label">Investor Name *</label>
              <input style={{ background: "#000000" }}
                className="bi2-input"
                placeholder=""
                value={basicInformation.investorName}
                onChange={handleChange("investorName")}
              />
            </div>

            {/* Compact line uploader (drag & drop or click) */}
            <div className="bi2-field">
              <label className="bi2-label">Investor Logo (Optional)</label>

              <div
                ref={dropRef}
                className="bi2-drop"
                role="button"
                tabIndex={0}
                onDragOver={onDragOver}
                onDragLeave={onDragLeave}
                onDrop={onDrop}
                onClick={() => fileRef.current?.click()}
                onKeyDown={(e) => e.key === "Enter" && fileRef.current?.click()}
                aria-label="Upload your logo (PNG or JPEG)"
              >
                <span className="bi2-drop-ic" aria-hidden="true">
                  <img style={{ width: "20px", height: "20px" }} src={uploadIcon} />
                </span>
                <span className="bi2-drop-text">
                  Click here or drag and drop your PNG/JPEG (max 5MB)
                </span>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/png,image/jpeg"
                  onChange={onFilePick}
                  hidden
                />
              </div>

              {/* selected file / error */}
              {logo && (
                <div className="bi2-file-ok">
                  Selected: <strong>{logo.name}</strong>
                </div>
              )}
              {!logo && logoUrl && (
                <div className="bi2-file-ok">
                  Current logo on file:
                  <div style={{ marginTop: "8px" }}>
                    <img
                      src={logoUrl}
                      alt="Existing investor logo"
                      style={{ width: "96px", height: "96px", objectFit: "contain", background: "#0c0e13", borderRadius: "16px", padding: "8px", border: "1px solid #1f1f26" }}
                    />
                  </div>
                </div>
              )}
              {logoErr && <div className="bi2-file-err">{logoErr}</div>}
            </div>

            <div className="bi2-field">
              <label className="bi2-label">One Line Intro</label>
              <input style={{ background: "#000000" }}
                className="bi2-input"
                placeholder="Short intro about your startup…"
                value={basicInformation.intro}
                maxLength={200}
                onChange={handleChange("intro", 200)}
              />
            </div>

            <div className="bi2-field">
              <label className="bi2-label">Profile Overview</label>
              <textarea
                className="bi2-input bi2-textarea"
                placeholder="Share a brief overview for potential partners."
                value={basicInformation.profileOverview}
                maxLength={500}
                onChange={handleChange("profileOverview", 500)}
                style={{ background: "#000000" }}
              ></textarea>
              <div className="bi2-hint">Up to 500 characters.</div>
            </div>

            <div className="bi2-field bi2-row">
              <div className="bi2-field">
                <label className="bi2-label">Year Founded *</label>
                <input style={{ background: "#000000" }}
                  className="bi2-input"
                  inputMode="numeric"
                  placeholder="2025"
                  value={basicInformation.yearFounded}
                  onChange={handleChange("yearFounded")}
                />
              </div>

              <div style={{ marginTop: "25px" }} className="bi2-field">
                <label className="bi2-label">Website URL *</label>
                <input style={{ background: "#000000" }}
                  className="bi2-input"
                  placeholder="Your website or portfolio link"
                  value={basicInformation.website}
                  onChange={handleChange("website")}
                />
              </div>
            </div>

            {/* Region / Country / City — stacked like the screenshot */}
            <div className="bi2-field">
              <label className="bi2-label">Headquarter Region *</label>
              <div className="bi2-selectWrap">
                <select style={{ background: "#000000" }} className="bi2-select" value={activeRegion} onChange={handleRegionChange}>
                  {regionOptions.map((region) => (
                    <option key={region} value={region}>
                      {region}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="bi2-field">
              <label className="bi2-label">Headquarter Country *</label>
              <div className="bi2-selectWrap">
                <select style={{ background: "#000000" }} className="bi2-select" value={activeCountry} onChange={handleCountryChange}>
                  {countryOptions.map((country) => (
                    <option key={country} value={country}>
                      {country}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="bi2-field">
              <label className="bi2-label">Headquarter City *</label>
              <div className="bi2-selectWrap">
                <select style={{ background: "#000000" }} className="bi2-select" value={activeCity} onChange={handleCityChange}>
                  {cityOptions.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            {/* ACTIONS */}
            <div className="obf-actions">
              <button style={{ background: "#000000", marginLeft: "-300px", height: "45px" }}
                type="button"
                className="obf-btn obf-btn-ghost"
                onClick={onPrev}
              >
                Previous
              </button>
              <button style={{ background: "#6B26D9", marginRight: "-300px", height: "45px" }} type="submit" form="obfForm" className="obf-btn obf-btn-primary">
                Next
              </button>
            </div>
          </form>
        </div>


      </section>
    </>
  );
}
