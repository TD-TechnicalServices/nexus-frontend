// import React from "react";
// import { useNavigate } from "react-router-dom";
// import "./Form.css";
// import { useFormData } from "../../../context/FormDataContext.jsx";
// import {
//     TECHNOLOGY_FOCUS_CONTENT,
//     TECHNOLOGY_GROUP_LOOKUP,
// } from "../../data/technologyOptions.js";
// import TechnologyFocusPanel from "../shared/TechnologyFocusPanel.jsx";
// import technologyFocusIcon from "../../../assets/components/form/icons/Technology Focus.png";

// function OnboardTopBar({ title = "Startup Onboarding", stepText = "Step 3 of 8", percent = 37.5 }) {
//     const pct = Math.max(0, Math.min(100, percent));
//     return (
//         <div className="ob-top">
//             <div className="ob-top-row">
//                 <div className="ob-title">{title}</div>
//                 <div className="ob-step">{stepText}</div>
//             </div>
//             <div className="ob-progress">
//                 <div className="ob-progress-bar">
//                     <div className="ob-progress-fill" style={{ width: `${pct}%` }} />
//                     <div className="ob-progress-label">{pct}% Complete</div>
//                 </div>
//             </div>
//         </div>
//     );
// }

// function TechnologyFocus() {
//     const navigate = useNavigate();
//     const { data, setTechnology } = useFormData();
//     const {
//         focus = [],
//         focusGroups = {},
//         focusItems = {},
//         focusDetails = {},
//     } = data.technology;

//     const setTechState = (partial) => setTechnology(partial);

//     const toggleCategory = (categoryId) => {
//         const isSelected = focus.includes(categoryId);
//         const nextFocus = isSelected
//             ? focus.filter((id) => id !== categoryId)
//             : [...focus, categoryId];

//         const nextGroups = { ...focusGroups };
//         const nextItems = { ...focusItems };
//         const nextDetails = { ...focusDetails };

//         if (isSelected) {
//             delete nextGroups[categoryId];
//             delete nextItems[categoryId];
//             delete nextDetails[categoryId];
//         }

//         setTechState({
//             focus: nextFocus,
//             focusGroups: nextGroups,
//             focusItems: nextItems,
//             focusDetails: nextDetails,
//         });
//     };

//     const toggleGroup = (categoryId, groupId) => {
//         const groupKey = `${categoryId}:${groupId}`;
//         if (!TECHNOLOGY_GROUP_LOOKUP[groupKey]) return;

//         const categorySelected = focus.includes(categoryId);
//         const currentGroups = focusGroups[categoryId] ?? [];
//         const exists = currentGroups.includes(groupId);

//         const nextFocus = categorySelected ? [...focus] : [...focus, categoryId];

//         const nextGroups = {
//             ...focusGroups,
//         };

//         const nextItems = {
//             ...focusItems,
//         };

//         const nextDetails = {
//             ...focusDetails,
//         };

//         if (exists) {
//             const filtered = currentGroups.filter((id) => id !== groupId);
//             if (filtered.length) {
//                 nextGroups[categoryId] = filtered;
//             } else {
//                 delete nextGroups[categoryId];
//             }

//             if (nextItems[categoryId]?.[groupId]) {
//                 const groupItems = { ...nextItems[categoryId] };
//                 delete groupItems[groupId];
//                 if (Object.keys(groupItems).length) {
//                     nextItems[categoryId] = groupItems;
//                 } else {
//                     delete nextItems[categoryId];
//                 }
//             }

//             if (nextDetails[categoryId]?.[groupId]) {
//                 const categoryDetails = { ...nextDetails[categoryId] };
//                 delete categoryDetails[groupId];
//                 if (Object.keys(categoryDetails).length) {
//                     nextDetails[categoryId] = categoryDetails;
//                 } else {
//                     delete nextDetails[categoryId];
//                 }
//             }
//         } else {
//             const updatedGroups = [...currentGroups, groupId];
//             nextGroups[categoryId] = updatedGroups;
//             if (!nextItems[categoryId]) {
//                 nextItems[categoryId] = {};
//             }
//         }

//         setTechState({
//             focus: nextFocus,
//             focusGroups: nextGroups,
//             focusItems: nextItems,
//             focusDetails: nextDetails,
//         });
//     };

