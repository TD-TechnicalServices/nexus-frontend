
// import React from "react";


// const stripCode = (label) => label?.replace(/\s*\([^)]*\)\s*$/, "") ?? "";
// const slugFor = (base, label) =>
//   `${base}::${(label ?? "")
//     .toLowerCase()
//     .replace(/[^a-z0-9]+/g, "-")
//     .replace(/(^-|-$)/g, "")}`;

// export default function TechnologyFocusPanel({
//   category,
//   isSelected,
//   selectedGroups,
//   selectedItems,
//   selectedDetails,
//   onToggleCategory,
//   onToggleGroup,
//   onToggleItem,
//   onToggleDetail,
// }) {
//   const activeGroups = selectedGroups ?? [];
//   const panelClass = "tf-focus-panel" + (isSelected ? " is-selected" : "");

//   return (
//     <div className={panelClass}>
//       <button
//         type="button"
//         className="tf-focus-category"
//         onClick={onToggleCategory}
//         aria-pressed={isSelected}
//       >
//         <span className="tf-focus-dot" aria-hidden="true" />
//         <div className="tf-focus-body">
//           <header className="tf-focus-header">
//             {/* <img style={{width:"38px",height:"38px",position:"a"}} src="src/AdminPannel/images/Profile Lock 4.png"/> */}
//             <h2 className="tf-panel-title">{stripCode(category.title)}</h2>           
//             {category.summary && <p className="tf-panel-desc">{category.summary}</p>}
//           </header>
//         </div>
//       </button>

//       {isSelected && (
//         <div className="tf-tree">
//           {category.groups.map((group) => {
//             const groupSelected = activeGroups.includes(group.id);
//             const itemSelections = selectedItems?.[group.id] ?? [];
//             const hasItems = Array.isArray(group.items) && group.items.length > 0;
//             const groupClass = "tf-tree-group" + (groupSelected ? " is-open" : "");

//             return (
//               <div key={group.id} className={groupClass}>
//                 <button
//                   type="button"
//                   className="tf-tree-group-btn"
//                   onClick={() => onToggleGroup(group.id)}
//                   aria-pressed={groupSelected}
//                 >
//                   <span className="tf-tree-label">{stripCode(group.label)}</span>
//                 </button>

//                 {hasItems && (
//                   <div className="tf-tree-items">
//                     {group.items.map((item) => {
//                       const itemSelected = itemSelections.includes(item.id);
//                       const itemClass = "tf-tree-item" + (itemSelected ? " is-selected" : "");
//                       const detailSelections =
//                         selectedDetails?.[group.id]?.[item.id] ?? [];
//                       const detailOptions = Array.isArray(item.children)
//                         ? item.children
//                         : Array.isArray(item.details)
//                           ? item.details.map((label) => ({
//                               id: slugFor(item.id, label),
//                               label,
//                             }))
//                           : [];

//                       return (
//                         <div key={item.id} className={itemClass}>
//                           <button
//                             type="button"
//                             className="tf-tree-item-btn"
//                             onClick={() => onToggleItem(group.id, item.id)}
//                             aria-pressed={itemSelected}
//                           >
//                             <span className="tf-tree-label">{stripCode(item.label)}</span>
//                           </button>

//                           {groupSelected && detailOptions.length > 0 && (
//                             <div className="tf-tree-subitems">
//                               {detailOptions.map((detail) => {
//                                 const detailId = detail.id ?? slugFor(item.id, detail.label ?? detail);
//                                 const detailLabel = stripCode(detail.label ?? detail);
//                                 const detailSelected = detailSelections.includes(detailId);

//                                 return (
//                                   <button
//                                     key={detailId}
//                                     type="button"
//                                     className={
//                                       "tf-tree-subitem-btn" +
//                                       (detailSelected ? " is-selected" : "")
//                                     }
//                                     onClick={() =>
//                                       onToggleDetail?.(group.id, item.id, detailId)
//                                     }
//                                     aria-pressed={detailSelected}
//                                   >
//                                     {detailLabel}
//                                   </button>
//                                 );
//                               })}
//                             </div>
//                           )}

