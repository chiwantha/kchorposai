import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { updateSettings } from "@/features/settings/service";

export async function PUT(request) {
  try {
    return NextResponse.json(await updateSettings(await auth(),await request.json()));
  } catch(error) {
    console.error('Update settings failed',error.message);
    return NextResponse.json({error:error.status?error.message:'Unable to save company settings'},{status:error.status||500});
  }
}