//     const toggleItem = (categoryId, groupId, itemId) => {
//         const groupKey = `${categoryId}:${groupId}`;
//         if (!TECHNOLOGY_GROUP_LOOKUP[groupKey]) return;

//         const ensureCategorySelected = focus.includes(categoryId)
//             ? [...focus]
//             : [...focus, categoryId];

//         const groupList = focusGroups[categoryId] ?? [];
//         const ensureGroupSelected = groupList.includes(groupId)
//             ? [...groupList]
//             : [...groupList, groupId];

//         const existingItems = focusItems[categoryId]?.[groupId] ?? [];
//         const hasItem = existingItems.includes(itemId);
//         const nextItems = {
//             ...focusItems,
//         };

//         const categoryItems = { ...(nextItems[categoryId] ?? {}) };
//         let updatedItemList;

//         if (hasItem) {
//             updatedItemList = existingItems.filter((id) => id !== itemId);
//         } else {
//             updatedItemList = [...existingItems, itemId];
//         }

//         if (updatedItemList.length) {
//             categoryItems[groupId] = updatedItemList;
//         } else {
//             delete categoryItems[groupId];
//         }

//         if (Object.keys(categoryItems).length) {
//             nextItems[categoryId] = categoryItems;
//         } else {
//             delete nextItems[categoryId];
//         }

//         const nextDetails = {
//             ...focusDetails,
//         };

//         const categoryDetails = { ...(nextDetails[categoryId] ?? {}) };
//         const groupDetails = { ...(categoryDetails[groupId] ?? {}) };

//         if (hasItem) {
//             delete groupDetails[itemId];
//         } else if (!groupDetails[itemId]) {
//             groupDetails[itemId] = [];
//         }

//         if (Object.keys(groupDetails).length) {
//             categoryDetails[groupId] = groupDetails;
//         } else {
//             delete categoryDetails[groupId];
//         }

//         if (Object.keys(categoryDetails).length) {
//             nextDetails[categoryId] = categoryDetails;
//         } else {
//             delete nextDetails[categoryId];
//         }

//         setTechState({
//             focus: ensureCategorySelected,
//             focusGroups: {
//                 ...focusGroups,
//                 [categoryId]: ensureGroupSelected,
//             },
//             focusItems: nextItems,
//             focusDetails: nextDetails,
//         });
//     };

//     const toggleDetail = (categoryId, groupId, itemId, detailId) => {
//         const categorySelected = focus.includes(categoryId);
//         const groupList = focusGroups[categoryId] ?? [];
//         const itemList = focusItems[categoryId]?.[groupId] ?? [];

//         const nextFocus = categorySelected ? [...focus] : [...focus, categoryId];
//         const ensuredGroups = groupList.includes(groupId) ? [...groupList] : [...groupList, groupId];

//         const nextItems = {
//             ...focusItems,
//         };
//         const categoryItems = { ...(nextItems[categoryId] ?? {}) };
//         const ensuredItems = itemList.includes(itemId) ? [...itemList] : [...itemList, itemId];
//         categoryItems[groupId] = ensuredItems;
//         nextItems[categoryId] = categoryItems;

//         const nextDetails = {
//             ...focusDetails,
//         };
//         const categoryDetails = { ...(nextDetails[categoryId] ?? {}) };
//         const groupDetails = { ...(categoryDetails[groupId] ?? {}) };
//         const existingDetails = groupDetails[itemId] ?? [];
//         const hasDetail = existingDetails.includes(detailId);
//         const updatedDetails = hasDetail
//             ? existingDetails.filter((id) => id !== detailId)
//             : [...existingDetails, detailId];

//         if (updatedDetails.length) {
//             groupDetails[itemId] = updatedDetails;
//         } else {
//             delete groupDetails[itemId];
//         }

//         if (Object.keys(groupDetails).length) {
//             categoryDetails[groupId] = groupDetails;
//         } else {
//             delete categoryDetails[groupId];
//         }

//         if (Object.keys(categoryDetails).length) {
//             nextDetails[categoryId] = categoryDetails;
//         } else {
//             delete nextDetails[categoryId];
//         }

