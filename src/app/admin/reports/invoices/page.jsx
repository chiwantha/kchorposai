import DateRangeFilter from "@/components/filter/daterangefilter/DateRangeFilter";
import FlexTable from "@/components/table/FlexTable";
import { loadRptInvoiceList } from "@/features/invoices/service";
import React from "react";

const RptPosInvoice = async ({ searchParams }) => {
  const params = await searchParams;
  const fromDate = params.fromDate;
  const toDate = params.toDate;

  const colunms = [
    {
      header: "Inv No",
      data_name: "inv_no",
      className: "",
      data_className: "",
    },
    {
      header: "Type",
      data_name: "doc_type",
      className: "lg:table-cell hidden",
      data_className: "",
    },
    {
      header: "Customer",
      data_name: "customer_name",
      className: "xl:table-cell hidden",
      data_className: "",
    },
    {
      header: "Customer Phone",
      data_name: "customer_phone",
      className: "",
      data_className: "",
    },
    {
      header: "Item Count",
      data_name: "items_count",
      className: "md:table-cell hidden",
      data_className: "",
    },
    {
      header: "Gross Total",
      data_name: "gross_total",
      className: "xl:table-cell hidden",
      data_className: "text-blue-400 font-medium",
      type: "money",
    },
    {
      header: "Discount",
      data_name: "discount",
      className: "xl:table-cell hidden",
      data_className: "text-blue-400 font-medium",
      type: "money",
    },
    {
      header: "Delivery Crg.",
      data_name: "delivery_charges",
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
      header: "Payment Status",
      data_name: "payment_state",
      className: "",
      data_className: "font-medium",
    },
    {
      header: "Balance",
      data_name: "balance",
      className: "",
      data_className: "text-red-400 font-medium",
      type: "money",
    },
    {
      header: "Issued By",
      data_name: "cashier",
      className: "md:table-cell hidden",
      data_className: "",
    },
  ];

  const data = await loadRptInvoiceList({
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
        searchkeys={[`inv_no`, `settlement`, `payment_state`, `customer_phone`, `doc_type`]}
        tablename={`Today Issues`}
        report={true}
        sum={[
          {
            name: "Total Items",
            column: "items_count",
            className: "bg-blue-400 text-white",
          },
          {
            column: "gross_total",
            className: "bg-gray-400 text-white",
          },
          {
            column: "discount",
            className: "bg-red-400 text-white",
          },
          {
            column: "delivery_charges",
            className: "bg-orange-400 text-white",
          },
          {
            column: "net_total",
            className: "bg-green-400 text-white",
          },
        ]}
      />
    </div>
  );
};

export default RptPosInvoice;
