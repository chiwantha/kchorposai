import React from "react";
import Table from "@/components/table/Table";
import { loadDesignationsList } from "@/features/staff/service";
import DesignationMasterForm from "@/features/staff/components/DesignationMasterForm";

export const dynamic = "force-dynamic";

const StaffDesignations = async () => {
  const data = await loadDesignationsList();

  const colunms = [
    {
      header: "Id",
      data_name: "id",
      className: "lg:table-cell hidden",
      data_className: "",
    },
    {
      header: "Designation",
      data_name: "designation",
      className: "",
      data_className: "",
    },
    {
      header: "Date ",
      data_name: "date",
      className: "lg:table-cell hidden",
      data_className: "",
    },
  ];

  return (
    <div>
      <Table
        tablename={`Designation`}
        rows={data}
        colunms={colunms}
        action={{ view: false, edit: true, delete: true }}
        form={DesignationMasterForm}
        report={true}
        form_props={true}
        searchkeys={["designation"]}
      />
    </div>
  );
};

export default StaffDesignations;
