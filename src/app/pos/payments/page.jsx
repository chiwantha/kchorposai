import CreditPayments from "@/features/payments/components/CreditPayments";
import { loadOutstandingInvoices } from "@/features/payments/service";
export const dynamic = "force-dynamic";
export default async function PaymentsPage({searchParams}) {
  const rows = await loadOutstandingInvoices();
  const params=await searchParams;
  return <CreditPayments rows={rows} initialInvoiceId={params?.invoiceId}/>;
}
