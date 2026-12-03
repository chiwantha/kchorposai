"use client";
import Button from "@/components/button/Button";
import ValueDisplay from "@/components/valuedisplay/ValueDisplay";
import { useDELIVERYStore } from "@/store/deliveryStore";
import { useORDERStore } from "@/store/ordStore";
import { useEffect, useState } from "react";
import OrderDelivery from "./OrderDelivery";

const OrderDetailsVIew2 = ({ headerData, paymentsData, deliveryData }) => {
  const [tab, setTab] = useState(`DELIVERY`);
  const tabList = [
    {
      title: "Delivery",
      value: "DELIVERY",
    },
    {
      title: "Details",
      value: "DETAILS",
    },
  ];
  const section = useORDERStore((state) => state.section);

  const ordId = useORDERStore((state) => state.ordId);
  const ordStart = useORDERStore((state) => state.ordStart);
  const deadline = useORDERStore((state) => state.deadline);
  const ordFinish = useORDERStore((state) => state.ordFinish);
  const note = useORDERStore((state) => state.note);
  const paymentState = useORDERStore((state) => state.paymentState);
  const state = useORDERStore((state) => state.state);

  const setPaid = useORDERStore((state) => state.setPaid);
  const setDiscount = useORDERStore((state) => state.setDiscount);
  const setHeaderField = useORDERStore((state) => state.setHeaderField);

  useEffect(() => {
    //Header Data
    setTab(headerData?.delivery ? `DELIVERY` : "DETAILS");
    setDiscount(headerData?.discount || 0);
    setHeaderField(`ordId`, headerData?.id);
    setHeaderField(`ordNo`, headerData?.ord_no);
    setHeaderField(`invNo`, headerData?.invoice_id);
    setHeaderField(`type`, headerData?.type);
    setHeaderField(`delivery`, headerData?.delivery);
    setHeaderField(`fullfillment`, headerData?.fulfillment);
    setHeaderField(`note`, headerData?.note);
    setHeaderField(`section`, headerData?.state == 3 ? "HEADER" : "ITEMS");
    setHeaderField(`state`, headerData?.state);
    setHeaderField(`paymentState`, headerData?.payment_state);
    setHeaderField(`invoiceBalance`, headerData?.invoice_balance);

    //Delivery Data
    setHeaderField("cod", deliveryData?.cod);
    setHeaderField("courierId", deliveryData?.courier_id);
    setHeaderField("trackingNo", deliveryData?.tracking_no);
    setHeaderField("totalWeight", Number(deliveryData?.weight));
    setHeaderField(
      "deliveryCharges",
      Number(deliveryData?.delivery_charges || 0),
    );

    if (Array.isArray(paymentsData)) {
      const totalPaid = paymentsData.reduce(
        (total, payment) => total + Number(payment.amount || 0),
        0,
      );

      setPaid(totalPaid);
      setHeaderField("sourceAdvance",paymentsData.filter(p=>p.reference==="ORD").reduce((sum,p)=>sum+Number(p.amount),0));
    } else {
      setPaid("0.00");
      setHeaderField("sourceAdvance",0);
    }
  }, [headerData, paymentsData, deliveryData]);

  return (
    <div className="flex flex-col gap-4 h-full">
      <div className="flex gap-2">
        {tabList.map((btn, index) => (
          <Button
            key={index}
            name={btn.title}
            bg={
              tab === btn.value
                ? `bg-amber-500 hover:bg-amber-600 text-white`
                : `bg-gray-200 hover:bg-gray-300 text-gray-600`
            }
            click={() => setTab(btn.value)}
          />
        ))}
        <div className="w-full h-full rounded-xl bg-gray-200 flex items-center justify-center uppercase text-gray-500">
          Order Details Here
        </div>
      </div>
      <div className="relative rounded-xl p-4 bg-white h-full shadow-md">
        {tab === "DETAILS" && (
          <div className=" flex flex-col gap-4 h-full">
            <div className="grid grid-cols-3 gap-4">
              <ValueDisplay
                className={`bg-red-100 p-4`}
                title={`Deadline`}
                value={`0000-00-00`}
                valueClassName={`text-lg`}
              />
              <ValueDisplay
                className={`bg-gray-50 p-4`}
                title={`Start`}
                value={ordStart}
                valueClassName={`text-lg`}
              />
              <ValueDisplay
                className={`bg-gray-50 p-4`}
                title={`Finish`}
                value={ordFinish}
                valueClassName={`text-lg`}
              />
            </div>
            <ValueDisplay
              className={`bg-gray-100 p-4 h-full flex flex-col justify-start`}
              title={`Note`}
              value={note}
              valueClassName={`text-lg`}
            />
          </div>
        )}

        {tab === "DELIVERY" && (
          <OrderDelivery deliveryData={deliveryData || []} />
        )}
      </div>
    </div>
  );
};

export default OrderDetailsVIew2;
