import pool from "@/lib/db";
import { CompanyData, COMPANY_FIELDS } from "@/constant/Company";

export async function getCompanySettings(db = pool) {
  const [rows] = await db.execute(
    `SELECT ${COMPANY_FIELDS.map(([key, column]) => `\`${column}\` AS \`${key}\``).join(", ")} FROM mst_company WHERE id=1`,
  );
  return { ...CompanyData, ...(rows[0] || {}) };
}

// Read-only branding must not take down layouts when settings storage is unavailable.
export async function getCompanyDisplay() {
  try {
    return await getCompanySettings();
  } catch (error) {
    console.error("Company settings unavailable:", error.code || error.message);
    return { ...CompanyData, settingsUnavailable: true };
  }
}

export async function saveCompanySettings(data, db = pool) {
  const columns = COMPANY_FIELDS.map(([, column]) => `\`${column}\``);
  await db.execute(
    `INSERT INTO mst_company (id,${columns.join(",")}) VALUES (1,${columns.map(() => "?").join(",")}) ON DUPLICATE KEY UPDATE ${columns.map((c) => `${c}=VALUES(${c})`).join(",")}`,
    COMPANY_FIELDS.map(([key]) => data[key]),
  );
}

// Children before parents. Fixed allowlist; no user-controlled SQL identifiers.
export const RESET_TABLES = [
  "trn_payments",
  "trn_expenses",
  "delivery",
  "inv_details",
  "job_details",
  "job_items",
  "ord_items",
  "inv_header",
  "job_header",
  "ord_header",
  "adj_details",
  "adj_header",
  "grn_details",
  "grn_header",
  "stock_items_serials",
  "stock_movements",
  "stock",
  "mst_items_bom",
  "mst_items",
  "customers",
  "mst_suppliers",
  "mst_brand",
  "mst_category",
  "mst_warranty",
  "mst_courier",
];

export async function clearBusinessData(root, db) {
  const deleted = {};
  for (const table of RESET_TABLES) {
    const [result] = await db.execute(`DELETE FROM \`${table}\``);
    deleted[table] = result.affectedRows;
  }
  // Preserve the current root login, employee and designation. Keep FK checks enabled.
  const [users] = await db.execute("DELETE FROM emp_users WHERE id<>?", [
    root.user_id,
  ]);
  deleted.emp_users = users.affectedRows;
  await db.execute("UPDATE emp_master SET created_by=?", [root.emp_id]);
  const [employees] = await db.execute("DELETE FROM emp_master WHERE id<>?", [
    root.emp_id,
  ]);
  deleted.emp_master = employees.affectedRows;
  const [designations] = await db.execute(
    "DELETE FROM emp_designation WHERE id<>?",
    [root.designation_id],
  );
  deleted.emp_designation = designations.affectedRows;
  return deleted;
}

export async function findActiveAdmin(session, db = pool, lock = false) {
  const user = session?.user;
  const employeeId = Number(user?.id);
  if (
    !user ||
    Number(user.role) !== 1 ||
    !Number.isSafeInteger(employeeId) ||
    employeeId <= 0
  )
    return null;
  // NextAuth stores the employee id, not emp_users.id. Match the login's active-account rules.
  // An older session without a username must sign in again; never guess its account.
  if (typeof user.username !== "string" || !user.username.trim()) return null;
  const [[row]] = await db.execute(
    `SELECT eu.id AS user_id, eu.username, eu.emp_id, eu.password, em.designation_id, ed.designation
    FROM emp_users eu JOIN emp_master em ON em.id=eu.emp_id JOIN emp_designation ed ON ed.id=em.designation_id
    WHERE eu.emp_id=? AND eu.username=? AND eu.role=1 AND eu.state=1 AND em.state=1 LIMIT 1${lock ? " FOR UPDATE" : ""}`,
    [employeeId, user.username],
  );
  return row || null;
}
