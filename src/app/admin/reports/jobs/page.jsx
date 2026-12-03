import DateRangeFilter from "@/components/filter/daterangefilter/DateRangeFilter";
import FlexTable from "@/components/table/FlexTable";
import { load_rpt_job_list } from "@/data/common/reports";
import { loadRptJobList } from "@/features/jobs/service";
import React from "react";

const RptAdminJobs = async ({ searchParams }) => {
  const params = await searchParams;
  const fromDate = params.fromDate;
  const toDate = params.toDate;

  const colunms = [
    {
      header: "Job No",
      data_name: "job_no",
      className: "",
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
      className: "sm:table-cell hidden",
      data_className: "",
    },
    {
      header: "Warranty Job",
      data_name: "warranty",
      className: "md:table-cell hidden",
      data_className: "",
    },
    {
      header: "Brand & Category",
      data_name: "brand_cat",
      className: "xl:table-cell hidden",
      data_className: "text-blue-400 font-medium",
    },
    {
      header: "Net Total",
      data_name: "net",
      className: "sm:table-cell hidden",
      data_className: "text-blue-400 font-medium",
      type: `money`,
    },
    {
      header: "Serial No",
      data_name: "serial",
      className: "lg:table-cell hidden",
      data_className: "",
    },
    {
      header: "State",
      data_name: "state",
      className: "",
      data_className: "",
    },
  ];
  const data = await loadRptJobList({
    fromDate,
    toDate,
  });

  const statusBatch = {
    PENDING: `bg-red-200 border-red-300 text-red-600`,
    STARTED: `bg-amber-200 border-amber-300 text-amber-600`,
    FINISHED: `bg-emerald-200 border-emerald-300 text-emerald-600`,
    PAID: `bg-green-200 border-green-300 text-green-600`,
    CANCELLED: `bg-red-200 border-red-300 text-red-600`,
  };

  const cells = Object.fromEntries(
    data.map((job) => [
      job.id,
      {
        // customer_name: (
        //   <div className="flex flex-col">
        //     <span>{job.customer_name}</span>
        //     <span>{job.}</span>
        //   </div>
        // ),
        state: (
          <span
            className={`rounded-xl py-1 px-3 border capitalize ${statusBatch[job.state.split(" ")[0]]}`}
          >
            {job.state.toLowerCase()}
          </span>
        ),
      },
    ]),
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <DateRangeFilter />
      </div>
      <FlexTable
        colunms={colunms}
        rows={data}
        cells={cells}
        action={{ view: true, edit: false, delete: false }}
        searchkeys={[`job_no`, `brand_cat`, `customer_phone`, `state`]}
        tablename={`Today Issues`}
        report={true}
        push_link={`/pos/jobs`}
        sum={[
          {
            name: "Job Total",
            column: "net",
            className: "bg-green-400 text-white",
          },
        ]}
      />
    </div>
  );
};

export default RptAdminJobs;
