import { createDelivery, deleteDelivery } from "@/features/delivery/service";
import { NextResponse } from "next/server";

export const POST = async (request) => {
  try {
    const data = await request.json();
    // console.log(data);
    await createDelivery(data);
    return NextResponse.json({ success: true }, { status: 200 });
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
    // console.log(data);
    await deleteDelivery(data);
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (err) {
    console.log(err);
    return NextResponse.json(
      { error: err.message },
      { status: err.status || 500 },
    );
  }
};
