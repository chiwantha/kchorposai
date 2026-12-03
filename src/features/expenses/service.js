import { AppError } from "@/lib/error-handling";
import {
  getExpensesList,
  insertExpenseRecord,
  voidExpenseRecord,
} from "./repository";
import pool from "@/lib/db";
import { validateAnyFields } from "@/lib/validation";
import { insertPayment } from "../payments/repository";
import { PAYMENT_TYPE } from "../payments/constant";

export const loadExpensesList = async (body) => {
  try {
    const { expensesList } = await getExpensesList(body);

    return expensesList;
  } catch (err) {
    console.error(err);
    throw err;
  }
};

export const createExpense = async (body) => {
  const connection = await pool.getConnection();
  try {
    const { expenseData, paymentData } = body;

    validateAnyFields(expenseData, [
      "category",
      "payee",
      "description",
      "userId",
    ]);
    validateAnyFields(paymentData, ["paymentMethod", "amount"]);
    if (!/^\d{1,6}(\.\d{1,2})?$/.test(String(paymentData.amount)) || Number(paymentData.amount)<=0 || !["CASH","CARD","BANK"].includes(paymentData.paymentMethod)) throw new AppError("Invalid expense payment",400);

    await connection.beginTransaction();

    // INSERT HEADER
    const { expenseId } = await insertExpenseRecord(
      {
        category: expenseData.category,
        payee: expenseData.payee,
        description: expenseData.description,
        amount: paymentData.amount,
        note: expenseData.note || null,
        userId: expenseData.userId,
      },
      connection,
    );

    // INSERT PAYMENTS
    await insertPayment(
      {
        reference: "EXP",
        referenceId: expenseId,
        type: PAYMENT_TYPE.OUT,
        paymentMethod: paymentData.paymentMethod,
        amount: paymentData.amount,
        cardType: paymentData.cardType || null,
        cardDigits: paymentData.cardDigits || null,
        receiptNo: paymentData.receiptNo || null,
        note: `Expense paid to ${expenseData.payee} for ${expenseData.category}`,
      },
      connection,
    );

    await connection.commit();

    return { success: true, status: 200 };
  } catch (err) {
    await connection.rollback();
    console.error(err);
    throw err;
  } finally {
    connection.release();
  }
};

export const voidExpense = async (body) => {
  const connection = await pool.getConnection();
  try {
    const { expenseVoidData } = body;

    validateAnyFields(expenseVoidData, ["id", "voidReason"]);

    await connection.beginTransaction();

    // INSERT HEADER
    await voidExpenseRecord(
      {
        expenseId: expenseVoidData.id,
        voidReason: expenseVoidData.voidReason,
      },
      connection,
    );

    await connection.execute("UPDATE trn_payments SET state=0, updated_at=NOW() WHERE reference='EXP' AND reference_id=? AND type='OUT'",[expenseVoidData.id]);
    await connection.commit();

    return { success: true, status: 200 };
  } catch (err) {
    await connection.rollback();
    console.error(err);
    throw err;
  } finally {
    connection.release();
  }
};
