import CreditPayments from "@/features/payments/components/CreditPayments";
import { loadOutstandingInvoices } from "@/features/payments/service";
export const dynamic = "force-dynamic";
export default async function PaymentsPage() {
  const rows = await loadOutstandingInvoices();
  return <CreditPayments rows={rows}/>;
}
