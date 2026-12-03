import { NextResponse } from "next/server";
import { createExpense, voidExpense } from "@/features/expenses/service";

export const POST = async (request) => {
  try {
    // DATA
    const data = await request.json();
    await createExpense(data);
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (err) {
    console.log(err);
    return NextResponse.json(
      { error: err.message },
      { status: err.status || 500 },
    );
  }
};

export const PUT = async (request) => {
  try {
    // DATA
    const data = await request.json();
    await voidExpense(data);
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (err) {
    console.log(err);
    return NextResponse.json(
      { error: err.message },
      { status: err.status || 500 },
    );
  }
};
