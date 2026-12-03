import { createEmployee, deactivateEmployee } from "@/features/staff/service";
import { NextResponse } from "next/server";

export const POST = async (request) => {
  try {
    const data = await request.json();
    const response = await createEmployee(data);
    return NextResponse.json({ success: true, ...response }, { status: 200 });
  } catch (err) {
    console.log(err);
    return NextResponse.json(
      { error: err.message },
      { status: err.status || 500 },
    );
  }
};

export const DELETE = async (request) => {
  try {
    const data = await request.json();
    const response = await deactivateEmployee(data);
    return NextResponse.json({ success: true, ...response }, { status: 200 });
  } catch (err) {
    console.log(err);
    return NextResponse.json(
      { error: err.message },
      { status: err.status || 500 },
    );
  }
};
