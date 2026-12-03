import { load_per_invoice } from "@/data/pos/terminal";
import InvoicePreviewThermal from "@/features/invoices/components/InvoicePreviewThermal";
import React from "react";

const page = async ({ params }) => {
  const { invoiceId } = await params;
  const invoiceData = await load_per_invoice(invoiceId);
  return (
    <div>
      <InvoicePreviewThermal
        invoiceData={invoiceData}
        backURL={`/pos/reports/invoices`}
      />
    </div>
  );
};

export default page;
