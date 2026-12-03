import AniDiv from "@/components/animatedDiv/AniDiv";
import CustomerVIew from "@/features/customer/components/CustomerView";
import OrderCp from "@/features/orders/components/OrderCp";
import OrderDetailsVIew from "@/features/orders/components/OrderDetailsVIew";
import OrderRow from "@/features/orders/components/OrderRow";
import { loadOrder } from "@/features/orders/service";
import { get_items_for_order, get_warranties } from "@/lib/data";
import React from "react";

const page = async ({ params }) => {
  const { ord_id } = await params;
  const itemsList = await get_items_for_order(ord_id);
  const warrantyList = await get_warranties();
  const data = await loadOrder({
    ordId: ord_id,
  });

  if (!data) {
    return (
      <div className="flex flex-col space-y-4">
        {/* <BreadCrumb /> */}
        <div className="p-5 bg-red-50 text-red-700 rounded-xl">
          Error Loading {ord_id}
        </div>
      </div>
    );
  }

  // const itemsList = await get_items_for_job(job_id);
  return (
    <div className="flex flex-col space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 md:gap-4 gap-y-4 md:gap-y-0">
        <div className="col-span-2 flex flex-col space-y-4 ">
          <AniDiv delayIndex={1}>
            <CustomerVIew
              customerData={data?.customer || false}
              doc={`ORD`}
              doc_no={data?.ordHeader?.ord_no}
              display={
                data?.ordHeader?.delivery ? (
                  <div className="flex flex-col justify-center">
                    <span className="text-center">DELIVERY</span>
                    <span className="text-xs text-black">
                      {data?.ordDelivery?.tracking_no}
                    </span>
                  </div>
                ) : (
                  `PICKUP`
                )
              }
            />
          </AniDiv>

          <AniDiv delayIndex={2} className={`h-full `}>
            <OrderDetailsVIew
              headerData={data?.ordHeader || false}
              detailsData={data?.ordDetails || false}
              deliveryData={data?.ordDelivery || false}
              paymentsData={data?.payments || false}
            />
          </AniDiv>
        </div>
        <AniDiv delayIndex={3}>
          <OrderCp paymentsRes={(data?.payments)[0] || false} />
        </AniDiv>
      </div>
      <AniDiv
        delayIndex={4}
        className={`bg-white shadow-md rounded-xl p-4 animate-fade-up opacity-0`}
      >
        <OrderRow
          item_list={itemsList}
          warranty_list={warrantyList}
          defaultRows={data?.ordItems}
        />
      </AniDiv>
    </div>
  );
};

export default page;
