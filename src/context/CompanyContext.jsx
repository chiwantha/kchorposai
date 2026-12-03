"use client";
import { createContext, useContext } from "react";
import { CompanyData } from "@/constant/Company";

const CompanyContext = createContext(CompanyData);
export function CompanyProvider({ company, children }) {
  return <CompanyContext.Provider value={company}>{children}</CompanyContext.Provider>;
}
export const useCompany = () => useContext(CompanyContext);
