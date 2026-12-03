import Table from "@/components/table/Table";
import { load_inventory_adjustments } from "@/data/admin/inventory";
import React from "react";

const StockAdjustmentsPage = async () => {
  const colunms = [
    {
      header: "Id",
      data_name: "id",
      className: "lg:table-cell hidden",
      data_className: "",
    },
    {
      header: "Type",
      data_name: "type",
      className: "",
      data_className: "",
    },
    {
      header: "Item Count",
      data_name: "item_count",
      className: "sm:table-cell hidden",
      data_className: "",
    },
    {
      header: "Total +",
      data_name: "totalP",
      className: "sm:table-cell hidden",
      data_className: "text-blue-400 font-medium",
      type: "money",
    },
    {
      header: "Total -",
      data_name: "totalM",
      className: "sm:table-cell hidden",
      data_className: "text-blue-400 font-medium",
      type: "money",
    },
    {
      header: "Date",
      data_name: "date",
      className: "md:table-cell hidden",
      data_className: "",
    },
  ];

  const data = await load_inventory_adjustments();
  return (
    <div className="flex flex-col ">
      <Table
        colunms={colunms}
        tablename={`Adjustment Logs`}
        rows={data}
        newButtonLink={{
          link: `/admin/inventory/adjustments/new`,
          name: `New Adjustment`,
        }}
        action={{ view: true, edit: false, delete: false }}
        searchkeys={[`adj_no`, `type`, `date`]}
      />
    </div>
  );
};

export default StockAdjustmentsPage;
