import pool from "@/lib/db";
import bcrypt from "bcrypt";
import { AppError } from "@/lib/error-handling";
import { COMPANY_FIELDS, CompanyData } from "@/constant/Company";
import { getCompanySettings, saveCompanySettings, findActiveAdmin, clearBusinessData } from "./repository";

const isRoot = (session, account) => session?.user?.username === "root" && account?.username === "root";

export async function loadSettings(session) {
  try {
    const admin = await findActiveAdmin(session);
    if (!admin) return { error: "Administrator access required. Sign out and sign in again with an active administrator account.", canReset: false };
    return { company: await getCompanySettings(), canReset: isRoot(session, admin) };
  } catch (error) {
    console.error("Unable to load settings:", error.code || error.message);
    return { error: "Unable to load company settings. Check the database connection and try again.", canReset: false };
  }
}

export async function updateSettings(session, input, logoFile = null, uploadLogo = null) {
  if (!(await findActiveAdmin(session))) throw new AppError("Administrator access required",403);
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new AppError("Invalid company data",400);
  const company = {};
  for (const [key,,label,max] of COMPANY_FIELDS) {
    const value = input[key] ?? '';
    if (typeof value !== 'string' || value.length > max) throw new AppError(`${label} is invalid or exceeds ${max} characters`,400);
    company[key] = value.trim();
  }
  if (!company.name) throw new AppError("Company name is required",400);
  // Only retain the stored path or restore the default; new images are uploaded server-side.
  const current = await getCompanySettings();
  if (logoFile) {
    if (!uploadLogo) throw new AppError("Logo upload unavailable",500);
    company.logo = await uploadLogo(logoFile);
  } else if (!company.logo) {
    company.logo = CompanyData.logo;
  } else if (company.logo !== current.logo && company.logo !== CompanyData.logo) {
    throw new AppError("Select a logo image using the upload field",400);
  }
  await saveCompanySettings(company);
  return {success:true, company};
}

export async function resetDatabase(session, input) {
  if (input?.confirmation !== 'RESET' || typeof input?.password !== 'string' || !input.password || input.password.length>200) throw new AppError("Type RESET and enter your root password",400);
  const db = await pool.getConnection();
  try {
    await db.beginTransaction();
    const root = await findActiveAdmin(session,db,true);
    if (!isRoot(session, root)) throw new AppError("Only the active root username may reset the database",403);
    if (!(await bcrypt.compare(input.password,root.password))) throw new AppError("Incorrect root password",403);
    const deleted = await clearBusinessData(root,db);
    await db.commit();
    return {success:true,deleted};
  } catch(error) { await db.rollback(); throw error; }
  finally { db.release(); }
}
