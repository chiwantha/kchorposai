import { getRptInvoiceList } from "@/features/invoices/repository";

export const load_rpt_invoice_list = async () => {
  const { RptInvList } = await getRptInvoiceList({});
  return RptInvList;
};
