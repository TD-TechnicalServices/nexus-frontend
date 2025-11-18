import {
  TECHNOLOGY_FOCUS_LOOKUP,
  TECHNOLOGY_GROUP_LOOKUP,
  TECHNOLOGY_ITEM_LOOKUP,
} from "../assets/data/technologyOptions.js";

const stripCode = (label) => label?.replace(/\s*\([^)]*\)\s*$/, "") ?? "";

const slugFor = (base, label) =>
  `${base}::${(label ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")}`;

const buildDetailOptions = (itemMeta) => {
  if (!itemMeta) return [];

  if (Array.isArray(itemMeta.children) && itemMeta.children.length > 0) {
    return itemMeta.children.map((child) => {
      const label = child.label ?? child.id ?? "";
      const id = child.id ?? slugFor(itemMeta.id, label);
      return {
        id,
        label: stripCode(label),
      };
    });
  }

  if (Array.isArray(itemMeta.details) && itemMeta.details.length > 0) {
    return itemMeta.details.map((label) => ({
      id: slugFor(itemMeta.id, label),
      label: stripCode(label),
    }));
  }

  return [];
};

function createGroupList(categoryId, categoryMeta, focusGroups, focusItems, focusDetails) {
  const explicitGroups = focusGroups[categoryId] ?? [];
  const itemGroups = Object.keys(focusItems[categoryId] ?? {});
  const detailGroups = Object.keys(focusDetails[categoryId] ?? {});
  const combined = [...new Set([...explicitGroups, ...itemGroups, ...detailGroups])];

  return combined.map((groupId) => {
    const groupMeta = TECHNOLOGY_GROUP_LOOKUP[`${categoryId}:${groupId}`];
    const itemIds = focusItems[categoryId]?.[groupId] ?? [];
    const detailMap = focusDetails[categoryId]?.[groupId] ?? {};
    const combinedItemIds = [...new Set([...itemIds, ...Object.keys(detailMap)])];

    return {
      id: groupId,
      label: groupMeta?.label ?? groupId,
      categoryId,
      categoryLabel: categoryMeta?.title ?? categoryId,
      categorySummary: categoryMeta?.summary ?? "",
      items: combinedItemIds.map((itemId) => {
        const itemMeta = TECHNOLOGY_ITEM_LOOKUP[itemId];
        const detailIds = Array.isArray(detailMap[itemId])
          ? detailMap[itemId]
          : [];
        const detailOptions = buildDetailOptions(itemMeta);

        return {
          id: itemId,
          label: itemMeta?.label ?? itemId,
          groupId,
          groupLabel: groupMeta?.label ?? groupId,
          categoryId,
          categoryLabel: categoryMeta?.title ?? categoryId,
          details: detailIds.map((detailId) => {
            const matched = detailOptions.find((detail) => detail.id === detailId);
            const detailLabel = stripCode(matched?.label ?? detailId);
            return {
              id: detailId,
              label: detailLabel,
            };
          }),
        };
      }),
    };
  });
}

export function buildTechnologyFocusPayload(technology = {}) {
  const { focus = [] } = technology;

  return focus
    .map((categoryId) => {
      const categoryMeta = TECHNOLOGY_FOCUS_LOOKUP[categoryId];
      if (!categoryMeta) {
        return null;
      }
      return {
        id: categoryId,
        label: categoryMeta.title,
        summary: categoryMeta.summary,
      };
    })
    .filter(Boolean);
}

export function buildTechnologyTaxonomyPayload(technology = {}) {
  const {
    focus = [],
    focusGroups = {},
    focusItems = {},
    focusDetails = {},
  } = technology;

  return focus.map((categoryId) => {
    const categoryMeta = TECHNOLOGY_FOCUS_LOOKUP[categoryId];
    const groups = createGroupList(
      categoryId,
      categoryMeta,
      focusGroups,
      focusItems,
      focusDetails
    );

    return {
      id: categoryId,
      label: categoryMeta?.title ?? categoryId,
      summary: categoryMeta?.summary ?? "",
      groups,
    };
  });
}

export function stringifyIfPresent(value) {
  if (!value) return null;
  try {
    return JSON.stringify(value);
  } catch (err) {
    console.error("Failed to stringify technology payload", err);
    return null;
  }
}

export function buildFocusSelectionLabels(technology = {}) {
  const {
    focus = [],
    focusGroups = {},
    focusItems = {},
    focusDetails = {},
  } = technology;

  const selections = [];

  focus.forEach((categoryId) => {
    const categoryMeta = TECHNOLOGY_FOCUS_LOOKUP[categoryId];
    const categoryLabel = stripCode(categoryMeta?.title ?? categoryId);
    if (categoryLabel) selections.push(categoryLabel);

    const groupIds = new Set([
      ...(focusGroups[categoryId] ?? []),
      ...Object.keys(focusItems[categoryId] ?? {}),
      ...Object.keys(focusDetails[categoryId] ?? {}),
    ]);

    groupIds.forEach((groupId) => {
      const groupMeta = TECHNOLOGY_GROUP_LOOKUP[`${categoryId}:${groupId}`];
      const groupLabel = stripCode(groupMeta?.label ?? groupId);
      const groupPath = categoryLabel ? `${categoryLabel} › ${groupLabel}` : groupLabel;
      if (groupPath) selections.push(groupPath);

      const itemIds = new Set([
        ...(focusItems[categoryId]?.[groupId] ?? []),
        ...Object.keys(focusDetails[categoryId]?.[groupId] ?? {}),
      ]);

      itemIds.forEach((itemId) => {
        const itemMeta = TECHNOLOGY_ITEM_LOOKUP[itemId];
        const itemLabel = stripCode(itemMeta?.label ?? itemId);
        const itemPath = groupPath ? `${groupPath} › ${itemLabel}` : itemLabel;
        if (itemPath) selections.push(itemPath);

        const detailIds = focusDetails[categoryId]?.[groupId]?.[itemId] ?? [];
        if (detailIds.length > 0) {
          const detailOptions = buildDetailOptions(itemMeta);
          detailIds.forEach((detailId) => {
            const detailLabel =
              detailOptions.find((detail) => detail.id === detailId)?.label ?? detailId;
            const detailPath = itemPath
              ? `${itemPath} › ${stripCode(detailLabel)}`
              : stripCode(detailLabel);
            if (detailPath) selections.push(detailPath);
          });
        }
      });
    });
  });

  return Array.from(new Set(selections.filter(Boolean)));
}
