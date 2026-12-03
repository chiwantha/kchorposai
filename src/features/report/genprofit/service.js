import { getExpensesByCategory } from "@/features/expenses/repository";
import { getDirectSaleDetails } from "@/features/invoices/repository";
import { getJobSaleDetails } from "@/features/jobs/repository";
import { getOrderSaleDetails } from "@/features/orders/repository";

export const loadSalesDetails = async (body) => {
  try {
    const { ordSales } = await getOrderSaleDetails(body);
    const { jobSales } = await getJobSaleDetails(body);
    const { directSales } = await getDirectSaleDetails(body);
    return {
      ordSales,
      jobSales,
      directSales,
    };
  } catch (err) {
    console.error(err);
    throw err;
  }
};

export const loadExpencesDetails = async (body) => {
  try {
    const { categories, totalExpenses } = await getExpensesByCategory(body);
    return {
      categories,
      totalExpenses,
    };
  } catch (err) {
    console.error(err);
    throw err;
  }
};
