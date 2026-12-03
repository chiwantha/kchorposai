import FlexTable from "@/components/table/FlexTable";
import { load_rpt_stock } from "@/data/common/reports";
import React from "react";

const RptPosInventory = async () => {
  const colunms = [
    {
      header: "Id",
      data_name: "id",
      className: "lg:table-cell hidden",
      data_className: "",
    },
    {
      header: "Item Id",
      data_name: "item_id",
      className: "lg:table-cell hidden",
      data_className: "",
    },
    {
      header: "Item Name",
      data_name: "name",
      className: "",
      data_className: "",
    },
    {
      header: "Stock",
      data_name: "quantity",
      className: "",
      data_className: "text-blue-400 font-medium",
    },
    {
      header: "Stock Level",
      data_name: "stock_level",
      className: "",
      data_className: "",
    },
  ];

  const data = await load_rpt_stock();

  const statusBatch = {
    LOW: `bg-red-200 border-red-300`,
    NORMAL: `bg-green-200 border-green-300`,
  };

  const cells = Object.fromEntries(
    data.map((stock) => [
      stock.id,
      {
        stock_level: (
          <div className="">
            <span
              className={`rounded-xl py-1 px-3 border capitalize ${statusBatch[stock.stock_level]}`}
            >
              {stock.stock_level.toLowerCase()}
            </span>
          </div>
        ),
      },
    ]),
  );

  return (
    <div>
      <FlexTable
        colunms={colunms}
        rows={data}
        cells={cells}
        searchkeys={[`stock`, `name`, `stock_level`]}
        tablename={`Stock View`}
        report={true}
      />
    </div>
  );
};

export default RptPosInventory;
