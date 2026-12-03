import DateRangeFilter from "@/components/filter/daterangefilter/DateRangeFilter";
import ExpensesCC from "@/features/expenses/components/ExpensesCC";
import { loadExpensesList } from "@/features/expenses/service";
import React from "react";

const AdminExpensesPage = async ({ searchParams }) => {
  const now = new Date();

  const fromDateDefault = new Date(
    now.getFullYear(),
    now.getMonth(),
    1,
  ).toLocaleDateString("en-CA");

  const toDateDefault = new Date(
    now.getFullYear(),
    now.getMonth() + 1,
    0,
  ).toLocaleDateString("en-CA");
  const params = await searchParams;
  const fromDate = params.fromDate;
  const toDate = params.toDate;
  const expensesList = await loadExpensesList({
    fromDate,
    toDate,
  });
  return (
    <div className="flex flex-col gap-4">
      <DateRangeFilter
        wFull={false}
        defaultFrom={fromDateDefault}
        defaultTo={toDateDefault}
      />
      <ExpensesCC expensesList={expensesList} admin={true} />
    </div>
  );
};

export default AdminExpensesPage;
