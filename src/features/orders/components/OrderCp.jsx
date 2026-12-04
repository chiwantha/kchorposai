"use client";

import { useCompany } from "@/context/CompanyContext";
import Button from "@/components/button/Button";
import CancelConfirmModal from "@/components/form/confirmmodal/useCancelConfirm";
import Separator from "@/components/separator/Separator";
import { divDisable } from "@/constant/Forms";
import { PAYMENT_STATUS } from "@/features/payments/constant";
import { printAdvanceReceipt } from "@/features/payments/utils";
import { useCUSTOMERStore } from "@/store/customerStore";
import { useORDERStore } from "@/store/ordStore";
import { Receipt } from "lucide-react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "react-toastify";

const OrderCp = () => {
  const company = useCompany();
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const cancelModal = CancelConfirmModal();
  const { data: userData } = useSession();

  const firstName = useCUSTOMERStore((state) => state.firstName);
  const lastName = useCUSTOMERStore((state) => state.lastName);
  const phone = useCUSTOMERStore((state) => state.phone);

  const ordId = useORDERStore((state) => state.ordId);
  const ordNo = useORDERStore((state) => state.ordNo);
  const invNo = useORDERStore((state) => state.invNo);
  const grossTotal = useORDERStore((state) => state.grossTotal);
  const paid = useORDERStore((state) => state.paid);
  const sourceAdvance = useORDERStore((state) => state.sourceAdvance);
  const discount = useORDERStore((state) => state.discount);
  const netTotal = useORDERStore((state) => state.netTotal);
  const balance = useORDERStore((state) => state.balance);
  const invoiceBalance = useORDERStore((state) => state.invoiceBalance);

  const delivery = useORDERStore((state) => state.delivery);
  const freeDelivery = useORDERStore((state) => state.freeDelivery);
  const section = useORDERStore((state) => state.section);
  const paymentState = useORDERStore((state) => state.paymentState);
  const state = useORDERStore((state) => state.state);
  const rows = useORDERStore((state) => state.rows);

  const setDiscount = useORDERStore((state) => state.setDiscount);
  const deliveryCharges = useORDERStore((state) => state.deliveryCharges);
  const trackingNo = useORDERStore((state) => state.trackingNo);
  const cod = useORDERStore((state) => state.cod);

  const stateConfig = {
    0: {
      primary: {
        text: "START",
        bg: "bg-green-400 text-white hover:bg-green-500 font-bold text-lg",
        function: `Start`,
        value: 1,
        link: false,
      },
      secondary: {
        text: "CANCEL",
        bg: "bg-red-500 text-white hover:bg-red-600 font-bold text-lg",
        function: `Cancel`,
        value: 4,
        link: false,
      },
    },

    1: {
      primary: {
        text: "FINISH",
        bg: "bg-blue-500 text-white hover:bg-blue-600 font-bold text-lg",
        function: `Finish`,
        value: 2,
        link: false,
      },
      secondary: {
        text: "CANCEL",
        bg: "bg-red-500 text-white hover:bg-red-600 font-bold text-lg",
        function: `Cancel`,
        value: 4,
        link: false,
      },
    },

    2: {
      primary: {
        text: "COMPLETE",
        bg: "bg-green-500 text-white hover:bg-green-600 font-bold text-lg",
        function: "Complete",
        value: 3,
        link: false,
      },
      secondary: {
        text: "RESTART",
        bg: "bg-amber-500 text-white hover:bg-amber-600 font-bold text-lg",
        function: `Restart`,
        value: 1,
        link: false,
      },
    },

    3: {
      primary: {
        text: `${paymentState || "INVOICED"} | VIEW INVOICE`,
        bg: "bg-emerald-500 text-white hover:bg-emerald-600 font-bold text-lg col-span-full",
        function: false,
        value: false,
        link: `/pos/terminal/${invNo}`,
        disabled: false,
      },
    },

    4: {
      primary: {
        text: "CANCELLED",
        bg: "bg-zinc-500 text-white font-bold text-lg",
        function: false,
        value: false,
        link: false,
        disabled: true,
      },
    },
  };

  const currentState = stateConfig[state];

  const handleState = async (func, value, link) => {
    const customerData = useCUSTOMERStore.getState();
    setPending(true);
    try {
      let reason = ``;
      if (func == `Cancel`) {
        const result = await cancelModal.askCancel();

        if (!result?.confirmed) {
          setPending(false);
          return;
        }
        reason = result?.reason;
      }

      if (!ordId) {
        toast.error(`Order Id Missing !`);
        return;
      }

      if (link) {
        setPending(false);
        router.push(link || `#`);
        return;
      }

      if (!value) {
        return;
      }

      if (func === `Finish`) {
        if (rows <= 0) {
          toast.error(`Cannot Finish Empty Order !`);
          return;
        }
      }

      if (func === `Complete`) {
        if (!invNo) {
          toast.error(`Please Issue an Invoice Before Complete !`);
          return;
        }
      }

      const res = await fetch(`/api/pos/orders/${ordId}/updateState`, {
        method: `PUT`,
        body: JSON.stringify({
          customer: {
            firstName: customerData.firstName,
            lastName: customerData.lastName,
            fullName: `${customerData.firstName} ${customerData.lastName}`,
            phone: customerData.phone,
          },
          header: {
            ordNo,
            netTotal,
          },
          state: {
            state: value,
            action: func,
            reason,
          },
        }),
      });

      if (!res.ok) {
        const data = await res.json();

        console.log(data);
        toast.error(`${func} failed !`);

        if (data.error) {
          toast.warning(data.error);
        }

        return;
      }

      router.refresh();
      toast.success(`${func} Done !`);
    } catch (err) {
      console.log(err);
      toast.error(`${func} Failed !`);
      return false;
    } finally {
      setPending(false);
    }
  };

  return (
    <div className={`  flex flex-col space-y-4 h-full`}>
      {cancelModal.modal}
      <div
        className={`rounded-xl flex flex-col bg-red-300 ${section == `HEADER` && state <= 3 ? divDisable : ``}`}
      >
        {/* Order totals */}
        <div className="flex flex-col bg-white rounded-xl border border-gray-300 shadow-md p-4 ">
          {/* Gross Total */}
          <div className="grid grid-cols-2 gap-2 items-center">
            <span className="pl-4 text-gray-400">Gross Total</span>
            <span className=" py-1 font-semibold px-4 text-right">
              {Number(grossTotal).toFixed(2)}
            </span>
          </div>

          {discount && discount > 0 ? (
            <>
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
                  // onChange={(e) => setDiscount(e.target.value)}
                  readOnly={true}
                />
              </div>
            </>
          ) : (
            false
          )}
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
              <div className="flex flex-row gap-4 items-center">
                <span className="pl-4 ">Paid Amount</span>
                {sourceAdvance > 0 ? (
                  <button
                    className="bg-white text-gray-600 rounded-lg p-1"
                    onClick={() => {
                      printAdvanceReceipt({
      company,
                        amount: sourceAdvance,
                        phone: phone,
                        customerName: `${firstName} ${lastName}`,
                        cashierName: `${userData?.user?.first_name} ${userData?.user?.last_name} `,
                        referenceNo: ordNo,
                      }).catch((error) => toast.error(error.message));
                    }}
                  >
                    <Receipt size={20} />
                  </button>
                ) : (
                  false
                )}
              </div>
              <span className=" py-1 font-semibold px-4 text-right">
                {Number(paid).toFixed(2)}
              </span>
            </div>
          </div>

          {delivery ? (
            <>
              {/* Net Total */}
              <div className={`${cod ? `order-2` : `order-1`}`}>
                {cod && balance > 0 ? <Separator /> : false}
                <div className={`grid grid-cols-2 gap-2 items-center  `}>
                  <span className="pl-4 text-gray-400">Delivery Charges</span>
                  <span className=" py-1 font-semibold px-4 text-right">
                    {freeDelivery ? "Free" : Number(deliveryCharges).toFixed(2)}
                  </span>
                </div>
              </div>
            </>
          ) : (
            false
          )}

          {/* Net Total */}
          {(invNo ? [PAYMENT_STATUS.UNPAID,PAYMENT_STATUS.PARTIAL].includes(paymentState) : balance > 0) ? (
            <div className={`${cod ? `order-1` : `order-2`}`}>
              {!cod && delivery ? <Separator /> : false}
              <div className={`grid grid-cols-2 gap-2 items-center `}>
                <span className="pl-4 text-gray-400">Payble Amount</span>
                <span className=" py-1 font-semibold px-4 text-right ">
                  {invNo ? Number(invoiceBalance ?? 0).toFixed(2) : delivery
                    ? freeDelivery
                      ? Number(balance).toFixed(2)
                      : cod
                        ? Number(balance).toFixed(2)
                        : (Number(balance) + Number(deliveryCharges)).toFixed(2)
                    : Number(balance).toFixed(2)}
                </span>
              </div>
            </div>
          ) : (
            false
          )}
        </div>
      </div>
      {/* Order manager */}
      <div className="grid grid-cols-2 gap-2 h-full">
        {Number(state)!==4 && (!invNo || [PAYMENT_STATUS.UNPAID,PAYMENT_STATUS.PARTIAL].includes(paymentState)) ? (
          <Button
            pd={`px-4 py-2`}
            wfull={true}
            name={pending ? `Wait...!` : invNo ? `RECEIVE PAYMENT` : `CHECKOUT`}
            bg={`bg-green-500 text-white hover:bg-green-600 col-span-full`}
            fg={`font-bold text-lg text-center`}
            link={invNo ? `/pos/payments?invoiceId=${invNo}` : `/pos/terminal?doc=ORD&docId=${ordId}`}
            // link={"#"}
            disabled={pending}
          />
        ) : (
          false
        )}

        <Button
          pd={`px-4 py-4`}
          wfull={true}
          name={pending ? `Wait...!` : currentState?.primary?.text}
          bg={currentState?.primary?.bg}
          click={() => {
            handleState(
              currentState?.primary?.function,
              currentState?.primary?.value,
              currentState?.primary?.link,
            );
          }}
          disabled={currentState?.primary?.disabled || pending}
        />

        {currentState?.secondary && (
          <Button
            pd={`px-4 py-4`}
            wfull={true}
            name={pending ? `Wait...!` : currentState.secondary.text}
            bg={currentState.secondary.bg}
            click={() =>
              handleState(
                currentState?.secondary?.function,
                currentState?.secondary?.value,
                currentState?.secondary?.link,
              )
            }
            disabled={currentState?.secondary?.disabled || pending}
          />
        )}
      </div>
    </div>
  );
};

export default OrderCp;