//         setTechState({
//             focus: nextFocus,
//             focusGroups: {
//                 ...focusGroups,
//                 [categoryId]: ensuredGroups,
//             },
//             focusItems: nextItems,
//             focusDetails: nextDetails,
//         });
//     };

//     const onPrev = () => navigate("/technology-sector");
//     const onNext = () => navigate("/stage-funding");

//     return (
//         <>
//             <OnboardTopBar stepText="Step 3 of 8" percent={37.5} />

//             <section className="obf-wrap">
//                 <div style={{ background: "#0C0E13" }} className="obf-card tf-card tf-card-focus">
//                     <div className="bi2-head">
//                         <img
//                             className="bi2-head-icon"
//                             src={technologyFocusIcon}
//                             style={{ width: "60px", height: "60px" }}
//                         />
//                         <h1 className="bi2-title">Technology Focus</h1>
//                         <p className="bi2-sub">
//                             Select your quantum technology areas (choose all that apply)
//                         </p>
//                     </div>


//                     <div className="tf-focus-stack">
//                         {TECHNOLOGY_FOCUS_CONTENT.map((category) => (
//                             <TechnologyFocusPanel
//                                 key={category.id}
//                                 category={category}
//                                 isSelected={focus.includes(category.id)}
//                                 selectedGroups={focusGroups[category.id]}
//                                 selectedItems={focusItems[category.id]}
//                                 selectedDetails={focusDetails[category.id]}
//                                 onToggleCategory={() => toggleCategory(category.id)}
//                                 onToggleGroup={(groupId) => toggleGroup(category.id, groupId)}
//                                 onToggleItem={(groupId, itemId) => toggleItem(category.id, groupId, itemId)}
//                                 onToggleDetail={(groupId, itemId, detailId) => toggleDetail(category.id, groupId, itemId, detailId)}
//                             />
//                         ))}
//                     </div>
//                     <div style={{ gap: "890px" }} className="obf-actions-outside">
//                         <button style={{ background: "#000000" }} type="button" className="obf-btn obf-btn-ghost" onClick={onPrev}>
//                             Previous
//                         </button>
//                         <button style={{ background: "#6B26D9" }} type="button" className="obf-btn obf-btn-primary" onClick={onNext}>
//                             Next
//                         </button>
//                     </div>

//                 </div>


//             </section>
//         </>
//     );
// }

// export default TechnologyFocus;











import React from "react";
import { useNavigate } from "react-router-dom";
import "./Form.css";
import { useFormData } from "../../../context/FormDataContext.jsx";
import {
  TECHNOLOGY_FOCUS_CONTENT,
  TECHNOLOGY_GROUP_LOOKUP,
} from "../../data/technologyOptions.js";
import TechnologyFocusPanel from "../shared/TechnologyFocusPanel.jsx";
import technologyFocusIcon from "../../../assets/components/form/icons/Technology Focus.png";

/* === 8 unique icons from your /data/icons folder === */
import iconQCO from "../../data/icons/Quantum Computing (2).png";
import iconQVC from "../../data/icons/Quantum Value Chain (2).png";
import iconQSY from "../../data/icons/Quantum Systems (2).png";
import iconQAL from "../../data/icons/Quantum Algorithms (2).png";
import iconQNE from "../../data/icons/Quantum Communication (2).png";
import iconQSE from "../../data/icons/Quantum Sensing (2).png";
import iconQSA from "../../data/icons/Quantum Cryptography (2).png";
import iconQEC from "../../data/icons/Quantum Ecosystem (2).png";
import useScrollToTop from "../../../hooks/useScrollToTop.js";

/* map each category ID to its icon */
const CATEGORY_ICONS = {
  QCO: iconQCO,
  QVC: iconQVC,
  QSY: iconQSY,
  QAL: iconQAL,
  QNE: iconQNE,
  QSE: iconQSE,
  QSA: iconQSA,
  QEC: iconQEC,
};

