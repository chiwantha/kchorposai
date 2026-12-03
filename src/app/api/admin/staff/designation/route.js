import {
  createDesignation,
  deactivateDesignation,
  loadDesignationsList,
  updateDesignation,
} from "@/features/staff/service";
import { NextResponse } from "next/server";

export const GET = async () => {
  try {
    const res = await loadDesignationsList();

    return NextResponse.json(res, { status: 200 });
  } catch (err) {
    return NextResponse.json(
      { error: err.message },
      { status: err.status || 500 },
    );
  }
};

export const POST = async (request) => {
  try {
    const data = await request.json();
    await createDesignation(data);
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
    const data = await request.json();
    await updateDesignation(data);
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
    await deactivateDesignation(data);
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (err) {
    console.log(err);
    return NextResponse.json(
      { error: err.message },
      { status: err.status || 500 },
    );
  }
};
