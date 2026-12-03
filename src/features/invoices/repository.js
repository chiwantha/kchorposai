import pool from "@/lib/db";
import { invoicePaidSql, invoiceBalanceSql, invoiceStatusSql } from "../payments/invoiceLedger";

export const getRptInvoiceList = async (data, db = pool) => {
  const { fromDate, toDate } = data;
  let rangeFilter = "";
  let values = [];
  if (fromDate && toDate) {
    rangeFilter = `WHERE DATE(ih.date) BETWEEN ? AND ?`;
    values.push(fromDate);
    values.push(toDate);
  } else {
    rangeFilter = `WHERE DATE(ih.date) = CURDATE()`;
  }
  const sql = `SELECT
        ih.id,
        ih.inv_no,
        ih.doc_type,
        ih.date,
        ih.reference, 
        ih.reference_id,
        ih.gross_total,
        ih.discount,
        ih.delivery_charges,
        ih.net_total,

        ih.settlement,
        ih.credit_amount,
        ${invoiceStatusSql("ih")} AS payment_state,
        ih.payment_state AS stored_payment_state,
        CASE WHEN ih.doc_type='INVOICE' AND ih.state='ACTIVE' THEN ${invoicePaidSql("ih")} ELSE NULL END AS paid,
        CASE WHEN ih.doc_type='INVOICE' AND ih.state='ACTIVE' THEN ${invoiceBalanceSql("ih")} ELSE NULL END AS balance,

        em.last_name AS cashier,

        (
            SELECT COUNT(*)
            FROM inv_details idt
            WHERE idt.header_id = ih.id AND idt.state=1
        ) AS items_count,

        CONCAT(ct.first_name, ' ', ct.last_name) AS customer_name,
        ct.phone AS customer_phone

        FROM inv_header ih

        INNER JOIN customers ct
            ON ih.customer_id = ct.id

        LEFT JOIN emp_master em
            ON ih.user_id = em.id

        ${rangeFilter}

        ORDER BY ih.created_at DESC`;

  const [result] = await db.execute(sql, values);

  if (!result || result.length == 0) {
    return {
      RptInvList: [],
    };
  }

  return {
    RptInvList: result,
  };
};

export const getDirectSaleDetails = async (data = {}, db = pool) => {
  const { fromDate, toDate } = data;

  const values = [];
  let dateFilter = "";

  // Use custom range if both dates are provided.
  // Otherwise, load today's sales.
  if (fromDate && toDate) {
    dateFilter = `
      AND ih.date >= ?
      AND ih.date < DATE_ADD(?, INTERVAL 1 DAY)
    `;

    values.push(fromDate, toDate);
  } else {
    dateFilter = `
      AND ih.date >= CURDATE()
      AND ih.date < CURDATE() + INTERVAL 1 DAY
    `;
  }

  const sql = `
    SELECT
      COUNT(*) AS total_invoices,

      COALESCE(SUM(t.total_quantity), 0) AS total_items_sold,

      COALESCE(SUM(t.total_cost), 0) AS total_cost,

      COALESCE(SUM(t.total_revenue), 0) AS total_revenue,

      COALESCE(SUM(t.total_discount), 0) AS total_discount,

      COALESCE(
        SUM(t.total_revenue - t.total_discount),
        0
      ) AS total_net_revenue,

      COALESCE(
        SUM(t.total_revenue - t.total_cost),
        0
      ) AS total_gross_profit,

      COALESCE(
        SUM(t.total_revenue - t.total_cost - t.total_discount),
        0
      ) AS total_net_profit,

      COALESCE(
        ROUND(
          SUM(t.total_revenue - t.total_cost - t.total_discount)
          / NULLIF(SUM(t.total_revenue - t.total_discount), 0)
          * 100,
          2
        ),
        0
      ) AS profit_margin,

      COALESCE(
        ROUND(
          SUM(t.total_revenue - t.total_discount)
          / NULLIF(COUNT(*), 0),
          2
        ),
        0
      ) AS average_order_value

    FROM (
      SELECT
        ih.id,

        COALESCE(SUM(d.quantity), 0) AS total_quantity,

        COALESCE(
          SUM(COALESCE(d.unit_cost, 0) * d.quantity),
          0
        ) AS total_cost,

        COALESCE(
          SUM(COALESCE(d.unit_selling, 0) * d.quantity),
          0
        ) AS total_revenue,

        COALESCE(ih.discount, 0) AS total_discount

      FROM inv_header ih

      INNER JOIN inv_details d
        ON ih.id = d.header_id

      WHERE ih.reference IN ('DIRECT','QUT')
        AND ih.doc_type = 'INVOICE' AND ih.state='ACTIVE' AND d.state=1
        ${dateFilter}

      GROUP BY ih.id, ih.discount
    ) AS t
  `;

  const [result] = await db.execute(sql, values);

  return {
    directSales: result[0],
  };
};

export const insertInvoiceHeader = async (data, db = pool) => {
  const {
    invNo,
    docType,
    customerId,
    reference,
    referenceId,
    grossTotal,
    deliveryCharges,
    discount,
    netTotal,
    settlement,
    creditAmount,
    dueDate,
    paymentState,
    quoteExpiryDate,
    received,
    changeDue,
    note,
    userId,
  } = data;

  const sql = `INSERT INTO inv_header (inv_no, doc_type, customer_id,
   date, reference, reference_id, gross_total, delivery_charges, discount, net_total, settlement, credit_amount,
   due_date, payment_state, quote_expiry_date,received, change_due, note, user_id, state)
        VALUES (?,?,?,NOW(),?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,'ACTIVE')`;

  const [result] = await db.execute(sql, [
    invNo,
    docType,
    customerId,
    reference,
    referenceId,
    grossTotal,
    deliveryCharges,
    discount,
    netTotal,
    settlement,
    creditAmount,
    dueDate,
    paymentState,
    quoteExpiryDate,
    received,
    changeDue,
    note || null,
    userId,
  ]);

  if (!result.insertId) {
    throw new Error("Failed to insert Invoice Header !");
  }

  return {
    headerId: result.insertId,
  };
};

export const insertInvoiceItems = async (data, db = pool) => {
  const {
    headerId,
    itemId,
    itemName,
    unitCost,
    unitSelling,
    quantity,
    lineTotal,
    warrantyId,
    warrantyName,
    warrantyEndDate,
    note,
  } = data;

  const sql = `INSERT INTO inv_details (header_id, item_id, item_name, unit_cost, unit_selling, quantity, line_total, warranty_id, warranty_name, warranty_end_date, note) VALUES (?,?,?,?,?,?,?,?,?,?,?)`;

  const [result] = await db.execute(sql, [
    headerId,
    itemId,
    itemName,
    unitCost,
    unitSelling,
    quantity,
    lineTotal,
    warrantyId || null,
    warrantyName || null,
    warrantyEndDate || null,
    note || null,
  ]);

  if (!result.insertId) {
    throw new Error("Failed to insert Invoice Item !");
  }

  return {
    InvItemId: result.insertId,
  };
};

export const updateInvoicePaymentState = async (data, db = pool) => {
  const { invId, invNo, paymentState } = data;

  const sql = `UPDATE inv_header SET payment_state=? WHERE id=? AND inv_no=?`;

  const [result] = await db.execute(sql, [paymentState, invId, invNo]);

  if (!result || result.affectedRows === 0) {
    throw new Error(`Update Invoice Payment Status Faild !`);
  }
};
