import { invoiceStatusSql, invoiceBalanceSql } from "@/features/payments/invoiceLedger";
import pool from "@/lib/db";

export const getOrderList = async (data, db = pool) => {
  const sql = `
    SELECT
      oh.id AS ordId,
      oh.ord_no AS ordNo,
      c.id AS CustomerId,
      CONCAT_WS(' ', c.first_name, c.last_name) AS customerName,
      c.phone AS customerPhone,
      oh.invoice_id,

      CASE
        WHEN oh.delivery = 1 THEN
          COALESCE(
            NULLIF(TRIM(d.tracking_no), ''),
            'Pending Submission!'
          )
        ELSE 'PICKUP'
      END AS delivery,

      oh.created_at,
      TIMESTAMPDIFF(
        MINUTE,
        oh.created_at,
        NOW()
      ) AS elapsed_minutes,
      oh.state AS ordState

    FROM ord_header oh

    INNER JOIN customers c
      ON oh.customer_id = c.id

    LEFT JOIN delivery d
      ON oh.id = d.reference_id
      AND d.reference = 'ORD' AND d.state=1

    WHERE
      DATE(oh.created_at) = CURDATE()
      OR DATE(oh.updated_at) = CURDATE()
      OR oh.state IN (0, 1, 2)
      OR (oh.invoice_id IS NULL AND oh.state <> 4 AND oh.payment_state != 'PAID')

    ORDER BY
      oh.state ASC,
      oh.created_at DESC;
  `;

  const [result] = await db.execute(sql);

  if (!result || result.length == 0) {
    return {
      orderList: [],
    };
  }

  return {
    orderList: result,
  };
};

export const getRptOrderist = async (data = {}, db = pool) => {
  const {fromDate,toDate}=data;
  const filter=fromDate && toDate ? "(DATE(oh.created_at) BETWEEN ? AND ? OR DATE(oh.updated_at) BETWEEN ? AND ?)" : "DATE(oh.created_at)=CURDATE() OR DATE(oh.updated_at)=CURDATE()";
  const [rows]=await db.execute(`SELECT oh.id,oh.ord_no,oh.type AS ord_type,CASE WHEN oh.delivery=1 THEN 'DELIVERY' ELSE 'PICKUP' END AS delivery,CONCAT_WS(' ',c.first_name,c.last_name) AS customer_name,c.phone AS customer_phone,oh.gross AS gross_total,oh.discount,oh.net AS net_total,CASE WHEN oh.state=4 THEN 'CANCELLED' WHEN ih.id IS NOT NULL THEN ${invoiceStatusSql("ih")} ELSE oh.payment_state END AS settlement,CONCAT_WS(' ',eu.first_name,eu.last_name) AS cashier,(SELECT COUNT(*) FROM ord_items oi WHERE oi.header_id=oh.id AND oi.state=1) AS items_count FROM ord_header oh JOIN customers c ON c.id=oh.customer_id LEFT JOIN inv_header ih ON ih.id=oh.invoice_id LEFT JOIN emp_master eu ON eu.id=oh.user_id WHERE (${filter}) OR oh.state IN (0,1,2) ORDER BY oh.created_at DESC`,fromDate&&toDate?[fromDate,toDate,fromDate,toDate]:[]);
  return {RptOrderList:rows};
};

