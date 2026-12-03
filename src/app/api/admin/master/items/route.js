import pool from "@/lib/db";
import { load_master_items } from "@/data/admin/item-master-bom";
import { generateNames, saveImage } from "@/lib/helper";
import { NextResponse } from "next/server";

const errorResponse = (err) => {
  console.error("Item Master Error:", err);

  return NextResponse.json(
    {
      error: err.status ? err.message : "Internal Server Error !",
    },
    {
      status: err.status || 500,
    },
  );
};

const fail = (message, status = 400) => {
  throw Object.assign(new Error(message), { status });
};

// READ BOM DATA
const readBom = (data) => {
  const flag = data.get("is_bom");

  if (flag !== "0" && flag !== "1") {
    fail("Invalid BOM selection !");
  }

  const isBom = Number(flag);

  if (isBom === 0) {
    return { isBom, materials: [] };
  }

  let materials;

  try {
    materials = JSON.parse(data.get("bom_materials") || "[]");
  } catch {
    fail("Invalid BOM data !");
  }

  if (!Array.isArray(materials) || materials.length === 0) {
    fail("Please add BOM materials !");
  }

  const ids = new Set();

  materials = materials.map((item) => {
    const materialId = Number(item?.material_item_id);
    const quantity = String(item?.quantity ?? "");

    if (!Number.isSafeInteger(materialId) || materialId <= 0) {
      fail("Invalid material item !");
    }

    if (!/^\d{1,8}(\.\d{1,4})?$/.test(quantity) || Number(quantity) <= 0) {
      fail("Invalid material quantity !");
    }

    if (ids.has(materialId)) {
      fail("Duplicate material items !");
    }

    ids.add(materialId);

    return {
      material_item_id: materialId,
      quantity,
    };
  });

  return { isBom, materials };
};

// DATABASE TRANSACTION
const withTransaction = async (callback) => {
  const db = await pool.getConnection();

  try {
    await db.beginTransaction();

    const result = await callback(db);

    await db.commit();

    return result;
  } catch (err) {
    await db.rollback();
    throw err;
  } finally {
    db.release();
  }
};

// VALIDATE BOM MATERIALS
const validateBomMaterials = async (db, parentId, materials) => {
  if (materials.length === 0) return;

  const ids = materials.map((item) => item.material_item_id);

  if (ids.includes(Number(parentId))) {
    fail("Item cannot contain itself !");
  }

  const placeholders = ids.map(() => "?").join(",");

  const [items] = await db.query(
    `SELECT id, name, cost, is_bom, state, type, is_serial
     FROM mst_items
     WHERE id IN (${placeholders})
     FOR UPDATE`,
    ids,
  );

  if (items.length !== ids.length) {
    fail("One or more materials not found !");
  }

  for (const item of items) {
    if (Number(item.state) !== 1) {
      fail(`${item.name} is inactive !`);
    }

    if (item.type !== "P" || Number(item.is_serial)) fail(`${item.name} must be a non-serial stock item !`);

    if (Number(item.is_bom) === 1) {
      fail(`${item.name} is already a BOM item !`);
    }

    if (
      item.cost == null ||
      !Number.isFinite(Number(item.cost)) ||
      Number(item.cost) < 0
    ) {
      fail(`${item.name} has an invalid cost !`);
    }
  }
};

// CHECK MATERIAL USAGE
const checkBomUsage = async (db, id) => {
  const [rows] = await db.query(
    `SELECT p.id, p.name
     FROM mst_items_bom b
     INNER JOIN mst_items p
       ON p.id = b.parent_item_id
     WHERE b.material_item_id = ?
       AND p.state = 1
       AND p.is_bom = 1
     LIMIT 1
     FOR UPDATE`,
    [id],
  );

  if (rows.length > 0) {
    fail(`This item is used in BOM: ${rows[0].name}`, 409);
  }
};

// SAVE BOM MATERIALS
const saveBomMaterials = async (db, itemId, materials) => {
  await db.query(
    `DELETE FROM mst_items_bom
     WHERE parent_item_id = ?`,
    [itemId],
  );

  if (materials.length === 0) return;

  const values = materials.map((item) => [
    itemId,
    item.material_item_id,
    item.quantity,
  ]);

  await db.query(
    `INSERT INTO mst_items_bom
      (parent_item_id, material_item_id, quantity)
     VALUES ?`,
    [values],
  );
};

export const GET = async (request) => {
  try {
    const rawId = new URL(request.url).searchParams.get("id");
    const id = rawId === null ? null : Number(rawId);
    if (id !== null && (!Number.isSafeInteger(id) || id <= 0)) {
      fail("Invalid item ID !");
    }

    const data = await load_master_items(id);
    if (id !== null) {
      if (data.length === 0) fail("Item Not Found !", 404);
      return NextResponse.json(data[0], { status: 200 });
    }
    return NextResponse.json(data, { status: data.length ? 200 : 404 });
  } catch (err) {
    return errorResponse(err);
  }
};

