import React, { createContext, useContext, useMemo, useReducer } from "react";

const defaultState = {
  basicInformation: {
    firstName: "",
    lastName: "",
    email: "",
    startupName: "",
    intro: "",
    profileOverview: "",
    logoUrl: "",
    yearFounded: "",
    website: "",
    region: "Europe",
    country: "United Kingdom",
    city: "London",
    logoFile: null,
  },
  technology: {
    sectors: [],
    focus: [],
    modalities: [],
    tags: [],
    trl: [],
    focusGroups: {},
    focusItems: {},
    focusDetails: {},
  },
  funding: {
    currentStages: [],
    investmentStyles: [],
    revenueStatus: "current",
    raising: true,
    seekingRanges: [],
    raisedRange: "",
    investorHistory: [
      {
        name: "",
        type: "",
      },
    ],
  },
  team: {
    founders: [
      {
        name: "",
        role: "",
      },
    ],
    keyAdvisors: "",
    employeesBand: null,
  },
  collaborationGoals: [],
  verification: {
    deckFile: null,
    deckUrl: "",
  },
};

const createInitialState = () => JSON.parse(JSON.stringify(defaultState));

function formDataReducer(state, action) {
  switch (action.type) {
    case "MERGE_SECTION": {
      const { section, payload } = action;
      return {
        ...state,
        [section]: {
          ...state[section],
          ...payload,
        },
      };
    }
    case "SET_FIELD": {
      const { field, value } = action;
      return {
        ...state,
        [field]: value,
      };
    }
    case "RESET":
      return createInitialState();
    default:
      return state;
  }
}

const FormDataContext = createContext(null);

export function FormDataProvider({ children }) {
  const [state, dispatch] = useReducer(formDataReducer, undefined, createInitialState);

  const value = useMemo(
    () => ({
      data: state,
      setBasicInformation: (payload) =>
        dispatch({ type: "MERGE_SECTION", section: "basicInformation", payload }),
      setTechnology: (payload) =>
        dispatch({ type: "MERGE_SECTION", section: "technology", payload }),
      setFunding: (payload) =>
        dispatch({ type: "MERGE_SECTION", section: "funding", payload }),
      setTeam: (payload) =>
        dispatch({ type: "MERGE_SECTION", section: "team", payload }),
      setCollaborationGoals: (goals) =>
        dispatch({ type: "SET_FIELD", field: "collaborationGoals", value: goals }),
      setVerification: (payload) =>
        dispatch({ type: "MERGE_SECTION", section: "verification", payload }),
      resetForm: () => dispatch({ type: "RESET" }),
    }),
    [state]
  );

  return <FormDataContext.Provider value={value}>{children}</FormDataContext.Provider>;
}

export function useFormData() {
  const context = useContext(FormDataContext);
  if (!context) {
    throw new Error("useFormData must be used within a FormDataProvider");
  }
  return context;
}
