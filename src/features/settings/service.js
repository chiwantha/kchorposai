import pool from "@/lib/db";
import bcrypt from "bcrypt";
import { AppError } from "@/lib/error-handling";
import { COMPANY_FIELDS } from "@/constant/Company";
import { getCompanySettings, saveCompanySettings, findActiveAdmin, clearBusinessData } from "./repository";

export async function loadSettings(session) {
  const admin = await findActiveAdmin(session);
  if (!admin) throw new AppError("Administrator access required",403);
  return { company: await getCompanySettings(), canReset: admin.designation.toLowerCase()==='root' };
}

export async function updateSettings(session, input) {
  if (!(await findActiveAdmin(session))) throw new AppError("Administrator access required",403);
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new AppError("Invalid company data",400);
  const company = {};
  for (const [key,,label,max] of COMPANY_FIELDS) {
    const value = input[key] ?? '';
    if (typeof value !== 'string' || value.length > max) throw new AppError(`${label} is invalid or exceeds ${max} characters`,400);
    company[key] = value.trim();
  }
  if (!company.name) throw new AppError("Company name is required",400);
  // Next Image must use a local public file; no arbitrary external URLs.
  if (company.logo && (!/^\/[a-zA-Z0-9_./-]+\.(png|jpe?g|webp|gif|svg|ico)$/i.test(company.logo) || company.logo.startsWith('//') || company.logo.split('/').includes('..'))) throw new AppError("Logo must be a local public image path",400);
  await saveCompanySettings(company);
  return {success:true};
}

export async function resetDatabase(session, input) {
  if (input?.confirmation !== 'RESET' || typeof input?.password !== 'string' || !input.password || input.password.length>200) throw new AppError("Type RESET and enter your root password",400);
  const db = await pool.getConnection();
  try {
    await db.beginTransaction();
    const root = await findActiveAdmin(session,db,true);
    if (!root || root.designation.toLowerCase()!=='root') throw new AppError("Only an active Root administrator may reset the database",403);
    if (!(await bcrypt.compare(input.password,root.password))) throw new AppError("Incorrect root password",403);
    const deleted = await clearBusinessData(root,db);
    await db.commit();
    return {success:true,deleted};
  } catch(error) { await db.rollback(); throw error; }
  finally { db.release(); }
}
