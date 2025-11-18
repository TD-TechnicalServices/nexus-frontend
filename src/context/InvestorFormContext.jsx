import React, { createContext, useContext, useMemo, useReducer } from "react";

const defaultState = {
  basicInformation: {
    firstName: "",
    lastName: "",
    email: "",
    investorType: "Individual",
    investorName: "",
    intro: "",
    profileOverview: "",
    yearFounded: "",
    website: "",
    region: "Europe",
    country: "United Kingdom",
    city: "London",
    logoFile: null,
    logoUrl: "",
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
  investment: {
    stages: [],
    styles: [],
    revenueStatuses: [],
    currentlyInvesting: true,
    fundingAmount: "",
    startupsFunded: "",
  },
  team: {
    preferredFounders: [],
    preferredEmployees: [],
  },
  collaborationGoals: [],
  verification: {
    onePagerFile: null,
    onePagerUrl: "",
  },
};

const createInitialState = () => JSON.parse(JSON.stringify(defaultState));

function investorReducer(state, action) {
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

const InvestorFormContext = createContext(null);

export function InvestorFormProvider({ children }) {
  const [state, dispatch] = useReducer(investorReducer, undefined, createInitialState);

  const value = useMemo(
    () => ({
      data: state,
      setBasicInformation: (payload) =>
        dispatch({ type: "MERGE_SECTION", section: "basicInformation", payload }),
      setTechnology: (payload) =>
        dispatch({ type: "MERGE_SECTION", section: "technology", payload }),
      setInvestment: (payload) =>
        dispatch({ type: "MERGE_SECTION", section: "investment", payload }),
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

  return (
    <InvestorFormContext.Provider value={value}>
      {children}
    </InvestorFormContext.Provider>
  );
}

export function useInvestorFormData() {
  const context = useContext(InvestorFormContext);
  if (!context) {
    throw new Error("useInvestorFormData must be used within an InvestorFormProvider");
  }
  return context;
}
