import { createInvoice } from "@/features/invoices/service";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";

export const POST = async (request) => {
  try {
    const session=await auth();
    if (!session || ![0,1].includes(Number(session.user?.role)) || !Number.isSafeInteger(Number(session.user?.id))) return NextResponse.json({error:"Unauthorized"},{status:401});
    const data = await request.json();
    if (!data?.header) return NextResponse.json({error:"Invalid invoice"},{status:400});
    data.header.userId=Number(session.user.id);
    const res = await createInvoice(data);
    return NextResponse.json(
      { success: true, invNo: res?.invoice_no },
      { status: 200 },
    );
  } catch (err) {
    console.log(err);
    return NextResponse.json(
      { error: err.message },
      { status: err.status || 500 },
    );
  }
};
