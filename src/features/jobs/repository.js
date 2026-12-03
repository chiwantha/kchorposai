import { invoiceStatusSql } from "@/features/payments/invoiceLedger";
import pool from "@/lib/db";

export const getJobList = async (data, db = pool) => {
  const sql = `SELECT
      job_header.id AS jobId,
      job_header.job_no AS jobNo,
      jd.serial AS serial,
      customers.id AS CustomerId,
      CONCAT(customers.first_name, ' ', customers.last_name) AS customerName,
      customers.phone AS customerPhone,
      job_header.invoice_id,
      job_header.created_at,
      TIMESTAMPDIFF(MINUTE, job_header.created_at, NOW()) AS elapsed_minutes,
      job_header.state AS jobState
  FROM job_header
  INNER JOIN customers
      ON job_header.customer_id = customers.id
  INNER JOIN job_details jd
      ON job_header.id = jd.header_id
  WHERE
      DATE(job_header.created_at) = CURDATE()
      OR DATE(job_header.updated_at) = CURDATE()
      OR job_header.state IN (0,1, 2)
  ORDER BY job_header.state ASC, job_header.created_at DESC;`;

  const [result] = await db.execute(sql);

  if (!result || result.length == 0) {
    return {
      jobList: [],
    };
  }

  return {
    jobList: result,
  };
};

export const getRptJobList = async (data, db = pool) => {
  const { fromDate, toDate } = data;
  let rangeFilter = "";
  let values = [];
  if (fromDate && toDate) {
    rangeFilter = `DATE(jh.created_at) BETWEEN ? AND ? OR DATE(jh.updated_at) BETWEEN ? AND ? OR`;
    values.push(fromDate);
    values.push(toDate);
    values.push(fromDate);
    values.push(toDate);
  } else {
    rangeFilter = `DATE(jh.created_at) = CURDATE()
        OR DATE(jh.updated_at) = CURDATE()
        OR`;
  }
  const sql = `SELECT
        jh.id,
        jh.job_no,

        CASE
          WHEN jd.inv_header_id IS NOT NULL THEN jd.inv_header_id
          ELSE 'None'
        END AS warranty,

        jh.gross,
        jh.discount,
        jh.net,

        CASE
          WHEN jh.state = 0 THEN 'PENDING'
          WHEN jh.state = 1 THEN 'STARTED'
          WHEN jh.state = 2 THEN 'FINISHED'
          WHEN jh.state = 3 THEN CONCAT(CASE WHEN ih.id IS NOT NULL THEN ${invoiceStatusSql("ih")} ELSE jh.payment_state END, ' - ', COALESCE(ih.inv_no,''))
          WHEN jh.state = 4 THEN 'CANCELLED'
          ELSE 'ERR'
          END AS state,
          
          CASE
          WHEN jd.serial IS NOT NULL THEN jd.serial
          ELSE 'None'
          END AS serial,
          CONCAT( brandt.name, ' / ', catt.name) AS brand_cat,
          
        CONCAT(ct.first_name, ' ', ct.last_name) AS customer_name,
        ct.phone AS customer_phone

      FROM job_header jh

      INNER JOIN customers ct
        ON ct.id = jh.customer_id

      LEFT JOIN job_details jd
        ON jd.header_id = jh.id

      LEFT JOIN mst_brand brandt
        ON brandt.id = jd.brand_id

      LEFT JOIN mst_category catt
        ON catt.id = jd.category_id

      LEFT JOIN inv_header ih
        ON ih.id = jh.invoice_id

      WHERE
        ${rangeFilter}
        jh.state IN (0,1, 2)


        ORDER BY
    jh.state ASC,
    jh.updated_at DESC;`;

  const [result] = await db.execute(sql, values);

  if (!result || result.length == 0) {
    return {
      RptJobList: [],
    };
  }

  return {
    RptJobList: result,
  };
};

