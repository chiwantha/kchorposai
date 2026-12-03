import "server-only";
import { query } from "@/lib/db";

// Shared by the server page and the GET API.
export const load_master_items = async (itemId = null) => {
  const sql = `
    SELECT
      i.*,
      c.name AS category,
      c.id AS category_id,
      br.name AS brand,
      br.id AS brand_id,
      COALESCE(w.name, '-') AS warranty_name,
      bc.material_cost AS bom_cost,
      bm.material_item_id AS bom_material_id,
      bm.quantity AS bom_quantity
    FROM mst_items i
    INNER JOIN mst_category c ON i.category_id = c.id
    LEFT JOIN mst_brand br ON i.brand_id = br.id
    LEFT JOIN mst_warranty w ON i.warranty_id = w.id
    LEFT JOIN (
      SELECT b.parent_item_id,
        CASE
          WHEN SUM(CASE WHEN m.state = 1 AND m.is_bom = 0
                         AND m.cost IS NOT NULL AND m.cost >= 0
                        THEN 0 ELSE 1 END) = 0
          THEN ROUND(SUM(b.quantity * m.cost), 4)
          ELSE NULL
        END AS material_cost
      FROM mst_items_bom b
      LEFT JOIN mst_items m ON m.id = b.material_item_id
      GROUP BY b.parent_item_id
    ) bc ON bc.parent_item_id = i.id
    LEFT JOIN mst_items_bom bm
      ON bm.parent_item_id = i.id AND i.is_bom = 1
    WHERE i.state = 1
    ${itemId == null ? "" : "AND i.id = ?"}
    ORDER BY i.id, bm.id
  `;

  const rows = await query(sql, itemId == null ? [] : [itemId]);
  if (!Array.isArray(rows)) throw new Error("Unable to load master items");

  const itemMap = new Map();
  for (const row of rows) {
    const { bom_cost, bom_material_id, bom_quantity, ...item } = row;
    const key = String(item.id);
    if (!itemMap.has(key)) {
      itemMap.set(key, {
        ...item,
        is_bom: Number(item.is_bom ?? 0),
        cost: Number(item.is_bom) === 1 ? bom_cost : item.cost,
        bom_materials: [],
      });
    }
    if (bom_material_id != null) {
      itemMap.get(key).bom_materials.push({
        material_item_id: Number(bom_material_id),
        quantity: String(bom_quantity),
      });
    }
  }
  return Array.from(itemMap.values());
};
