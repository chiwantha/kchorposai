import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { createCreditPayment } from "@/features/payments/service";
export async function POST(request) {
  const session = await auth();
  if (!session || ![0,1].includes(session.user?.role)) return NextResponse.json({error:"Unauthorized"},{status:401});
  try { return NextResponse.json(await createCreditPayment(await request.json())); }
  catch(error) { console.error(error); return NextResponse.json({error:error.status?error.message:"Payment could not be saved"},{status:error.status||500}); }
}
