import OrderGrid from "@/features/orders/components/OrderGrid";
import { loadOrderList } from "@/features/orders/service";

export const dynamic = "force-dynamic";

const PosOrderPage = async () => {
  const orderList = await loadOrderList();
  return (
    <div className="flex flex-col space-y-4">
      {/* <BreadCrumb /> */}
      <OrderGrid orderList={orderList} />
    </div>
  );
};

export default PosOrderPage;
