"use client";

import { useEffect, useState } from "react";

import Table from "@/components/table/Table";
import Button from "@/components/button/Button";

const colunms = [
  {
    header: "Expense No.",
    data_name: "expense_no",
    className: "",
    data_className: "font-medium",
  },
  {
    header: "Date",
    data_name: "date",
    className: "md:table-cell hidden",
    data_className: "",
  },
  {
    header: "Category",
    data_name: "category",
    className: "sm:table-cell hidden",
    data_className: "",
  },
  {
    header: "Paid To",
    data_name: "payee",
    className: "",
    data_className: "",
  },
  {
    header: "Description",
    data_name: "description",
    className: "xl:table-cell hidden",
    data_className: "",
  },
  {
    header: "Payment",
    data_name: "payment_method",
    className: "lg:table-cell hidden",
    data_className: "",
  },
  {
    header: "Amount",
    data_name: "amount",
    className: "",
    data_className: "text-red-500 font-semibold",
    type: "money",
  },
];

const ExpensesTable = () => {
  const [page, setPage] = useState(1);
  const [retry, setRetry] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [data, setData] = useState({
    rows: [],
    total: 0,
    pageSize: 50,
  });

  useEffect(() => {
    const controller = new AbortController();

    const load = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(`/api/pos/expenses?page=${page}`, {
          cache: "no-store",
          signal: controller.signal,
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.error || "Unable to load expenses.");
        }

        if (!controller.signal.aborted) {
          setData(result);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setError(error.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    load();

    return () => controller.abort();
  }, [page, retry]);

  if (loading) {
    return (
      <div className="rounded-xl bg-white p-8 text-center text-gray-500 shadow-md">
        Loading expenses...
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col gap-4 rounded-xl bg-red-50 p-4">
        <p role="alert" className="text-red-600">
          {error}
        </p>

        <Button name="Retry" click={() => setRetry((value) => value + 1)} />
      </div>
    );
  }

  const totalPages = Math.max(1, Math.ceil(data.total / data.pageSize));

  return (
    <div className="flex flex-col gap-4">
      <Table
        key={page}
        colunms={colunms}
        tablename="Expenses"
        rows={data.rows}
        newButtonLink={{
          link: "/pos/expences/new",
          name: "New Expense",
        }}
        action={{ view: false, edit: false, delete: false }}
        searchkeys={[
          "expense_no",
          "category",
          "payee",
          "description",
          "date",
          "payment_method",
        ]}
      />

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white p-4 shadow-md">
        <p className="text-sm text-gray-500">
          Page {page} of {totalPages} · {data.total} expenses
          <span className="ml-2">Search applies to this page.</span>
        </p>

        <div className="flex gap-2">
          <Button
            name="Previous"
            disabled={page <= 1}
            click={() => setPage((value) => Math.max(1, value - 1))}
          />

          <Button
            name="Next"
            disabled={page >= totalPages}
            click={() => setPage((value) => value + 1)}
          />
        </div>
      </div>
    </div>
  );
};

export default ExpensesTable;