function OnboardTopBar({ title = "Startup Onboarding", stepText = "Step 3 of 8", percent = 37.5 }) {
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

function TechnologyFocus() {
  const navigate = useNavigate();
  const { data, setTechnology } = useFormData();
  useScrollToTop();
  const {
    focus = [],
    focusGroups = {},
    focusItems = {},
    focusDetails = {},
  } = data.technology;

  const setTechState = (partial) => setTechnology(partial);

  const toggleCategory = (categoryId) => {
    const isSelected = focus.includes(categoryId);
    const nextFocus = isSelected
      ? focus.filter((id) => id !== categoryId)
      : [...focus, categoryId];

    const nextGroups = { ...focusGroups };
    const nextItems = { ...focusItems };
    const nextDetails = { ...focusDetails };

    if (isSelected) {
      delete nextGroups[categoryId];
      delete nextItems[categoryId];
      delete nextDetails[categoryId];
    }

    setTechState({
      focus: nextFocus,
      focusGroups: nextGroups,
      focusItems: nextItems,
      focusDetails: nextDetails,
    });
  };

  const toggleGroup = (categoryId, groupId) => {
    const groupKey = `${categoryId}:${groupId}`;
    if (!TECHNOLOGY_GROUP_LOOKUP[groupKey]) return;

    const categorySelected = focus.includes(categoryId);
    const currentGroups = focusGroups[categoryId] ?? [];
    const exists = currentGroups.includes(groupId);

    const nextFocus = categorySelected ? [...focus] : [...focus, categoryId];

    const nextGroups = { ...focusGroups };
    const nextItems = { ...focusItems };
    const nextDetails = { ...focusDetails };

    if (exists) {
      const filtered = currentGroups.filter((id) => id !== groupId);
      if (filtered.length) {
        nextGroups[categoryId] = filtered;
      } else {
        delete nextGroups[categoryId];
      }

      if (nextItems[categoryId]?.[groupId]) {
        const groupItems = { ...nextItems[categoryId] };
        delete groupItems[groupId];
        if (Object.keys(groupItems).length) {
          nextItems[categoryId] = groupItems;
        } else {
          delete nextItems[categoryId];
        }
      }

      if (nextDetails[categoryId]?.[groupId]) {
        const categoryDetails = { ...nextDetails[categoryId] };
        delete categoryDetails[groupId];
        if (Object.keys(categoryDetails).length) {
          nextDetails[categoryId] = categoryDetails;
        } else {
          delete nextDetails[categoryId];
        }
      }
    } else {
      const updatedGroups = [...currentGroups, groupId];
      nextGroups[categoryId] = updatedGroups;
      if (!nextItems[categoryId]) {
        nextItems[categoryId] = {};
      }
    }

    setTechState({
      focus: nextFocus,
      focusGroups: nextGroups,
      focusItems: nextItems,
      focusDetails: nextDetails,
    });
  };

  const toggleItem = (categoryId, groupId, itemId) => {
    const groupKey = `${categoryId}:${groupId}`;
    if (!TECHNOLOGY_GROUP_LOOKUP[groupKey]) return;

    const ensureCategorySelected = focus.includes(categoryId)
      ? [...focus]
      : [...focus, categoryId];

    const groupList = focusGroups[categoryId] ?? [];
    const ensureGroupSelected = groupList.includes(groupId)
      ? [...groupList]
      : [...groupList, groupId];

    const existingItems = focusItems[categoryId]?.[groupId] ?? [];
    const hasItem = existingItems.includes(itemId);
    const nextItems = { ...focusItems };

    const categoryItems = { ...(nextItems[categoryId] ?? {}) };
    let updatedItemList;

    if (hasItem) {
      updatedItemList = existingItems.filter((id) => id !== itemId);
    } else {
      updatedItemList = [...existingItems, itemId];
    }

    if (updatedItemList.length) {
      categoryItems[groupId] = updatedItemList;
    } else {
      delete categoryItems[groupId];
    }

    if (Object.keys(categoryItems).length) {
      nextItems[categoryId] = categoryItems;
    } else {
      delete nextItems[categoryId];
    }

    const nextDetails = { ...focusDetails };
    const categoryDetails = { ...(nextDetails[categoryId] ?? {}) };
    const groupDetails = { ...(categoryDetails[groupId] ?? {}) };

    if (hasItem) {
      delete groupDetails[itemId];
    } else if (!groupDetails[itemId]) {
      groupDetails[itemId] = [];
    }

    if (Object.keys(groupDetails).length) {
      categoryDetails[groupId] = groupDetails;
    } else {
      delete categoryDetails[groupId];
    }

    if (Object.keys(categoryDetails).length) {
      nextDetails[categoryId] = categoryDetails;
    } else {
      delete nextDetails[categoryId];
    }

    setTechState({
      focus: ensureCategorySelected,
      focusGroups: {
        ...focusGroups,
        [categoryId]: ensureGroupSelected,
      },
      focusItems: nextItems,
      focusDetails: nextDetails,
    });
  };

  const toggleDetail = (categoryId, groupId, itemId, detailId) => {
    const categorySelected = focus.includes(categoryId);
    const groupList = focusGroups[categoryId] ?? [];
    const itemList = focusItems[categoryId]?.[groupId] ?? [];

    const nextFocus = categorySelected ? [...focus] : [...focus, categoryId];
    const ensuredGroups = groupList.includes(groupId) ? [...groupList] : [...groupList, groupId];

    const nextItems = { ...focusItems };
    const categoryItems = { ...(nextItems[categoryId] ?? {}) };
    const ensuredItems = itemList.includes(itemId) ? [...itemList] : [...itemList, itemId];
    categoryItems[groupId] = ensuredItems;
    nextItems[categoryId] = categoryItems;

    const nextDetails = { ...focusDetails };
    const categoryDetails = { ...(nextDetails[categoryId] ?? {}) };
    const groupDetails = { ...(categoryDetails[groupId] ?? {}) };
    const existingDetails = groupDetails[itemId] ?? [];
    const hasDetail = existingDetails.includes(detailId);
    const updatedDetails = hasDetail
      ? existingDetails.filter((id) => id !== detailId)
      : [...existingDetails, detailId];

    if (updatedDetails.length) {
      groupDetails[itemId] = updatedDetails;
    } else {
      delete groupDetails[itemId];
    }

    if (Object.keys(groupDetails).length) {
      categoryDetails[groupId] = groupDetails;
    } else {
      delete categoryDetails[groupId];
    }

    if (Object.keys(categoryDetails).length) {
      nextDetails[categoryId] = categoryDetails;
    } else {
      delete nextDetails[categoryId];
    }

    setTechState({
      focus: nextFocus,
      focusGroups: {
        ...focusGroups,
        [categoryId]: ensuredGroups,
      },
      focusItems: nextItems,
      focusDetails: nextDetails,
    });
  };

  const onPrev = () => navigate("/technology-sector");
  const onNext = () => navigate("/stage-funding");

  return (
    <>
      <OnboardTopBar stepText="Step 3 of 8" percent={37.5} />

      <section className="obf-wrap">
        <div style={{ background: "#0C0E13" }} className="obf-card tf-card tf-card-focus">
          <div className="bi2-head">
            <img
              className="bi2-head-icon"
              src={technologyFocusIcon}
              style={{ width: "60px", height: "60px" }}
            />
            <h1 className="bi2-title">Technology Focus</h1>
            <p className="bi2-sub">
              Select your quantum technology areas (choose all that apply)
            </p>
          </div>

          <div className="tf-focus-stack">
            {TECHNOLOGY_FOCUS_CONTENT.map((category, idx) => (
              <TechnologyFocusPanel
                key={category.id}
                icon={CATEGORY_ICONS[category.id]}
                category={category}
                isSelected={focus.includes(category.id)}
                selectedGroups={focusGroups[category.id]}
                selectedItems={focusItems[category.id]}
                selectedDetails={focusDetails[category.id]}
                onToggleCategory={() => toggleCategory(category.id)}
                onToggleGroup={(groupId) => toggleGroup(category.id, groupId)}
                onToggleItem={(groupId, itemId) => toggleItem(category.id, groupId, itemId)}
                onToggleDetail={(groupId, itemId, detailId) => toggleDetail(category.id, groupId, itemId, detailId)}
              />
            ))}
          </div>

          <div className="team-actions">
            <button style={{ background: "#000000", height: "45px" }} type="button" className="obf-btn obf-btn-ghost" onClick={onPrev}>
              Previous
            </button>
            <button style={{ background: "#6B26D9", height: "45px" }} type="button" className="obf-btn obf-btn-primary" onClick={onNext}>
              Next
            </button>
          </div>
        </div>
      </section>
    </>
  );
}

export default TechnologyFocus;
