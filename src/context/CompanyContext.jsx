"use client";
import { createContext, useContext, useEffect } from "react";
import { toast } from "react-toastify";
import { CompanyData } from "@/constant/Company";

const CompanyContext = createContext(CompanyData);
export function CompanyProvider({ company, children }) {
  useEffect(() => {
    if (company?.settingsUnavailable)
      toast.error(
        "Company settings unavailable. Printing is disabled until settings can be loaded.",
        { toastId: "company-settings-unavailable" },
      );
  }, [company?.settingsUnavailable]);
  return (
    <CompanyContext.Provider value={company}>
      {children}
    </CompanyContext.Provider>
  );
}
export const useCompany = () => useContext(CompanyContext);
