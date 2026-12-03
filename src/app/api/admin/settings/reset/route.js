import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { resetDatabase } from "@/features/settings/service";

export async function POST(request) {
  try {
    return NextResponse.json(await resetDatabase(await auth(),await request.json()));
  } catch(error) {
    console.error('Database reset failed',error.message);
    return NextResponse.json({error:error.status?error.message:'Unable to confirm database reset. Check the database before retrying.'},{status:error.status||500});
  }
}
