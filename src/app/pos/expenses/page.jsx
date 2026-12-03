import DateRangeFilter from "@/components/filter/daterangefilter/DateRangeFilter";
import ExpensesCC from "@/features/expenses/components/ExpensesCC";
import { loadExpensesList } from "@/features/expenses/service";
import React from "react";

// Authenticated database pages must render per request, not at build time.
export const dynamic = "force-dynamic";

const PosExpensesPage = async () => {
  const expensesList = await loadExpensesList({
    fromDate: false,
    toDate: false,
  });
  return (
    <div className="flex flex-col gap-4">
      <ExpensesCC expensesList={expensesList} admin={false} />
    </div>
  );
};

export default PosExpensesPage;