export const getJobSaleDetails = async (data = {}, db = pool) => {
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

      WHERE ih.reference = 'JOB'
        AND ih.doc_type = 'INVOICE' AND ih.state='ACTIVE' AND d.state=1
        ${dateFilter}

      GROUP BY ih.id, ih.discount
    ) AS t
  `;

  const [result] = await db.execute(sql, values);

  return {
    jobSales: result[0],
  };
};

export const getJobHeader = async (data, db = pool) => {
  const { jobId } = data;
  const sql = `SELECT jh.*, CASE WHEN ih.id IS NOT NULL THEN ${invoiceStatusSql("ih")} ELSE jh.payment_state END AS payment_state FROM job_header jh LEFT JOIN inv_header ih ON ih.id=jh.invoice_id WHERE jh.id = ?`;
  const [result] = await db.execute(sql, [jobId]);

  if (result.length == 0 || !result) {
    throw new Error(`No Jobs Found !`);
  }

  return {
    jobHeader: result[0],
  };
};

export const getJobDetails = async (data, db = pool) => {
  const { jobId } = data;
  const sql = `SELECT 
          job_details.*,
          mst_items.name AS item_name,
          mst_category.name AS category_name,
          mst_brand.name AS brand_name
      FROM job_details
      LEFT JOIN mst_items 
          ON job_details.item_id = mst_items.id
      LEFT JOIN mst_category 
          ON mst_category.id = COALESCE(
          job_details.category_id,
          mst_items.category_id
      )
      LEFT JOIN mst_brand 
          ON mst_brand.id = COALESCE(
          job_details.brand_id,
          mst_items.brand_id
      )
      WHERE header_id = ?`;
  const [result] = await db.execute(sql, [jobId]);

  if (!result || result.length == 0) {
    throw new Error(`No Job Details Found !`);
  }

  return {
    jobDetails: result[0],
  };
};

export const getJobItems = async (data, db = pool) => {
  const { jobId } = data;
  const sql = `SELECT job_items.*, mst_items.name AS item_name, mst_items.is_serial AS serial,  mst_items.type AS item_type ,  
    mst_items.warranty_id AS warranty_id , mst_warranty.name AS warranty_name ,  mst_warranty.duration AS warranty_duration
    FROM job_items
    INNER JOIN mst_items ON mst_items.id = job_items.item_id
    LEFT JOIN mst_warranty ON mst_items.warranty_id = mst_warranty.id
    JOIN job_header ON job_items.header_Id = job_header.id
    WHERE job_items.header_id = ?`;
  const [result] = await db.execute(sql, [jobId]);

  if (!result || result.length == 0) {
    return {
      jobItems: [],
    };
  }

  const SerialsSql = `SELECT * FROM stock_items_serials WHERE reference=? AND reference_id=?`;
  const [SerialsRes] = await db.execute(SerialsSql, [`JOB`, jobId]);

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
    jobItems: resultItems,
  };
};

export const insertJobHeader = async (data, db = pool) => {
  const {
    jobNo,
    customerId,
    warranty,
    grossTotal,
    discount,
    netTotal,
    paymentState,
  } = data;

  const sql = `INSERT INTO job_header (job_no, customer_id, warranty, gross, discount, net, payment_state) VALUES (?,?,?,?,?,?,?)`;

  const [result] = await db.execute(sql, [
    jobNo,
    customerId,
    warranty == "true" ? 1 : 0,
    grossTotal,
    discount,
    netTotal,
    paymentState,
  ]);
  if (!result.insertId) {
    throw new Error("Failed to insert Job Header !");
  }

  return {
    headerId: result.insertId,
  };
};

export const insertJobDetails = async (data, db = pool) => {
  const {
    headerId,
    invHeaderId,
    invDetailsId,
    itemId,
    categoryId,
    brandId,
    model,
    serialNo,
    username,
    password,
    accessories,
    problem,
  } = data;

  const sql = `INSERT INTO job_details (header_id, inv_header_id, inv_details_id, item_id, category_id, brand_id, model, serial, username, password, accessories, problem )
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`;
  const [result] = await db.execute(sql, [
    headerId,
    invHeaderId,
    invDetailsId,
    itemId || null,
    categoryId || null,
    brandId || null,
    model || null,
    serialNo || null,
    username || null,
    password || null,
    accessories || null,
    problem,
  ]);
  if (!result.insertId) {
    throw new Error("Failed to insert Job Details !");
  }

  return {
    detailsId: result.insertId,
  };
};

export const insertJobItem = async (data, db = pool) => {
  const {
    headerId,
    itemId,
    billing,
    unitCost,
    unitPrice,
    quantity,
    lineTotal,
  } = data;

  const sql = `INSERT INTO job_items (header_id, item_id, billing, unit_cost, unit_price, quantity, line_total) VALUES (?,?,?,?,?,?,?)`;
  const [result] = await db.execute(sql, [
    headerId,
    itemId,
    billing,
    unitCost,
    unitPrice,
    quantity,
    lineTotal,
  ]);
  if (!result.insertId) {
    throw new Error(`Failed to insert Job Items !`);
  }

  return {
    jobItemId: result.insertId,
  };
};

export const updateJobDetails = async (data, db = pool) => {
  const { jobId, username, password, accessories, problem } = data;
  const sql = `UPDATE job_details SET username=?, password=?, accessories=?, problem=?, updated_at=NOW() WHERE header_id=?`;
  const [result] = await db.execute(sql, [
    username,
    password,
    accessories,
    problem,
    jobId,
  ]);

  if (!result || result.affectedRows === 0) {
    throw new Error(`Failed to Update Job Header !`);
  }
};

export const updateJobTotals = async (data, db = pool) => {
  const { jobId, grossTotal, discount, netTotal } = data;

  const sql = `UPDATE job_header SET gross=?, discount=?, net=? WHERE id=?`;

  const [result] = await db.execute(sql, [
    grossTotal,
    discount,
    netTotal,
    jobId,
  ]);

  if (!result || result.affectedRows === 0) {
    throw new Error(`Failed to Update Job Totals !`);
  }
};

export const updateJobHeaderState = async (data, db = pool) => {
  const { jobId, state, start, restart, finish } = data;

  let extender = ``;
  if (start) {
    extender = `,start = NOW()`;
  } else if (restart) {
    extender = `, start = NOW(), finish = NULL`;
  } else if (finish) {
    extender = `, finish = NOW()`;
  }

  const sql = `UPDATE job_header SET state=?, updated_at = NOW() ${extender} WHERE id=?`;

  const [result] = await db.execute(sql, [state, jobId]);

  if (!result || result.affectedRows === 0) {
    throw new Error(`Update Job Status Faild !`);
  }
};

export const deleteJobItems = async (data, db = pool) => {
  const { jobId } = data;
  const sql = `DELETE FROM job_items WHERE header_id = ?`;

  const [result] = await db.execute(sql, [jobId]);

  if (!result || result.affectedRows === 0) {
    throw new Error(`Failed to Delete Job Items !`);
  }
};

export const updatejobHeaderInvoiceData = async (data, db = pool) => {
  const { discount, invHeaderId, jobState, jobId } = data;

  const sql = `UPDATE job_header SET discount=?, invoice_Id=?, state=?, updated_at=NOW() WHERE id=?`;

  const [result] = await db.execute(sql, [
    discount,
    invHeaderId,
    jobState,
    jobId,
  ]);

  if (!result || result.affectedRows === 0) {
    throw new Error(`Update Job Invoice Data Faild !`);
  }
};
