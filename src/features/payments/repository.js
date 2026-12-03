import pool from "@/lib/db";
import { invoicePaidSql, invoiceBalanceSql, invoiceStatusSql } from "./invoiceLedger";

export const getPayments = async (data, db = pool) => {
  const { reference, referenceId } = data;
  const sql = `SELECT p.id,p.reference,p.reference_id AS reference_id,p.type,p.payment_method,CASE WHEN p.type='IN' THEN p.amount ELSE -p.amount END AS amount,p.card_type,p.card_digits,p.receipt_no,p.note,p.created_at,p.updated_at,p.state FROM trn_payments p WHERE reference=? AND reference_id=? AND state=1 ORDER BY p.created_at,p.id`;

  const [result] = await db.execute(sql, [reference, referenceId]);

  if (!result || result.length == 0) {
    // throw new Error(`Payments Not Found !`);
    return {
      payments: [],
    };
  }

  return {
    payments: result,
  };
};

export const insertPayment = async (data, db = pool) => {
  const {
    reference,
    referenceId,
    type,
    paymentMethod,
    amount,
    cardType = null,
    cardDigits = null,
    receiptNo = null,
    note,
  } = data;

  const sql = `INSERT INTO trn_payments (reference, reference_id, type, payment_method, amount, card_type, card_digits, receipt_no, note)
          VALUES (?,?,?,?,?,?,?,?,?)`;

  const [result] = await db.execute(sql, [
    reference,
    referenceId,
    type,
    paymentMethod,
    amount,
    cardType,
    cardDigits,
    receiptNo,
    note,
  ]);
  if (!result.insertId) {
    throw new Error("Failed to insert payment !");
  }

  return {
    paymentId: result.insertId,
  };
};

const paidSql = invoicePaidSql("h");

export async function getOutstandingInvoices(db = pool) {
  const [rows] = await db.execute(`SELECT h.id, h.inv_no, DATE_FORMAT(h.date,'%Y-%m-%d') AS date, DATE_FORMAT(h.due_date,'%Y-%m-%d') AS due_date,
 CONCAT_WS(' ',c.first_name,c.last_name) AS customer, c.phone, h.net_total, ${invoiceStatusSql("h")} AS payment_state, h.payment_state AS stored_payment_state, ${paidSql} AS paid,
 ${invoiceBalanceSql("h")} AS balance FROM inv_header h JOIN customers c ON c.id=h.customer_id
 WHERE h.doc_type='INVOICE' AND h.state='ACTIVE' AND h.settlement='CREDIT' AND h.payment_state IN ('UNPAID','PARTIAL') AND ${invoiceBalanceSql("h")}>0
 ORDER BY h.due_date,h.id`);
  return rows;
}

export async function getInvoicePaymentTotal(invoiceId, db = pool) {
  const [[row]] = await db.execute(`SELECT ${paidSql} AS paid FROM inv_header h WHERE h.id=?`, [invoiceId]);
  return row?.paid ?? 0;
}
