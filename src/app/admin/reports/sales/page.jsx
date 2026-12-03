import RptAdminSales from "@/features/report/sales/components/RptAdminSales";
import { Suspense } from "react";

// Example route: change this page path to match your admin routing tree.
export default function SalesReportPage() {
  return (
    <Suspense
      fallback={<div className="p-6 text-slate-500">Loading report...</div>}
    >
      <RptAdminSales />
    </Suspense>
  );
}
