import Terminal from "@/features/invoices/components/Terminal";
import { loadOrderListDrowdown } from "@/features/orders/service";
import { get_customers, get_items, get_jobs, get_warranties, get_quotations } from "@/lib/data";

const TerminalPage = async () => {
  const customersList = await get_customers();
  const itemsList = await get_items();
  const jobList = await get_jobs();
  const warrantyList = await get_warranties();
  const orderList = await loadOrderListDrowdown();
  const quotationList = await get_quotations();

  return (
    <Terminal
      customersList={customersList}
      itemsList={itemsList}
      jobList={jobList}
      warrantyList={warrantyList}
      orderList={orderList}
      quotationList={quotationList}
    />
  );
};

export default TerminalPage;