//                           {groupSelected &&
//                             detailOptions.length === 0 &&
//                             Array.isArray(item.details) &&
//                             item.details.length > 0 && (
//                               <ul className="tf-tree-notes">
//                                 {item.details.map((note) => (
//                                   <li key={note}>{note}</li>
//                                 ))}
//                               </ul>
//                             )}
//                         </div>
//                       );
//                     })}
//                   </div>
//                 )}
//               </div>
//             );
//           })}
//         </div>
//       )}
//     </div>
//   );
// }





import React from "react";

const stripCode = (label) => label?.replace(/\s*\([^)]*\)\s*$/, "") ?? "";
const slugFor = (base, label) =>
  `${base}::${(label ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")}`;

export default function TechnologyFocusPanel({
  category,
  icon,                     
  isSelected,
  selectedGroups,
  selectedItems,
  selectedDetails,
  onToggleCategory,
  onToggleGroup,
  onToggleItem,
  onToggleDetail,
}) {
  const activeGroups = selectedGroups ?? [];
  const panelClass = "tf-focus-panel" + (isSelected ? " is-selected" : "");

  return (
    <div className={panelClass}>
      <button
        type="button"
        className="tf-focus-category"
        onClick={onToggleCategory}
        aria-pressed={isSelected}
      >
        <span className="tf-focus-dot" aria-hidden="true" />
        {/* NEW Icon just before the title */}
        <span className="tf-focus-icon" aria-hidden="true">
          <img style={{width:"35px",height:"35px"}} src={icon} alt="" />
        </span>

        <div className="tf-focus-body">
          <header className="tf-focus-header">
            <h2 className="tf-panel-title">{stripCode(category.title)}</h2>
            {category.summary && <p className="tf-panel-desc">{category.summary}</p>}
          </header>
        </div>
      </button>

      {isSelected && (
        <div className="tf-tree">
          {category.groups.map((group) => {
            const groupSelected = activeGroups.includes(group.id);
            const itemSelections = selectedItems?.[group.id] ?? [];
            const hasItems = Array.isArray(group.items) && group.items.length > 0;
            const groupClass = "tf-tree-group" + (groupSelected ? " is-open" : "");

            return (
              <div key={group.id} className={groupClass}>
                <button
                  type="button"
                  className="tf-tree-group-btn"
                  onClick={() => onToggleGroup(group.id)}
                  aria-pressed={groupSelected}
                >
                  <span className="tf-tree-label">{stripCode(group.label)}</span>
                </button>

                {hasItems && (
                  <div className="tf-tree-items">
                    {group.items.map((item) => {
                      const itemSelected = itemSelections.includes(item.id);
                      const itemClass = "tf-tree-item" + (itemSelected ? " is-selected" : "");
                      const detailSelections =
                        selectedDetails?.[group.id]?.[item.id] ?? [];
                      const detailOptions = Array.isArray(item.children)
                        ? item.children
                        : Array.isArray(item.details)
                          ? item.details.map((label) => ({
                            id: slugFor(item.id, label),
                            label,
                          }))
                          : [];

                      return (
                        <div key={item.id} className={itemClass}>
                          <button
                            type="button"
                            className="tf-tree-item-btn"
                            onClick={() => onToggleItem(group.id, item.id)}
                            aria-pressed={itemSelected}
                          >
                            <span className="tf-tree-label">{stripCode(item.label)}</span>
                          </button>

                          {groupSelected && detailOptions.length > 0 && (
                            <div className="tf-tree-subitems">
                              {detailOptions.map((detail) => {
                                const detailId =
                                  detail.id ?? slugFor(item.id, detail.label ?? detail);
                                const detailLabel = stripCode(detail.label ?? detail);
                                const detailSelected =
                                  detailSelections.includes(detailId);

                                return (
                                  <button
                                    key={detailId}
                                    type="button"
                                    className={
                                      "tf-tree-subitem-btn" +
                                      (detailSelected ? " is-selected" : "")
                                    }
                                    onClick={() =>
                                      onToggleDetail?.(group.id, item.id, detailId)
                                    }
                                    aria-pressed={detailSelected}
                                  >
                                    {detailLabel}
                                  </button>
                                );
                              })}
                            </div>
                          )}

                          {groupSelected &&
                            detailOptions.length === 0 &&
                            Array.isArray(item.details) &&
                            item.details.length > 0 && (
                              <ul className="tf-tree-notes">
                                {item.details.map((note) => (
                                  <li key={note}>{note}</li>
                                ))}
                              </ul>
                            )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}


