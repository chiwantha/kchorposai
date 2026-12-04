"use client";

import { useCompany } from "@/context/CompanyContext";
import Button from "@/components/button/Button";
import CopyInput from "@/components/copyinput/CopyInput";
import NextInput from "@/components/form/nextinput/NextInput";
import ComboboxAdapter from "@/components/ui/combobox-adapter";
import ValueDisplay from "@/components/valuedisplay/ValueDisplay";
import { DummyCourierList } from "@/constant/DummyCouriers";
import { calculateCourierPrice } from "@/features/courier/utils";
import { format_date, validateFields } from "@/lib/validation";
import { useCUSTOMERStore } from "@/store/customerStore";
import { useORDERStore } from "@/store/ordStore";
import { Navigation, Printer, Trash } from "lucide-react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "react-toastify";
import { handleWaybillPrint } from "../utils";

const OrderDelivery = ({ deliveryData }) => {
  const company = useCompany();
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const { data: userData } = useSession();

  const customerAddress = useCUSTOMERStore((state) => state.address);
  const customerfirstName = useCUSTOMERStore((state) => state.firstName);
  const customerlastName = useCUSTOMERStore((state) => state.lastName);
  const customerPhone = useCUSTOMERStore((state) => state.phone);
  const customerPhoneAlt = useCUSTOMERStore((state) => state.phoneAlt);

  const ordId = useORDERStore((state) => state.ordId);
  const ordNo = useORDERStore((state) => state.ordNo);
  const delivery = useORDERStore((state) => state.delivery);
  const freeDelivery = useORDERStore((state) => state.freeDelivery);
  const setFreeDelivery = useORDERStore((state) => state.setFreeDelivery);
  const balance = useORDERStore((state) => state.balance);

  const courierId = useORDERStore((state) => state.courierId);
  const trackingNo = useORDERStore((state) => state.trackingNo);
  const deliveryCharges = useORDERStore((state) => state.deliveryCharges);
  const cod = useORDERStore((state) => state.cod);
  const codAmount = useORDERStore((state) => state.codAmount);
  const totalWeight = useORDERStore((state) => state.totalWeight);

  const setHeaderField = useORDERStore((state) => state.setHeaderField);
  const setTotalWeight = useORDERStore((state) => state.setTotalWeight);

  const handleDelivery = async () => {
    setPending(true);
    try {
      const orderData = useORDERStore.getState();
      const customerData = useCUSTOMERStore.getState();
      let validate;

      validate = validateFields(orderData, ["ordId"]);
      if (!validate.isValid) {
        toast.error("Order Id Missing !");
        return;
      }

      validate = validateFields(customerData, ["customerId"]);
      if (!validate.isValid) {
        toast.error("Customer Id Missing !");
        return;
      }

      validate = validateFields(orderData, [
        `courierId`,
        `deliveryCharges`,
        `cod`,
        `totalWeight`,
      ]);
      if (!validate.isValid) {
        toast.error("Courier Data Missing !");
        return;
      }

      const res = await fetch(`/api/pos/orders/${ordId}/updateDelivery`, {
        method: `POST`,
        body: JSON.stringify({
          customerData,
          orderData,
          sysUserData: {
            userId: userData?.user?.id,
            userName: userData?.user?.last_name,
          },
        }),
      });

      if (!res.ok) {
        const data = await res.json();

        toast.error("Submit Delivery failed!");

        if (data.error) {
          toast.warning(data.error);
        }

        return;
      }

      toast.success(`Submitted !`);
      router.refresh();
    } catch (err) {
      console.log("Operation Failed:", err);
      toast.error("Submit Delivery Filed !");
    } finally {
      setPending(false);
    }
  };

  const handleDelete = async () => {
    setPending(true);
    try {
      const deliveryData = useORDERStore.getState();

      const res = await fetch(`/api/pos/orders/${ordId}/updateDelivery`, {
        method: `DELETE`,
        body: JSON.stringify({
          deliveryData,
        }),
      });

      if (!res.ok) {
        const data = await res.json();

        toast.error("Delivery failed!");

        if (data.error) {
          toast.warning(data.error);
        }

        return;
      }

      toast.success(`Deactivated !`);
      router.refresh();
    } catch (err) {
      console.log("Operation Failed:", err);
      toast.error("Submit Delivery Filed !");
    } finally {
      setPending(false);
    }
  };

  const handlePrint = async () => {
    if (company.settingsUnavailable) { toast.error("Company settings unavailable. Refresh before printing."); return; }
    try { handleWaybillPrint({
      company,
      customerName: `${customerfirstName} ${customerlastName || ""}`,
      customerAddress: customerAddress || "No Address",
      customerPhone1: customerPhone,
      customerPhone2: customerPhoneAlt,
      orderNo: ordNo || `None`,
      weight: totalWeight || 0.0,
      isPaid: !cod,
      codAmount: cod ? Number(balance) + Number(deliveryCharges) : "0.00",
      trackingNo: trackingNo || "KCHORDPVTLTDTR",
    }); } catch(error) { toast.error(error.message || "Unable to print waybill"); }
  };

  return (
    <div className="flex  flex-col gap-4 h-full">
      <fieldset
        className="grid grid-cols-5 gap-4"
        disabled={pending || trackingNo}
      >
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
          defaultValue={delivery ? (freeDelivery == false ? 0 : 1) : false}
          onChange={(val) => {
            if (delivery) {
              setFreeDelivery(val);
            }
          }}
        />
        <ComboboxAdapter
          disabled={!delivery}
          label={`Select Courier`}
          name={`coutirer`}
          placeholder={!delivery ? `Not Applied` : `K-Ex`}
          className={`rounded-lg ${!delivery ? `bg-red-100` : ``}`}
          items={
            DummyCourierList || [
              { label: `K-Ex`, value: 1 },
              { label: `D-Ex`, value: 0 },
            ]
          }
          defaultValue={courierId}
          onChange={(val, courier) => {
            if (val) {
              setHeaderField("courierId", val);
              setHeaderField(`courierFirstKg`, courier?.first_kg_cost || 0);
              setHeaderField(
                `courierExtraKg`,
                courier?.additional_kg_cost || 0,
              );

              const del = calculateCourierPrice(
                totalWeight || 0,
                courier?.first_kg_cost || 0,
                courier?.additional_kg_cost || 0,
              );
              setHeaderField(`deliveryCharges`, del || 0);
            }
          }}
        />
        <NextInput
          disabled={!delivery}
          label={`Total Weight`}
          type="number"
          inputClassName={`rounded-lg ${!delivery ? `bg-red-100` : ``}`}
          placeholder={!delivery ? `Not Applied` : `0.75`}
          value={delivery ? totalWeight : ``}
          onChange={(e) => setTotalWeight(e.target.value)}
        />
        <ComboboxAdapter
          disabled={!delivery}
          label={`Full-Fillment`}
          name={`ff`}
          placeholder={!delivery ? `Not Applied` : `COD or BEFORE`}
          className={`rounded-lg ${!delivery ? `bg-red-100` : ``}`}
          items={[
            { label: `BEFORE DEL`, value: 0 },
            { label: `ON COD`, value: 1 },
          ]}
          defaultValue={delivery ? (cod !== "" ? cod : null) : ``}
          onChange={(val) => {
            if (delivery) {
              setHeaderField(`cod`, val ? 1 : 0);
              if (val) {
                setHeaderField(
                  "codAmount",
                  Number(
                    (
                      Number(balance) +
                      (freeDelivery ? 0 : Number(deliveryCharges || 0))
                    ).toFixed(2),
                  ),
                );
              } else {
                setHeaderField(`codAmount`, 0);
              }
            }
          }}
        />
        <Button
          wfull={true}
          name={pending ? `Wait...!` : `Submit`}
          bg={`bg-amber-500 hover:bg-amber-600 text-white`}
          fg={`text-lg font-bold line-clamp-1 text-ellipsis`}
          click={() => handleDelivery()}
          disabled={pending || deliveryData?.tracking_no || !delivery}
        />
      </fieldset>
      {/* delivery rows */}
      <div className="flex flex-col gap-2 h-full">
        {trackingNo ? (
          <div className="grid items-center grid-cols-4 rounded-lg bg-gray-100 p-2">
            {/* Tracking */}
            <ValueDisplay
              title={`Tracking No`}
              value={
                (
                  <CopyInput
                    displayValue={trackingNo}
                    value={trackingNo}
                    textClass="truncate font-semibold text-gray-800 text-[16px]"
                  />
                ) || `Pending`
              }
            />
            <ValueDisplay title={`Created At`} value={"Unknown"} />
            <ValueDisplay
              title={`Address`}
              value={trackingNo ? customerAddress : "No Submission Yet !"}
            />

            {/* Delete */}
            <div className="flex items-center gap-2 justify-end h-full">
              <Button
                name={<Trash size={20} />}
                disabled={pending || !trackingNo}
                rounded="rounded-md"
                pd={`p-4`}
                bg="bg-red-500 hover:bg-red-600 text-white"
                click={handleDelete}
              />
              <Button
                name={<Printer size={20} />}
                disabled={pending || !trackingNo}
                rounded="rounded-md"
                pd={`p-4`}
                bg="bg-green-400 hover:bg-green-600 text-white"
                click={handlePrint}
              />
              <Button
                name={<Navigation size={20} />}
                disabled={pending || !trackingNo}
                rounded="rounded-md"
                pd={`p-4`}
                bg="bg-[#7A1B28] hover:bg-[#510812] text-white"
                link={`https://domex.lk/Order-Details.php?wbno=${trackingNo}`}
                target="_blank"
              />
              <Link href={"#"}></Link>
            </div>
          </div>
        ) : (
          <div className="h-full flex items-center justify-center w-full text-gray-400 capitalize">
            No Delivery Data Found !
          </div>
        )}
      </div>
    </div>
  );
};

export default OrderDelivery;
