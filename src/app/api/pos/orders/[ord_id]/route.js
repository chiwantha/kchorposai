import { loadOrder } from "@/features/orders/service";
import { NextResponse } from "next/server";

export const GET = async (request, { params }) => {
  try {
    const { ord_id } = await params;
    const res = await loadOrder({
      ordId: ord_id,
    });

    return NextResponse.json(res, { status: 200 });
  } catch (err) {
    return NextResponse.json(
      { error: err.message },
      { status: err.status || 500 },
    );
  }
};
