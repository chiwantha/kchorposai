import DateRangeFilter from "@/components/filter/daterangefilter/DateRangeFilter";
import FlexTable from "@/components/table/FlexTable";
import { load_rpt_invoice_list } from "@/data/pos/reports";
import { getRptOrderist } from "@/features/orders/repository";
import React from "react";

const RptPosOrder = async ({ searchParams }) => {
  const params = await searchParams;
  const fromDate = params.fromDate;
  const toDate = params.toDate;

  const colunms = [
    {
      header: "Ord No",
      data_name: "ord_no",
      className: "",
      data_className: "",
    },
    {
      header: "Type",
      data_name: "ord_type",
      className: "lg:table-cell hidden",
      data_className: "",
    },
    {
      header: "Delivery",
      data_name: "delivery",
      className: "xl:table-cell hidden",
      data_className: "",
    },
    {
      header: "Customer",
      data_name: "customer_name",
      className: "",
      data_className: "",
    },
    {
      header: "Phone",
      data_name: "customer_phone",
      className: "",
      data_className: "",
    },
    {
      header: "Gross",
      data_name: "gross_total",
      className: "md:table-cell hidden",
      data_className: "",
    },
    {
      header: "Discount",
      data_name: "discount",
      className: "xl:table-cell hidden",
      data_className: "text-blue-400 font-medium",
      type: "money",
    },
    {
      header: "Net Total",
      data_name: "net_total",
      className: "",
      data_className: "text-blue-400 font-medium",
      type: `money`,
    },
    {
      header: "Settlement",
      data_name: "settlement",
      className: "sm:table-cell hidden",
      data_className: "text-amber-500 font-medium",
    },
    {
      header: "Issued By",
      data_name: "cashier",
      className: "md:table-cell hidden",
      data_className: "",
    },
  ];

  const { RptOrderList: data } = await getRptOrderist({
    fromDate,
    toDate,
  });

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <DateRangeFilter />
      </div>
      <FlexTable
        colunms={colunms}
        rows={data}
        action={{ view: true, edit: false, delete: false }}
        searchkeys={[`ord_no`, `settlement`, `customer_phone`, `ord_type`]}
        tablename={`Today Issues`}
        report={true}
        sum={[
          { name: "Total Items", column: "items_count", className: "" },
          {
            name: "Total Discounts",
            column: "discount",
            className: "bg-red-400 text-white",
          },
          {
            name: "Total Value",
            column: "net_total",
            className: "bg-green-400 text-white",
          },
        ]}
      />
    </div>
  );
};

export default RptPosOrder;