export const getOrderSaleDetails = async (data = {}, db = pool) => {
  const { fromDate, toDate } = data;

  const values = [];
  let dateFilter = "";

  // Custom date range or today's data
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
      COUNT(*) AS total_orders,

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
          SUM(t.total_revenue - t.total_discount - t.total_cost)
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
          SUM(d.unit_cost * d.quantity),
          0
        ) AS total_cost,

        COALESCE(
          SUM(d.unit_selling * d.quantity),
          0
        ) AS total_revenue,

        COALESCE(ih.discount, 0) AS total_discount

      FROM inv_header ih

      INNER JOIN inv_details d
        ON ih.id = d.header_id

      WHERE ih.reference = 'ORD'
        AND ih.doc_type = 'INVOICE' AND ih.state='ACTIVE' AND d.state=1
        ${dateFilter}

      GROUP BY ih.id, ih.discount
    ) AS t
  `;

  const [result] = await db.execute(sql, values);

  return {
    ordSales: result[0],
  };
};

export const getOrderListDropdown = async (data, db = pool) => {
  const sql = `SELECT
      oh.id AS value,
  CONCAT(oh.ord_no, ' - ', COALESCE(c.phone, '')) AS label,
  oh.*
  FROM ord_header oh
  INNER JOIN customers c
      ON oh.customer_id = c.id
  WHERE oh.invoice_id IS NULL AND oh.state IN (0,1,2)
  ORDER BY oh.state ASC, oh.created_at DESC;`;

  const [result] = await db.execute(sql);

  if (!result || result.length == 0) {
    return {
      orderListDropdown: [],
    };
  }

  return {
    orderListDropdown: result,
  };
};

export const getOrderHeader = async (data, db = pool) => {
  const { ordId } = data;
  const sql = `SELECT oh.*, CASE WHEN ih.id IS NOT NULL THEN ${invoiceStatusSql("ih")} ELSE oh.payment_state END AS payment_state, CASE WHEN ih.id IS NOT NULL AND ih.state='ACTIVE' THEN ${invoiceBalanceSql("ih")} ELSE NULL END AS invoice_balance FROM ord_header oh LEFT JOIN inv_header ih ON ih.id=oh.invoice_id WHERE oh.id = ?`;
  const [result] = await db.execute(sql, [ordId]);

  if (result.length == 0 || !result) {
    throw new Error(`No Orders Found !`);
  }

  return {
    ordHeader: result[0],
  };
};

export const getOrderItems = async (data, db = pool) => {
  const { ordId } = data;
  const sql = `SELECT ord_items.*, mst_items.name AS item_name, mst_items.is_serial AS serial,  mst_items.type AS item_type ,  
    ord_items.warranty_id AS warranty_id , mst_warranty.name AS warranty_name ,  mst_warranty.duration AS warranty_duration
    FROM ord_items
    INNER JOIN mst_items ON mst_items.id = ord_items.item_id
    LEFT JOIN mst_warranty ON ord_items.warranty_id = mst_warranty.id
    JOIN ord_header ON ord_items.header_Id = ord_header.id
    WHERE ord_items.header_id = ?`;
  const [result] = await db.execute(sql, [ordId]);

  if (!result || result.length == 0) {
    return {
      ordItems: [],
    };
  }

  const SerialsSql = `SELECT * FROM stock_items_serials WHERE reference=? AND reference_id=?`;
  const [SerialsRes] = await db.execute(SerialsSql, [`ORD`, ordId]);

  const serialMap = new Map();

  for (const s of SerialsRes) {
    if (!serialMap.has(s.item_id)) {
      serialMap.set(s.item_id, []);
    }
    serialMap.get(s.item_id).push(s.serial);
  }

  const resultItems = result.map((item) => ({
    ...item,
    serials: item.serial === 1 ? serialMap.get(item.item_id) || [] : [],
  }));

  return {
    ordItems: resultItems,
  };
};

export const insertOrderHeader = async (data, db = pool) => {
  const {
    ordNo,
    customerId,
    type,
    delivery,
    freeDelivery,
    grossTotal,
    discount,
    netTotal,
    paymentState,
    note,
    userId,
  } = data;

  const sql = `INSERT INTO ord_header (ord_no, customer_id, type, delivery, free_delivery, gross, discount, net, payment_state, note, user_id) VALUES (?,?,?,?,?,?,?,?,?,?,?)`;

  const [result] = await db.execute(sql, [
    ordNo,
    customerId,
    type,
    delivery,
    freeDelivery,
    grossTotal,
    discount,
    netTotal,
    paymentState,
    note || null,
    userId,
  ]);

  if (!result.insertId) {
    throw new Error("Failed to insert Order Header !");
  }

  return {
    headerId: result.insertId,
  };
};

export const insertOrderItem = async (data, db = pool) => {
  const {
    headerId,
    itemId,
    unitWeight,
    unitCost,
    unitSelling,
    quantity,
    lineTotal,
    warrantyId,
    warrantyName,
    warrantyEndDate,
    note,
  } = data;

  const sql = `INSERT INTO ord_items (header_id, item_id, unit_weight, unit_cost, unit_selling, quantity, line_total, warranty_id, warranty_name, warranty_end_date, note) VALUES 
  (?,?,?,?,?,?,?,?,?,?,?)`;

  const [result] = await db.execute(sql, [
    headerId,
    itemId,
    unitWeight || null,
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
    throw new Error("Failed to insert Order Item !");
  }

  return {
    OrdItemId: result.insertId,
  };
};

export const updateOrderHeaderState = async (data, db = pool) => {
  const { ordId, state, start, restart, finish, complete } = data;

  let extender = ``;
  if (start) {
    extender = `,start = NOW()`;
  } else if (restart) {
    extender = `, start = NOW(), finish = NULL`;
  } else if (finish) {
    extender = `, finish = NOW()`;
  }

  const sql = `UPDATE ord_header SET state=?, updated_at = NOW() ${extender} WHERE id=?`;

  const [result] = await db.execute(sql, [state, ordId]);

  if (!result || result.affectedRows === 0) {
    throw new Error(`Update Order Status Faild !`);
  }
};

export const deleteOrderItems = async (data, db = pool) => {
  const { ordId } = data;
  const sql = `DELETE FROM ord_items WHERE header_id = ?`;

  const [result] = await db.execute(sql, [ordId]);

  if (!result || result.affectedRows === 0) {
    throw new Error(`Failed to Delete Order Items !`);
  }
};

export const updateOrderHeaderInvoiceData = async (data, db = pool) => {
  const { discount, paymentState, invHeaderId, ordId } = data;

  const sql = `UPDATE ord_header SET discount=?, invoice_Id=?, updated_at=NOW() WHERE id=?`;

  const [result] = await db.execute(sql, [discount, invHeaderId, ordId]);

  if (!result || result.affectedRows === 0) {
    throw new Error(`Update Order Invoice Data Faild !`);
  }
};
