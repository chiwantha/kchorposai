import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { AppError } from "@/lib/error-handling";
import { updateSettings } from "@/features/settings/service";
import { storeCompanyLogo } from "@/features/settings/logoStorage";
export const runtime = "nodejs";
export async function PUT(request) {
  try {
    const session = await auth();
    if (!session?.user || Number(session.user.role)!==1) throw new AppError("Administrator access required",403);
    let company, file = null;
    try {
      if (request.headers.get("content-type")?.includes("multipart/form-data")) {
        const data = await request.formData();
        company = JSON.parse(data.get("company"));
        file = data.get("logo");
      } else company = await request.json();
    } catch { throw new AppError("Invalid settings request",400); }
    return NextResponse.json(await updateSettings(session,company,file,storeCompanyLogo));
  } catch(error) {
    console.error('Update settings failed',error.message);
    return NextResponse.json({error:error.status?error.message:'Unable to save company settings'},{status:error.status||500});
  }
}
