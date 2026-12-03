import pool from "@/lib/db";

export const getDeliveryList = async (data, db = pool) => {
  const sql = `SELECT * FROM delivery`;
  const [result] = await db.execute(sql);

  if (!result || result.length == 0) {
    if (!result || result.length == 0) {
      return {
        deliveryList: [],
      };
    }
  }

  return {
    deliveryList: result,
  };
};

export const getDelivery = async (data, db = pool) => {
  const { reference, referenceId } = data;
  const sql = `SELECT * FROM delivery WHERE reference = ? AND reference_id = ? AND state=1`;
  const [result] = await db.execute(sql, [reference, referenceId]);

  if (!result || result.length == 0) {
    return {
      delivery: [],
    };
  }

  return {
    delivery: result[0],
  };
};

export const insertDelivery = async (data, db = pool) => {
  const {
    reference,
    referenceId,
    customerId,
    customerName,
    phone,
    address,
    city,
    province,
    cod,
    courierId,
    trackingNo,
    weight,
    deliveryCharges,
  } = data;

  const sql = `INSERT INTO delivery (reference, reference_id, customer_id, customer_name, phone, address, city, province, cod, courier_id, tracking_no, weight, delivery_charges) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`;

  const [result] = await db.execute(sql, [
    reference,
    referenceId,
    customerId,
    customerName || null,
    phone || null,
    address || null,
    city || null,
    province || null,
    cod,
    courierId,
    trackingNo || null,
    weight ?? 0,
    deliveryCharges ?? 0,
  ]);

  if (!result.insertId) {
    throw new Error("Failed to insert Delivery Details !");
  }

  return {
    deliveryId: result.insertId,
  };
};

export const deleteDeliveryRecord = async (data, db = pool) => {
  const { trackingNo } = data;

  const sql = `UPDATE delivery SET state=0 , updated_at=NOW() WHERE tracking_no=?`;

  const [result] = await db.execute(sql, [trackingNo]);

  if (result.affectedRows === 0) {
    throw new Error("Failed to Deactivate Delivery !");
  }

  return {
    trackingNo,
  };
};
