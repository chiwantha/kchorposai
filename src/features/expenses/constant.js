export const EXPENSE_CATEGORIES = [
  { value: "RENT", label: "Rent" },
  { value: "DELIVERY", label: "Delivery" },
  { value: "UTILITIES", label: "Utilities" },
  { value: "SALARY", label: "Salary" },
  { value: "TRANSPORT", label: "Transport" },
  { value: "MAINTENANCE", label: "Maintenance" },
  { value: "OFFICE", label: "Office Expenses" },
  { value: "MARKETING", label: "Marketing" },
  { value: "OTHER", label: "Other" },
];

export const EXPENSE_PAYMENT_METHODS = [
  { value: "CASH", label: "Cash" },
  { value: "CARD", label: "Card" },
  { value: "BANK", label: "Bank Transfer" },
];

export const expenseNo = (id) => `EXP-${String(id).padStart(6, "0")}`;
