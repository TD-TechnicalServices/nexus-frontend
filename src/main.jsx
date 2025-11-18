import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { FormDataProvider } from "./context/FormDataContext.jsx";
import { InvestorFormProvider } from "./context/InvestorFormContext.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <FormDataProvider>
        <InvestorFormProvider>
          <App />
        </InvestorFormProvider>
      </FormDataProvider>
    </AuthProvider>
  </StrictMode>,
)
