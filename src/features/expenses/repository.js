import pool from "@/lib/db";
import { TRNS_STATE } from "../payments/constant";

export const getExpensesByCategory = async (data = {}, db = pool) => {
  const { fromDate, toDate, category } = data;

  const values = [];
  let dateFilter = "";

  // If both dates are provided, use the selected range.
  // Otherwise, load today's expenses.
  if (fromDate && toDate) {
    dateFilter = `
      AND created_at >= ?
      AND created_at < DATE_ADD(?, INTERVAL 1 DAY)
    `;
    values.push(fromDate, toDate);
  } else {
    dateFilter = `
      AND created_at >= CURDATE()
      AND created_at < CURDATE() + INTERVAL 1 DAY
    `;
  }

  // Optional category filter
  const categoryFilter = category ? "AND category = ?" : "";

  if (category) {
    values.push(category);
  }

  const sql = `
    SELECT
      category,
      COALESCE(SUM(amount), 0) AS total
    FROM trn_expenses
    WHERE state = 'ACTIVE'
      ${dateFilter}
      ${categoryFilter}
    GROUP BY category
    ORDER BY category ASC
  `;

  const [result] = await db.execute(sql, values);

  const categories = result.map((row) => ({
    category: row.category,
    total: Number(row.total),
  }));

  const totalExpenses = categories.reduce((sum, item) => sum + item.total, 0);

  return {
    totalExpenses,
    categories,
  };
};

export const getExpensesList = async (data, db = pool) => {
  const { fromDate, toDate } = data;

  let rangeFilter = "";
  const values = [];

  if (fromDate && toDate) {
    rangeFilter = `
      WHERE (
        (e.created_at >= ? 
          AND e.created_at < DATE_ADD(?, INTERVAL 1 DAY))
        OR
        (e.updated_at >= ? 
          AND e.updated_at < DATE_ADD(?, INTERVAL 1 DAY))
      )
    `;

    values.push(fromDate, toDate, fromDate, toDate);
  } else {
    rangeFilter = `WHERE (
        (DATE(e.created_at) = CURDATE())
        OR
        (DATE(e.updated_at) = CURDATE())
      )`;
  }

  const sql = `
    SELECT
      e.id,
      DATE_FORMAT(e.created_at, '%Y-%m-%d') AS date,
      e.category,
      e.payee,
      e.description,
      e.amount,

      CASE
        WHEN e.state = 'ACTIVE' THEN e.amount
        ELSE 0
      END AS active_amount,

      CASE
        WHEN e.state = 'VOID' THEN e.amount
        ELSE 0
      END AS void_amount,

      e.note,
      e.void_reason,
      (
        SELECT GROUP_CONCAT(
          DISTINCT p.payment_method
          ORDER BY p.payment_method SEPARATOR ', '
        )
        FROM trn_payments p
        WHERE p.reference = 'EXP'
          AND p.reference_id = e.id
          AND p.type = 'OUT'
          AND p.state = 1
      ) AS payment_method,
      e.state
    FROM trn_expenses e
    ${rangeFilter}
    ORDER BY e.created_at DESC, e.id DESC
  `;

  const [result] = await db.execute(sql, values);

  return {
    expensesList: result || [],
  };
};

export const getExpenseRecord = async (data, db = pool) => {
  const { expenseId, state } = data;

  const sql = "SELECT * FROM trn_expenses WHERE id = ? AND state = ?";

  const [result] = await db.execute(sql, [expenseId, state]);

  if (!result || result.length == 0) {
    throw new Error(`No Expense Record Found !`);
  }

  return {
    expenseRecord: result[0],
  };
};

export const insertExpenseRecord = async (data, db = pool) => {
  const { category, payee, description, amount, note, userId } = data;

  const sql = `INSERT INTO trn_expenses (category, payee, description, amount, note, user_id, created_at, state) 
  VALUES (?,?,?,?,?,?,NOW(),?);`;

  const [result] = await db.execute(sql, [
    category,
    payee,
    description,
    amount,
    note || null,
    userId,
    "ACTIVE",
  ]);

  if (!result.insertId) {
    throw new Error("Failed to insert Expense Record !");
  }

  return {
    expenseId: result.insertId,
  };
};

export const voidExpenseRecord = async (data, db = pool) => {
  const { expenseId, voidReason } = data;

  const sql = `UPDATE trn_expenses SET state=?, void_reason=?, updated_at=NOW() WHERE id=? AND state='ACTIVE'`;

  const [result] = await db.execute(sql, [
    TRNS_STATE.VOID,
    voidReason,
    expenseId,
  ]);

  if (!result || result.affectedRows === 0) {
    throw new Error(`Failed to Update Expense State !`);
  }
};
