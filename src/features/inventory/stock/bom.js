import { updateStock, insertMovement } from "./repository";
import { AppError } from "@/lib/error-handling";

// Resolve from the database, never from the browser's item type or cost.
export async function resolveSaleItem(item, db) {
  const quantity = Number(item.quantity);
  if (!Number.isSafeInteger(quantity) || quantity <= 0) throw new AppError("Invalid item quantity", 400);
  const [[master]] = await db.execute("SELECT id, name, type, cost, is_bom, is_serial, state FROM mst_items WHERE id=? FOR UPDATE", [item.itemId]);
  if (!master || Number(master.state) !== 1) throw new AppError("Item not available", 400);
  if (!Number(master.is_bom)) return { cost: Number(master.cost), serial: Number(master.is_serial), parts: master.type === "P" ? [{ itemId: master.id, quantity }] : [] };
  const [rows] = await db.execute(`SELECT b.material_item_id AS itemId, b.quantity, m.cost, m.type, m.state, m.is_bom, m.is_serial FROM mst_items_bom b JOIN mst_items m ON m.id=b.material_item_id WHERE b.parent_item_id=? ORDER BY b.material_item_id FOR UPDATE`, [master.id]);
  if (!rows.length || rows.some(r => Number(r.state)!==1 || Number(r.is_bom) || Number(r.is_serial) || r.type!=="P" || !Number.isFinite(Number(r.cost)) || Number(r.cost)<0 || Number(r.quantity)<=0)) throw new AppError(`Invalid BOM materials for ${master.name}; use active, non-serial stock items`, 400);
  const cost = Number(rows.reduce((sum,r)=>sum+Number(r.cost)*Number(r.quantity),0).toFixed(4));
  return { cost, serial: 0, parts: rows.map(r=>({itemId:r.itemId, quantity:Number((Number(r.quantity)*quantity).toFixed(4))})) };
}

export async function consumeSaleItem(resolved, reference, referenceId, db) {
  for (const part of resolved.parts) {
    await updateStock({...part,type:"OUT"},db);
    await insertMovement({...part,type:"OUT",reference,referenceId},db);
  }
}

// The movement ledger is the historical material snapshot. Do not use today's recipe to reverse yesterday's sale.
export async function reverseSaleStock(reference, referenceId, db) {
  const [rows] = await db.execute(`SELECT item_id AS itemId, SUM(CASE WHEN type='OUT' THEN quantity ELSE -quantity END) AS quantity FROM stock_movements WHERE reference=? AND reference_id=? AND state=1 GROUP BY item_id HAVING quantity > 0 ORDER BY item_id`,[reference,referenceId]);
  for (const part of rows) {
    await updateStock({...part,type:"IN"},db);
    await insertMovement({...part,type:"IN",reference,referenceId,note:"Reverse Stock"},db);
  }
}
