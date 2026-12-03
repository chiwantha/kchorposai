import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import pool from "@/lib/db";
export async function GET(request,{params}) {
  const session=await auth(); if(!session || ![0,1].includes(session.user?.role)) return NextResponse.json({error:"Unauthorized"},{status:401});
  const {id}=await params;
  const [[header]]=await pool.execute("SELECT * FROM inv_header WHERE id=? AND doc_type='QUOTATION' AND state='ACTIVE'",[id]);
  if(!header)return NextResponse.json({error:"Quotation not found"},{status:404});
  const [items]=await pool.execute("SELECT d.*,m.type AS item_type,m.is_serial AS serial,w.duration AS warranty_duration FROM inv_details d JOIN mst_items m ON m.id=d.item_id LEFT JOIN mst_warranty w ON w.id=d.warranty_id WHERE d.header_id=? AND d.state=1",[id]);
  return NextResponse.json({header,items});
}
