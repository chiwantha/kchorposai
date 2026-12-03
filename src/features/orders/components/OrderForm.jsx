"use client";
import AniDiv from "@/components/animatedDiv/AniDiv";
import SelectCustomer from "@/features/customer/components/SelectCustomer";
import React, { useEffect, useState } from "react";
import NextInput from "@/components/form/nextinput/NextInput";
import Separator from "@/components/separator/Separator";
import OrderRow from "./OrderRow";
import { useORDERStore } from "@/store/ordStore";
import Button from "@/components/button/Button";
import ComboboxAdapter from "@/components/ui/combobox-adapter";
import { useCUSTOMERStore } from "@/store/customerStore";
import { toast } from "react-toastify";
import { RefreshCcw } from "lucide-react";
import { validateFields } from "@/lib/validation";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useDELIVERYStore } from "@/store/deliveryStore";

const OrderForm = ({ form_props }) => {
  const router = useRouter();
  const { customersList, itemsList, warrantyList, courierList } =
    form_props || {};
  const [pending, setPending] = useState(false);
  const { data: userData } = useSession();

  const delivery = useORDERStore((state) => state.delivery);
  const freeDelivery = useORDERStore((state) => state.freeDelivery);

  const paymentMethod = useORDERStore((state) => state.paymentMethod);
  const note = useORDERStore((state) => state.note);

  const grossTotal = useORDERStore((state) => state.grossTotal);
  const discount = useORDERStore((state) => state.discount);
  const netTotal = useORDERStore((state) => state.netTotal);
  const paid = useORDERStore((state) => state.paid);
  const balance = useORDERStore((state) => state.balance);

  const setFreeDelivery = useORDERStore((state) => state.setFreeDelivery);
  const setPaid = useORDERStore((state) => state.setPaid);
  const setDiscount = useORDERStore((state) => state.setDiscount);
  const setHeaderField = useORDERStore((state) => state.setHeaderField);
  const resetORDER = useORDERStore((state) => state.resetORDER);
  const resetCustomer = useCUSTOMERStore((state) => state.resetCustomer);

  const totalWeight = useDELIVERYStore((state) => state.weight);

  useEffect(() => {
    resetORDER();
    resetCustomer();
  }, []);

  const handleCrud = async () => {
    setPending(true);

    try {
      let validation;
      const customerData = useCUSTOMERStore.getState();
      const orderData = useORDERStore.getState();

      // Validate Customer
      if (customerData.customerState == 0) {
        validation = validateFields(customerData, ["customerId"]);
        if (!validation.isValid) {
          toast.error("Please Select a Customer !");
          return;
        }
      } else {
        validation = validateFields(customerData, [
          "firstName",
          "lastName",
          "phone",
        ]);
        if (!validation.isValid) {
          toast.error("Customer Id Missing !");
          return;
        }
      }

      // Validate Delivery
      if (delivery) {
        validation = validateFields(customerData, [
          "province",
          "city",
          "address",
        ]);

        if (!validation.isValid) {
          toast.error("Customer Address Missing !");
          return;
        }

        validation = validateFields(orderData, ["freeDelivery"]);

        if (!validation.isValid) {
          toast.error("Delivery Payment Data Missings !");
          return;
        }
      }

      // Validate Advance
      if (paid) {
        if (!paymentMethod) {
          toast.error("Missing Advance Payment Method !");
          return;
        }

        if (Number(paid) >= Number(netTotal)) {
          toast.warning("Dont Use Full-Payment As Advance");
          return;
        }
      }

      // Validate Items
      if (orderData?.rows.length <= 0) {
        toast.warning("Please Add One or More Items !");
        return;
      } else {
        for (const row of orderData?.rows) {
          if (!row.itemId) {
            toast.error(`Select Valid Item!`);
            return;
          }

          if (!row.selling) {
            toast.error(`Missing Selling Price on ${row?.itemName} !`);
            return;
          }

          if (!row.cost && row.item_type === `P`) {
            toast.error(`Missing Unit Cost on ${row?.itemName} !`);
            return;
          }

          if (!row.quantity) {
            toast.error(`Missing Quantity on ${row?.itemName} !`);
            return;
          }

          if (row.serial) {
            const validSerials = row.serials.filter(
              (serial) => serial?.trim() !== "",
            );

            if (validSerials.length !== row.quantity) {
              toast.error(
                `Mismatch in serial and quantity on ${row?.itemName} !`,
              );
              return;
            }
          }
        }
      }

      // Validate Header
      validation = validateFields(orderData, ["grossTotal", "netTotal"]);
      if (!validation.isValid) {
        toast.error("Invalid Totals !");
        return;
      }

      const res = await fetch(`/api/pos/orders`, {
        method: `POST`,
        body: JSON.stringify({
          customer: customerData,
          header: {
            type: "POS",
            delivery: orderData.delivery,
            freeDelivery: orderData.freeDelivery,
            grossTotal: orderData.grossTotal,
            discount: orderData.discount,
            netTotal: orderData.netTotal,
            fullFillment: orderData.fullfillment,
            userId: userData?.user?.id,
          },
          details: {
            note: orderData.note,
          },
          payment: {
            advance: orderData.paid,
            paymentMethod: orderData.paymentMethod,
          },
          items: orderData.rows,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error("Place Order failed!");

        if (data.error) {
          toast.warning(data.error);
        }

        return;
      }

      toast.success(`Saved !`);
      router.push(`/pos/orders/${data?.ordId}`);
    } catch (err) {
      console.log("Operation Failed:", err);
      toast.error("Place Order Filed !");
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Very Top Line */}
      <div className="grid grid-cols-3 gap-4">
        <div className="col-span-2 flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-4">
            {/* Customer */}
            <AniDiv delayIndex={1} className={`z-50`}>
              <SelectCustomer customersList={customersList} />
            </AniDiv>
            {/* HandOver */}
            <AniDiv
              delayIndex={2}
              className={`rounded-xl h-full  flex flex-col gap-4`}
            >
              <div className="grid grid-cols-2 h-full bg-gray-200 shadow-md rounded-xl">
                <button
                  className={`px-4 py-2 rounded-xl transition-colors  ${
                    delivery ? "bg-amber-500 text-white" : "text-gray-600"
                  }`}
                  onClick={() => {
                    setHeaderField(`delivery`, true);
                    setHeaderField(`fullfillment`, "COD");
                  }}
                >
                  Delivery
                </button>
                <button
                  className={`px-4 py-2 rounded-xl transition-colors ${
                    !delivery ? "bg-amber-500 text-white" : "text-gray-600"
                  }`}
                  onClick={() => {
                    setHeaderField(`delivery`, false);
                    setHeaderField(`fullfillment`, "PICKUP");
                    setHeaderField(`courierId`, "");
                    setHeaderField(`freeDelivery`, false);
                  }}
                >
                  Pickup
                </button>
              </div>
            </AniDiv>
          </div>
          {/* Order Info */}
          <AniDiv
            delayIndex={3}
            className={
              "col-span-full bg-white grid grid-cols-2 gap-4 rounded-xl shadow-md p-4 h-full items-center"
            }
          >
            <div className="grid grid-cols-3 gap-4 col-span-full">
              <ComboboxAdapter
                label={`Payment Method`}
                name={`advance_method`}
                placeholder="Method"
                className={`rounded-lg`}
                items={[
                  { label: `Cash`, value: "CASH" },
                  { label: `Card`, value: "CARD" },
                  { label: `Bank`, value: "BANK" },
                ]}
                defaultValue={paymentMethod}
                onChange={(val) => {
                  setHeaderField("paymentMethod", val);
                }}
              />

              <NextInput
                label={`Advance Amount`}
                type="number"
                name={`advance_amount`}
                className={`w-full`}
                inputClassName={`rounded-lg`}
                placeholder={`Advance Amount`}
                value={paid}
                onChange={(e) => {
                  const dp = e.target.value;
                  setPaid(Number(dp || 0));
                  setHeaderField("downPayment", dp);
                }}
              />

              <ComboboxAdapter
                disabled={!delivery}
                label={`Delivery Charges`}
                name={`del_pay_method`}
                placeholder={!delivery ? `Not Applied` : `Paid / Free`}
                className={`rounded-lg ${!delivery ? `bg-red-100` : ``}`}
                items={[
                  { label: `Paid Delivery`, value: 0 },
                  { label: `Free Delivery`, value: 1 },
                ]}
                defaultValue={
                  delivery ? (freeDelivery == false ? 0 : 1) : false
                }
                onChange={(val) => {
                  if (delivery) {
                    setFreeDelivery(val);
                  }
                }}
              />
            </div>

            <div className="col-span-2">
              <NextInput
                textarea={true}
                label={`Order Note`}
                placeholder={`Wrap Like This !`}
                name={`orderNote`}
                textareaRows={2}
                inputClassName={`rounded-lg h-full`}
                value={note}
                onChange={(e) => setHeaderField(`note`, e.target.value)}
              />
            </div>
          </AniDiv>
        </div>
        {/* Totals & Action */}
        <AniDiv delayIndex={4} className={`h-full flex flex-col gap-4`}>
          {/* Weight */}
          {delivery && (
            <>
              {/* Total Weight */}
              <div className="grid grid-cols-2 gap-2 items-center  bg-blue-500 py-2 rounded-xl text-white">
                <span className="pl-4 text-white">Total Weight</span>
                <span className=" py-1 font-semibold px-4 text-right">
                  {Number(totalWeight).toFixed(2)} Kg
                </span>
              </div>
            </>
          )}
          {/* Amounts */}
          <div className="flex flex-col bg-white rounded-xl border border-gray-300 shadow-md p-4">
            {/* Gross Total */}
            <div className="grid grid-cols-2 gap-2 items-center">
              <span className="pl-4 text-gray-400">Gross Total</span>
              <span className=" py-1 font-semibold px-4 text-right">
                {Number(grossTotal).toFixed(2)}
              </span>
            </div>

            <Separator />
            {/* Discount Total */}
            <div className="grid grid-cols-2 gap-2 items-center">
              <span className="pl-4 text-gray-400">Discount</span>
              <input
                name="dsicount"
                type="number"
                className=" py-1 font-semibold px-4  outline-none bg-red-200 rounded-md"
                value={discount}
                placeholder="Enter Discount"
                onChange={(e) => setDiscount(e.target.value)}
              />
            </div>
            <Separator />
            {/* Net Total */}
            <div className="grid grid-cols-2 gap-2 items-center">
              <span className="pl-4 text-gray-400">Net Total</span>
              <span className=" py-1 font-semibold px-4 text-right">
                {Number(netTotal).toFixed(2)}
              </span>
            </div>

            <div className="py-2 my-3 rounded-xl bg-blue-500 text-white">
              <div className="grid grid-cols-2 gap-2 items-center">
                <span className="pl-4 ">Advanced</span>
                <span className=" py-1 font-semibold px-4 text-right">
                  {Number(paid).toFixed(2)}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 items-center">
              <span className="pl-4 text-gray-400">Payable Amount</span>
              <span className=" py-1 font-semibold px-4 text-right">
                {Number(balance).toFixed(2)}
              </span>
            </div>
          </div>
          {/* Paid Amount */}

          {/* Actions */}
          <div className="flex flex-row items-center gap-2 h-full">
            <Button
              name={pending ? `Placing ...` : `Place Order`}
              bg={`bg-green-500 text-white hover:bg-green-600 h-full`}
              fg={`font-bold text-xl`}
              wfull={true}
              pd={`px-4 py-4`}
              click={() => handleCrud()}
            />

            <Button
              name={
                <RefreshCcw
                  size={20}
                  className="group-hover:rotate-90 transition-transform duration-300"
                />
              }
              rounded={` rounded-xl flex items-center justify-center`}
              bg={`text-white group bg-red-400 aspect-square h-full hover:bg-red-600 transition-colors duration-300`}
              pd={`px-4 py-4`}
              click={() => {
                resetCustomer();
                resetORDER();
              }}
            />
          </div>
        </AniDiv>
      </div>

      {/* Order Row */}
      <AniDiv
        delayIndex={5}
        className={`bg-white p-4 rounded-xl shadow-md overflow-hidden`}
      >
        <OrderRow item_list={itemsList} warranty_list={warrantyList} />
      </AniDiv>
    </div>
  );
};

export default OrderForm;
