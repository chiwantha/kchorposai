import { query } from "./db";

export const get_brands = async () => {
  try {
    const sql = `SELECT id AS value, name AS label FROM mst_brand WHERE state = 1`;

    const data = await query(sql);

    if (!data || data.length == 0) {
      return [];
    }

    return data;
  } catch (err) {
    console.log(`Error Loading Brands List !`, err);
    return [];
  }
};
export const get_categories = async () => {
  try {
    const sql = `SELECT id AS value, name AS label, icon FROM mst_category WHERE state = 1`;

    const data = await query(sql);

    if (!data || data.length == 0) {
      return [];
    }

    return data;
  } catch (err) {
    console.log(`Error Loading Categories List !`, err);
    return [];
  }
};
export const get_suppliers = async () => {
  try {
    const sql = `SELECT id AS value, name AS label FROM mst_suppliers WHERE state = 1`;

    const data = await query(sql);

    if (!data || data.length == 0) {
      return [];
    }

    return data;
  } catch (err) {
    console.log(`Error Loading Suppliers List !`, err);
    return [];
  }
};
export const get_items = async () => {
  try {
    const sql = `
SELECT 
    mst_items.id AS value,
    CASE 
    WHEN mst_items.code IS NOT NULL AND mst_items.code <> '' 
    THEN CONCAT(mst_items.name, ' - ', mst_items.code)
    ELSE mst_items.name
END AS label,
    mst_items.*,
    mst_category.name AS category,
    mst_items.is_serial,
    CASE WHEN mst_items.is_bom=1 THEN COALESCE(bom.stock,0) ELSE COALESCE(stock.quantity,0) END AS stock,
    CASE WHEN mst_items.is_bom=1 THEN bom.cost ELSE mst_items.cost END AS cost,

    COALESCE(
        JSON_ARRAYAGG(
            CASE 
                WHEN stock_items_serials.stock = 1 
                THEN stock_items_serials.serial
            END
        ),
        JSON_ARRAY()
    ) AS serials

FROM mst_items

LEFT JOIN stock 
    ON mst_items.id = stock.item_id
LEFT JOIN (
 SELECT b.parent_item_id, CASE WHEN SUM(CASE WHEN m.state=1 AND m.type='P' AND m.is_bom=0 AND m.is_serial=0 THEN 0 ELSE 1 END)=0 THEN FLOOR(MIN(COALESCE(st.quantity,0)/b.quantity)) ELSE 0 END AS stock,
 ROUND(SUM(b.quantity*m.cost),4) AS cost
 FROM mst_items_bom b JOIN mst_items m ON m.id=b.material_item_id LEFT JOIN stock st ON st.item_id=m.id GROUP BY b.parent_item_id
) bom ON bom.parent_item_id=mst_items.id

LEFT JOIN stock_items_serials 
    ON mst_items.id = stock_items_serials.item_id

INNER JOIN mst_category 
    ON mst_items.category_id = mst_category.id

WHERE mst_items.state = 1

GROUP BY mst_items.id

ORDER BY stock DESC;
`;

    const data = await query(sql);

    if (!data || data.length == 0) {
      return [];
    }

    return data.map((item) => {
      let serials = [];

      try {
        serials = Array.isArray(item.serials) ? item.serials : JSON.parse(item.serials || "[]");
      } catch (e) {
        serials = [];
      }

      return {
        ...item,
        serials: (Array.isArray(serials) ? serials : []).filter(Boolean).map((s) => ({
          label: s,
          value: s,
        })),
      };
    });
  } catch (err) {
    console.log(`Error Loading Items List !`, err);
    return [];
  }
};
export const get_customers = async () => {
  try {
    const sql = `SELECT 
    id AS value,
    CONCAT(first_name, ' ', last_name, ' - ', phone) AS label,
    phone,
    first_name,
    last_name,
    email,
    address,
    province,
    city
    FROM customers WHERE state = 1`;

    const data = await query(sql);

    if (!data || data.length == 0) {
      return [];
    }

    return data;
  } catch (err) {
    console.log(`Error Loading Customers List !`, err);
    return [];
  }
};
export const get_quotations = async () => {
  try {
    const sql = `SELECT inv_header.id AS value, inv_header.customer_id, CONCAT(inv_header.inv_no, " - ", CONCAT(customers.first_name, " ", customers.last_name), " - ", customers.phone) AS label FROM inv_header 
    INNER JOIN customers ON inv_header.customer_id = customers.id
    WHERE inv_header.doc_type = 'QUOTATION' AND inv_header.state = 'ACTIVE' AND NOT EXISTS (SELECT 1 FROM inv_header converted WHERE converted.reference='QUT' AND converted.reference_id=inv_header.id AND converted.doc_type='INVOICE' AND converted.state='ACTIVE')`;

    const data = await query(sql);

    if (!data || data.length == 0) {
      return [];
    }

    return data;
  } catch (err) {
    console.log(`Error Loading Quotations List !`, err);
    return [];
  }
};
export const get_items_for_job = async (job_id) => {
  try {
    const extraCondition = job_id
      ? `OR (stock_items_serials.reference = 'JOB' AND stock_items_serials.reference_id = ${Number(job_id) || 0})`
      : "";

    const sql = `
SELECT 
    mst_items.id AS value,
    mst_items.id,
    CASE 
    WHEN mst_items.code IS NOT NULL AND mst_items.code <> '' 
    THEN CONCAT(mst_items.name, ' - ', mst_items.code)
    ELSE mst_items.name
END AS label,
    mst_items.*,
    mst_category.name AS category,
    mst_items.is_serial,
    CASE WHEN mst_items.is_bom=1 THEN COALESCE(bom.stock,0) ELSE COALESCE(stock.quantity,0) END AS stock,
    CASE WHEN mst_items.is_bom=1 THEN bom.cost ELSE mst_items.cost END AS cost,

    COALESCE(
        JSON_ARRAYAGG(
            CASE 
                WHEN stock_items_serials.stock = 1
                ${extraCondition}
                THEN stock_items_serials.serial
            END
        ),
        JSON_ARRAY()
    ) AS serials

FROM mst_items

LEFT JOIN stock 
    ON mst_items.id = stock.item_id
LEFT JOIN (
 SELECT b.parent_item_id, CASE WHEN SUM(CASE WHEN m.state=1 AND m.type='P' AND m.is_bom=0 AND m.is_serial=0 THEN 0 ELSE 1 END)=0 THEN FLOOR(MIN(COALESCE(st.quantity,0)/b.quantity)) ELSE 0 END AS stock,
 ROUND(SUM(b.quantity*m.cost),4) AS cost
 FROM mst_items_bom b JOIN mst_items m ON m.id=b.material_item_id LEFT JOIN stock st ON st.item_id=m.id GROUP BY b.parent_item_id
) bom ON bom.parent_item_id=mst_items.id

LEFT JOIN stock_items_serials 
    ON mst_items.id = stock_items_serials.item_id

INNER JOIN mst_category 
    ON mst_items.category_id = mst_category.id

WHERE mst_items.state = 1

GROUP BY mst_items.id

ORDER BY stock DESC;
`;

    const data = await query(sql);

    if (!data || data.length == 0) {
      return [];
    }

    return data.map((item) => {
      let serials = [];

      try {
        serials = Array.isArray(item.serials) ? item.serials : JSON.parse(item.serials || "[]");
      } catch (e) {
        serials = [];
      }

      return {
        ...item,
        serials: (Array.isArray(serials) ? serials : []).filter(Boolean).map((s) => ({
          label: s,
          value: s,
        })),
      };
    });
  } catch (err) {
    console.log(`Error Loading Items List !`, err);
    return [];
  }
};
export const get_items_for_order = async (order_id) => {
  try {
    const extraCondition = order_id
      ? `OR (stock_items_serials.reference = 'ORD' AND stock_items_serials.reference_id = ${Number(order_id) || 0})`
      : "";

    const sql = `
      SELECT
          mst_items.id AS value,
          mst_items.id,

          CASE
              WHEN mst_items.code IS NOT NULL AND mst_items.code <> ''
              THEN CONCAT(mst_items.name, ' - ', mst_items.code)
              ELSE mst_items.name
          END AS label,

          mst_items.*,
          mst_category.name AS category,
          mst_items.is_serial,

          CASE WHEN mst_items.is_bom=1 THEN COALESCE(bom.stock,0) ELSE COALESCE(stock.quantity,0) END AS stock,
    CASE WHEN mst_items.is_bom=1 THEN bom.cost ELSE mst_items.cost END AS cost,

          COALESCE(
              JSON_ARRAYAGG(
                  CASE
                      WHEN stock_items_serials.stock = 1
                      ${extraCondition}
                      THEN stock_items_serials.serial
                  END
              ),
              JSON_ARRAY()
          ) AS serials

      FROM mst_items

      LEFT JOIN stock
          ON mst_items.id = stock.item_id
LEFT JOIN (
 SELECT b.parent_item_id, CASE WHEN SUM(CASE WHEN m.state=1 AND m.type='P' AND m.is_bom=0 AND m.is_serial=0 THEN 0 ELSE 1 END)=0 THEN FLOOR(MIN(COALESCE(st.quantity,0)/b.quantity)) ELSE 0 END AS stock,
 ROUND(SUM(b.quantity*m.cost),4) AS cost
 FROM mst_items_bom b JOIN mst_items m ON m.id=b.material_item_id LEFT JOIN stock st ON st.item_id=m.id GROUP BY b.parent_item_id
) bom ON bom.parent_item_id=mst_items.id

      LEFT JOIN stock_items_serials
          ON mst_items.id = stock_items_serials.item_id

      INNER JOIN mst_category
          ON mst_items.category_id = mst_category.id

      WHERE mst_items.state = 1

      GROUP BY mst_items.id

      ORDER BY stock DESC;
    `;

    const data = await query(sql);

    if (!data || data.length === 0) {
      return [];
    }

    return data.map((item) => {
      let serials = [];

      try {
        serials = Array.isArray(item.serials) ? item.serials : JSON.parse(item.serials || "[]");
      } catch (e) {
        serials = [];
      }

      return {
        ...item,
        serials: (Array.isArray(serials) ? serials : []).filter(Boolean).map((s) => ({
          label: s,
          value: s,
        })),
      };
    });
  } catch (err) {
    console.log(`Error Loading Items List For Order !`, err);
    return [];
  }
};
export const get_warranties = async () => {
  try {
    const sql = `SELECT mw.id AS value, mw.name AS label, mw.* FROM mst_warranty mw WHERE state = 1`;

    const data = await query(sql);

    if (!data || data.length == 0) {
      return [];
    }

    return data;
  } catch (err) {
    console.log(`Error Loading Warranty List !`, err);
    return [];
  }
};
export const get_jobs = async () => {
  try {
    const sql = `SELECT jh.id AS value, CONCAT(jh.job_no, " - ", c.phone) AS label, jh.* FROM job_header jh
    INNER JOIN customers c ON c.id = jh.customer_id 
    WHERE jh.state=2 AND jh.invoice_id is NULL`;

    const data = await query(sql);

    if (!data || data.length == 0) {
      return [];
    }

    return data;
  } catch (err) {
    console.log(`Error Loading Job List !`, err);
    return [];
  }
};
export const get_orders = async () => {
  try {
    const sql = `
      SELECT
  oh.id AS value,
  CONCAT(oh.ord_no, ' - ', COALESCE(c.phone, '')) AS label,
  oh.*
FROM ord_header oh
LEFT JOIN customers c ON c.id = oh.customer_id
WHERE oh.invoice_id IS NULL AND oh.state IN (0,1,2)
  AND (
    oh.delivery = 0
    OR (
      oh.delivery = 1
      AND EXISTS (
        SELECT 1
        FROM delivery d
        WHERE d.reference_id = oh.id AND d.reference='ORD' AND d.state=1
      )
    )
  );
    `;

    return (await query(sql)) || [];
  } catch (err) {
    console.log("Error Loading Order List!", err);
    return [];
  }
};