const saveItem = async (request, isEdit = false) => {
  try {
    const data = await request.formData();

    const id = Number(data.get("id"));
    const code = data.get("code") || null;
    const weight = data.get("weight") || null;
    const name = data.get("name");
    const brand = data.get("brand") || null;
    const category = data.get("category");
    const description = data.get("description") || null;

    const warrantyValue = data.get("warranty");

    const warranty =
      !warrantyValue || warrantyValue === "null" ? null : Number(warrantyValue);

    const selling = data.get("selling");
    const reorder = data.get("reorder") || null;
    const serial = data.get("serial");
    const is_selling_flex = data.get("is_selling_flex");
    const type = data.get("type");
    const online = data.get("online");
    const image = data.get("image");

    if (isEdit && (!Number.isSafeInteger(id) || id <= 0)) {
      fail("Id Not Found !", 404);
    }

    // BOM DATA
    const { isBom, materials } = readBom(data);
    if (isBom === 1 && (type !== "P" || Number(serial))) fail("BOM items must be non-serial products !");

    // Regular item = manual cost
    // BOM item = dynamic cost
    const cost = isBom === 1 ? "0" : data.get("cost");

    if (isBom === 0 && !/^\d+(\.\d{1,4})?$/.test(String(cost ?? ""))) {
      fail("Invalid item cost !");
    }

    // YOUR EXISTING IMAGE LOGIC
    let savedImage = null;

    if (image) {
      if (image instanceof File) {
        savedImage = await saveImage(
          image,
          generateNames(image.name),
          `/master/items`,
        );

        savedImage = savedImage?.fileUrl ?? null;
      } else if (typeof image === "string") {
        savedImage = image;
      }
    }

    const result = await withTransaction(async (db) => {
      let itemId;

      // Validate existing item before update
      if (isEdit) {
        const [existing] = await db.query(
          `SELECT id, is_bom
           FROM mst_items
           WHERE id = ? AND state = 1
           FOR UPDATE`,
          [id],
        );

        if (existing.length === 0) {
          fail("Item Not Found !", 404);
        }

        if (isBom === 1) {
          await checkBomUsage(db, id);
        }
      }

      // Validate BOM materials
      if (isBom === 1) {
        await validateBomMaterials(db, isEdit ? id : null, materials);
      }

      const values = [
        code,
        weight,
        name,
        description,
        savedImage,
        category,
        brand,
        warranty,
        cost,
        selling,
        is_selling_flex,
        serial,
        reorder,
        type,
        online,
        isBom,
      ];

      if (isEdit) {
        // UPDATE ITEM
        const sql = `
          UPDATE mst_items SET
            code = ?,
            weight = ?,
            name = ?,
            description = ?,
            image = ?,
            category_id = ?,
            brand_id = ?,
            warranty_id = ?,
            cost = ?,
            selling = ?,
            is_selling_flex = ?,
            is_serial = ?,
            reorder_level = ?,
            type = ?,
            online = ?,
            is_bom = ?
          WHERE id = ?
        `;

        await db.query(sql, [...values, id]);

        itemId = id;
      } else {
        // CREATE ITEM
        const sql = `
          INSERT INTO mst_items (
            code,
            weight,
            name,
            description,
            image,
            category_id,
            brand_id,
            warranty_id,
            cost,
            selling,
            is_selling_flex,
            is_serial,
            reorder_level,
            type,
            online,
            is_bom
          )
          VALUES (
            ?,?,?,?,?,?,?,?,
            ?,?,?,?,?,?,?,?
          )
        `;

        const [res] = await db.query(sql, values);

        if (!res.insertId) {
          fail("Insert Failed !");
        }

        itemId = res.insertId;
      }

      // SAVE / UPDATE BOM MATERIALS
      await saveBomMaterials(db, itemId, isBom === 1 ? materials : []);

      // Calculate actual cost from database
      let actualCost = cost;

      if (isBom === 1) {
        const [rows] = await db.query(
          `SELECT
             SUM(b.quantity * m.cost) AS cost
           FROM mst_items_bom b
           INNER JOIN mst_items m
             ON m.id = b.material_item_id
           WHERE b.parent_item_id = ?`,
          [itemId],
        );

        actualCost = rows[0].cost;
      }

      return {
        id: itemId,
        cost: actualCost,
      };
    });

    return NextResponse.json(
      {
        success: true,
        ...result,
      },
      { status: 200 },
    );
  } catch (err) {
    return errorResponse(err);
  }
};

export const POST = async (request) => {
  return saveItem(request, false);
};

export const PUT = async (request) => {
  return saveItem(request, true);
};

export const DELETE = async (request) => {
  try {
    const data = await request.formData();
    const id = Number(data.get("id"));

    if (!Number.isSafeInteger(id) || id <= 0) {
      fail("Id Not Found !", 404);
    }

    await withTransaction(async (db) => {
      const [items] = await db.query(
        `SELECT id
         FROM mst_items
         WHERE id = ? AND state = 1
         FOR UPDATE`,
        [id],
      );

      if (items.length === 0) {
        fail("Item Not Found !", 404);
      }

      // Prevent deleting materials used in active BOMs
      await checkBomUsage(db, id);

      const [res] = await db.query(
        `UPDATE mst_items
         SET state = 0
         WHERE id = ?`,
        [id],
      );

      if (res.affectedRows === 0) {
        fail("Delete Failed !");
      }
    });

    return NextResponse.json(
      {
        message: "Deleted",
        id,
      },
      { status: 200 },
    );
  } catch (err) {
    return errorResponse(err);
  }
};
