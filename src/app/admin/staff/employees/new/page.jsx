import EmployeeForm from "@/features/staff/components/EmployeeForm";
import { loadDesignationsListDropdown } from "@/features/staff/service";
import React from "react";

const NewEmployee = async () => {
  const designationList = await loadDesignationsListDropdown();
  return <EmployeeForm designationList={designationList} />;
};

export default NewEmployee;
