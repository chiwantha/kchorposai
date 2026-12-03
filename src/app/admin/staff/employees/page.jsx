import React from "react";
import FlexTable from "@/components/table/FlexTable";
import { loadEmployeeList } from "@/features/staff/service";
import { Lock } from "lucide-react";
import { format_date } from "@/lib/validation";
import { formatDateSince } from "@/lib/utils";
import TableActionBtn from "@/components/button/TableActionBtn";

const StaffEmployees = async () => {
  const colunms = [
    {
      header: "Id",
      data_name: "id",
      className: "xl:table-cell hidden",
      data_className: "",
    },
    {
      header: "Name",
      data_name: "name",
      className: "2xl:table-cell hidden",
      data_className: "",
    },
    {
      header: "Access",
      data_name: "username",
      className: "2xl:table-cell hidden",
      data_className: "",
    },
    {
      header: "Designation",
      data_name: "designation",
      className: "lg:table-cell hidden",
      data_className: "",
    },
    {
      header: "Phone",
      data_name: "phone",
      className: "",
      data_className: "",
    },
    {
      header: "Phone Alt",
      data_name: "phone_alt",
      className: "lg:table-cell hidden",
      data_className: "",
    },
    {
      header: "Email",
      data_name: "email",
      className: "lg:table-cell hidden",
      data_className: "",
    },
    {
      header: "Joined Date",
      data_name: "joined_date",
      className: "lg:table-cell hidden",
      data_className: "",
      type: "date",
    },
    {
      header: "Created By",
      data_name: "created_by",
      className: "lg:table-cell hidden",
      data_className: "",
    },
    {
      header: "Status",
      data_name: "status",
      className: "lg:table-cell hidden",
      data_className: "",
    },
  ];
  const data = await loadEmployeeList();

  const status = {
    INACTIVE: `bg-red-200 border-red-300`,
    ACTIVE: `bg-green-200 border-green-300`,
  };

  const cells = Object.fromEntries(
    data.map((employee) => [
      employee.id,
      {
        status: (
          <div className="">
            <span
              className={`rounded-xl py-1 px-3 border capitalize ${status[employee.status]}`}
            >
              {employee.status.toLowerCase()}
            </span>
          </div>
        ),
        username: employee.username ? (
          <div className="flex gap-2 flex-row flex-nowrap items-center">
            <span>{employee.username}</span>
            <TableActionBtn icon={<Lock />} />
          </div>
        ) : (
          <span>No Access</span>
        ),
        designation: (
          <div className="">
            <span
              className={`rounded-xl py-1 px-3 border capitalize 
                ${employee.designation.toUpperCase() == "ROOT" ? `border-violet-300 bg-violet-200` : "bg-amber-200 border-amber-300"}`}
            >
              {employee.designation.toLowerCase()}
            </span>
          </div>
        ),
        joined_date: (
          <div className="flex flex-row flex-nowrap gap-2 items-center">
            <span>{format_date(employee.joined_date)}</span>
            {employee.status == "ACTIVE" ? (
              <span
                className={`rounded-xl py-1 px-3 border capitalize
              border-gray-300 bg-gray-200
              `}
              >
                {formatDateSince(employee.joined_date)}
              </span>
            ) : (
              false
            )}
          </div>
        ),
      },
    ]),
  );

  return (
    <FlexTable
      cells={cells}
      colunms={colunms}
      rows={data}
      searchkeys={["name", "phone", "phone_alt", "username"]}
      tablename={`Stock View`}
      report={true}
      newButtonLink={{
        link: `/admin/staff/employees/new`,
        name: `New Employee`,
      }}
      deleteUrl={"/api/admin/staff/employees"}
      deleteTitle={"Remove Employee ?"}
      deleteMessage={"Are you Sure you wants to deactivate this employee ?"}
      action={{ view: true, edit: false, delete: true }}
    />
  );
};

export default StaffEmployees;
