"use client";

import Button from "@/components/button/Button";
import NextInput from "@/components/form/nextinput/NextInput";
import Separator from "@/components/separator/Separator";
import { validateCustomer } from "@/features/customer/validation";
import {
  PAYMENT_METHOD,
  SETTLEMENT_STATUS,
} from "@/features/payments/constant";
import { useCUSTOMERStore } from "@/store/customerStore";
import { useINVOICEStore } from "@/store/invoiceStore";
import { usePAYMENTStore } from "@/store/paymentStore";
import {
  Banknote,
  CreditCard,
  Landmark,
  RefreshCcw,
  Shuffle,
} from "lucide-react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { FaCcMastercard } from "react-icons/fa6";
import { RiVisaLine } from "react-icons/ri";
import { toast } from "react-toastify";

const toNumber = (value) => {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
};

const money = (value) => toNumber(value).toFixed(2);

const settlementTabStyle = {
  active: "bg-blue-500 hover:bg-blue-600 text-white",
  inactive: "bg-gray-300 hover:bg-gray-500 text-white",
};

const paymentMethodStyle = {
  active: "bg-green-500 hover:bg-green-600 text-white",
  inactive: "bg-gray-300 hover:bg-gray-500 text-white",
};

const paymentMethods = [
  {
    id: PAYMENT_METHOD.CASH,
    icon: Banknote,
    downLabel: "Cash Down-Payment",
  },
  {
    id: PAYMENT_METHOD.CARD,
    icon: CreditCard,
    downLabel: "Card Down-Payment",
  },
  {
    id: PAYMENT_METHOD.BANK,
    icon: Landmark,
    downLabel: "Bank Down-Payment",
  },
  {
    id: PAYMENT_METHOD.MIX,
    icon: Shuffle,
    disabled: true,
  },
];

const calculatePayment = (invoiceBalance, paymentState) => {
  const payable = Math.max(0, toNumber(invoiceBalance));

  const isCredit = paymentState.settlement === SETTLEMENT_STATUS.CREDIT;

  const payment = paymentState.payments[0];

  const amount = isCredit ? toNumber(payment?.amount) : payable;

  const creditAmount = isCredit ? Math.max(0, payable - amount) : 0;

  const cashReceived = toNumber(payment?.cashReceived);

  const changeDue =
    paymentState.paymentMethod === PAYMENT_METHOD.CASH && amount > 0
      ? Math.max(0, cashReceived - amount)
      : 0;

  return {
    payable,
    amount,
    creditAmount,
    changeDue,
  };
};

const validatePayment = (paymentState, calculated) => {
  const { payable, amount, creditAmount } = calculated;

  const isCredit = paymentState.settlement === SETTLEMENT_STATUS.CREDIT;

  const payment = paymentState.payments[0];

  if (payable === 0) {
    return isCredit ? "Select full settlement for a fully prepaid invoice !" : "";
  }

  if (
    ![PAYMENT_METHOD.CASH, PAYMENT_METHOD.CARD, PAYMENT_METHOD.BANK].includes(
      paymentState.paymentMethod,
    )
  ) {
    return "Select a valid payment method !";
  }

  // Credit validation
  if (isCredit) {
    if (!paymentState.dueDate) {
      return "Select a due date for the credit !";
    }

    const today = new Date();

    const todayString = [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, "0"),
      String(today.getDate()).padStart(2, "0"),
    ].join("-");

    if (paymentState.dueDate < todayString) {
      return "Credit due date cannot be in the past !";
    }

    if (amount < 0) {
      return "Down payment cannot be negative !";
    }

    if (amount >= payable) {
      return "Down payment must be less than payable !";
    }

    if (creditAmount <= 0) {
      return "Invalid credit amount !";
    }
  }

  // Payment amount validation
  if (amount < 0 || amount > payable) {
    return "Invalid payment amount !";
  }

  // No down payment: full credit
  if (isCredit && amount === 0) {
    return "";
  }

  if (!payment) {
    return "Payment details are missing !";
  }

  // Cash validation
  if (paymentState.paymentMethod === PAYMENT_METHOD.CASH) {
    const cashReceived = toNumber(payment.cashReceived);

    if (cashReceived < amount) {
      return "Cash received is less than payment amount !";
    }
  }

  // Card validation
  if (paymentState.paymentMethod === PAYMENT_METHOD.CARD) {
    if (!payment.cardType) {
      return "Select the card type !";
    }

    if (!/^\d{4}$/.test(String(payment.cardDigits))) {
      return "Enter the last 4 digits of the card !";
    }
  }

  // Bank validation
  if (paymentState.paymentMethod === PAYMENT_METHOD.BANK) {
    if (String(payment.receiptNo).trim().length !== 6) {
      return "Enter the 6-character bank receipt number !";
    }
  }

  return "";
};

const PaymentNew = () => {
  const router = useRouter();
  const { data: userData } = useSession();

  const [pending, setPending] = useState(false);
  const savingRef = useRef(false);

  const {
    grossTotal,
    paid,
    deliveryCharges,
    discount,
    netTotal,
    balance,
    setDiscount,
    resetINVOICE,
  } = useINVOICEStore();

  const {
    dueDate,
    creditAmount,
    paymentMethod,
    settlement,
    payments,
    setPaymentField,
    setPaymentMethod,
    setSettlement,
    updatePayment,
    resetPAYMENT,
  } = usePAYMENTStore();

  const payable = Math.max(0, toNumber(balance));

  const isFull = settlement === SETTLEMENT_STATUS.FULL;
  const isCredit = settlement === SETTLEMENT_STATUS.CREDIT;

  const payment = payments[0];
  const amount = isFull ? payable : toNumber(payment?.amount);

  const cashReceived = toNumber(payment?.cashReceived);

  const changeDue =
    paymentMethod === PAYMENT_METHOD.CASH && amount > 0
      ? Math.max(0, cashReceived - amount)
      : 0;

  const calculatedCreditAmount = isCredit ? Math.max(0, payable - amount) : 0;

  useEffect(() => {
    if (!payment) {
      setPaymentMethod(paymentMethod, payable);
      return;
    }

    if (isFull && toNumber(payment.amount) !== payable) {
      updatePayment(payment.id, "amount", payable);
    }
  }, [
    payment?.id,
    payment?.amount,
    payable,
    isFull,
    paymentMethod,
    setPaymentMethod,
    updatePayment,
  ]);

  useEffect(() => {
    if (!payment) return;

    if (toNumber(payment.changeDue) !== changeDue) {
      updatePayment(payment.id, "changeDue", changeDue);
    }
  }, [payment?.id, payment?.changeDue, changeDue, updatePayment]);

  useEffect(() => {
    if (creditAmount !== calculatedCreditAmount) {
      setPaymentField("creditAmount", calculatedCreditAmount);
    }
  }, [creditAmount, calculatedCreditAmount, setPaymentField]);

  const handleSave = async () => {
    if (savingRef.current) return;

    savingRef.current = true;
    setPending(true);

    try {
      const customerData = useCUSTOMERStore.getState();
      const invoiceData = useINVOICEStore.getState();
      const paymentState = usePAYMENTStore.getState();

      // Customer validation
      const validation = validateCustomer(customerData);

      if (validation !== true && validation?.isValid !== true) {
        toast.error(validation?.error || "Invalid customer details !");
        return;
      }

      // Invoice item validation
      if (!invoiceData.rows?.length) {
        toast.error("Missing Invoice Items !");
        return;
      }

      for (const row of invoiceData.rows) {
        if (!row.itemId) {
          toast.error("Select Valid Item !");
          return;
        }

        if (toNumber(row.selling) <= 0) {
          toast.error(`Missing Selling Price on ${row.itemName} !`);
          return;
        }

        if (
          (row.cost == null || Number(row.cost) < 0) &&
          (row.itemType ?? row.item_type) === "P"
        ) {
          toast.error(`Missing Unit Cost on ${row.itemName} !`);
          return;
        }

        if (toNumber(row.quantity) <= 0) {
          toast.error(`Missing Quantity on ${row.itemName} !`);
          return;
        }

        // Serial validation
        if (row.serial && invoiceData.docType === "INVOICE") {
          const validSerials = (row.serials || []).filter(
            (serial) => String(serial).trim() !== "",
          );

          if (
            !Number.isInteger(toNumber(row.quantity)) ||
            validSerials.length !== toNumber(row.quantity)
          ) {
            toast.error(`Mismatch in serial and quantity on ${row.itemName} !`);
            return;
          }
        }
      }

      // Reference validation
      if (invoiceData.reference !== "DIRECT" && !invoiceData.referenceId) {
        toast.error("Reference Document Missing !");
        return;
      }

      // Calculate latest payment values
      if (invoiceData.docType === "INVOICE" && Number(invoiceData.balance)<-0.00005) { toast.error("Advances exceed invoice total. Reconcile the advance before billing."); return; }
      const calculated = calculatePayment(invoiceData.balance, paymentState);

      // Payment validation
      if (invoiceData.docType === "INVOICE") {
        const message = validatePayment(paymentState, calculated);

        if (message) {
          toast.error(message);
          return;
        }
      }

      // Quotation validation
      if (invoiceData.docType === "QUOTATION") {
        if (!invoiceData.quoteExpiryDate) {
          toast.error("Quotation Expiry Missing !");
          return;
        }
      }

      // Prepare payment records
      const currentPayment = paymentState.payments[0];

      const paymentRecords =
        invoiceData.docType === "INVOICE" &&
        calculated.amount > 0 &&
        currentPayment
          ? [
              {
                ...currentPayment,
                amount: calculated.amount,
                changeDue: calculated.changeDue,
              },
            ]
          : [];

      // Clean payment request
      const paymentData = {
        settlement: paymentState.settlement,
        paymentMethod: paymentState.paymentMethod,
        payments: paymentRecords,

        creditAmount:
          invoiceData.docType === "INVOICE" ? calculated.creditAmount : 0,

        dueDate:
          invoiceData.docType === "INVOICE" &&
          paymentState.settlement === SETTLEMENT_STATUS.CREDIT
            ? paymentState.dueDate
            : "",
      };

      // Save request
      const res = await fetch("/api/pos/terminal", {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          customerData,

          header: {
            docType: invoiceData.docType,
            reference: invoiceData.reference,
            referenceId: invoiceData.referenceId,

            grossTotal: invoiceData.grossTotal,
            deliveryCharges: invoiceData.deliveryCharges,
            discount: invoiceData.discount,
            netTotal: invoiceData.netTotal,
            paid: invoiceData.paid,
            balance: invoiceData.balance,

            quoteExpiryDate: invoiceData.quoteExpiryDate,
            note: invoiceData.note,
            userId: userData?.user?.id,
          },

          paymentData,
          items: invoiceData.rows,
        }),
      });

      // Response
      const response = await res.json().catch(() => ({}));

      if (!res.ok) {
        toast.error(
          `${
            invoiceData.docType === "INVOICE" ? "Invoice" : "Quotation"
          } Failed !`,
        );

        if (response.error) {
          toast.warning(response.error);
        }

        return;
      }

      toast.success("Saved !");

      if (response?.invNo) {
        router.push(`/pos/terminal/${response.invNo}`);
      } else {
        toast.warning("Document number not returned !");
      }
    } catch (err) {
      console.error("Operation Failed:", err);
      toast.error("Something went wrong !");
    } finally {
      savingRef.current = false;
      setPending(false);
    }
  };

  const handleReset = () => {
    if (pending) return;
    resetINVOICE();
    setDiscount(0);
    resetPAYMENT();
  };

  return (
    <div className="bg-white rounded-xl p-4 flex flex-col gap-4 max-h-[calc(100vh-95px)] overflow-x-hidden overflow-y-auto shadow-md">
      {/* Totals */}
      <fieldset className="flex flex-col py-2">
        <div className="grid grid-cols-2 items-center gap-2">
          <span className="pl-4 text-gray-400">Gross Total</span>
          <span className="px-4 py-1 font-semibold">{money(grossTotal)}</span>
        </div>

        <Separator />

        <div className="grid grid-cols-2 items-center gap-2">
          <span className="pl-4 text-gray-400">Discount</span>

          <input
            name="discount"
            type="number"
            min="0"
            className="min-w-0 rounded-md bg-red-200 px-4 py-1 font-semibold outline-none"
            value={discount}
            placeholder="Enter Discount"
            disabled={pending}
            onChange={(e) => setDiscount(e.target.value)}
          />
        </div>

        <Separator />

        {Number(deliveryCharges) > 0 && (
          <>
            <div className="grid grid-cols-2 items-center gap-2">
              <span className="pl-4 text-gray-400">Delivery Charges</span>

              <span className="px-4 py-1 font-semibold">
                {money(deliveryCharges)}
              </span>
            </div>

            <Separator />
          </>
        )}

        <div className="grid grid-cols-2 items-center gap-2">
          <span className="pl-4 text-gray-400">Net Total</span>

          <span className="px-4 py-1 font-semibold">{money(netTotal)}</span>
        </div>

        {Number(paid) > 0 ? (
          <div className="my-3 grid grid-cols-2 items-center gap-2 rounded-xl bg-green-400 py-1.5">
            <span className="pl-4 text-white">Paid</span>

            <span className="px-4 py-1 font-semibold text-white">
              {money(paid)}
            </span>
          </div>
        ) : (
          <Separator />
        )}

        <div className="grid grid-cols-2 items-center gap-2 -mb-2">
          <span className="pl-4 text-gray-400">Payable Amount</span>

          <span className="px-4 py-1 font-semibold">{money(payable)}</span>
        </div>
      </fieldset>

      {/* Settlement */}
      <div className="flex items-center w-full rounded-xl overflow-hidden">
        <Button
          name="Full"
          wfull={true}
          rounded="rounded-none"
          pd="px-4 py-3"
          disabled={pending}
          bg={isFull ? settlementTabStyle.active : settlementTabStyle.inactive}
          click={() => setSettlement(SETTLEMENT_STATUS.FULL)}
        />

        <Button
          name="Credit"
          wfull={true}
          rounded="rounded-none"
          pd="px-4 py-3"
          disabled={pending}
          bg={
            isCredit ? settlementTabStyle.active : settlementTabStyle.inactive
          }
          click={() => setSettlement(SETTLEMENT_STATUS.CREDIT)}
        />
      </div>

      {/* Payments */}
      <div className="bg-gray-100 rounded-xl">
        {/* Payment methods */}
        <div className="grid grid-cols-4 items-center rounded-xl overflow-hidden shadow-md border border-green-500">
          {paymentMethods.map((method) => {
            const Icon = method.icon;
            return (
              <Button
                key={method.id}
                wfull={true}
                name={<Icon size={30} />}
                pd="px-4 py-2 flex items-center justify-center"
                rounded="rounded-none"
                disabled={pending || method.disabled}
                bg={
                  paymentMethod === method.id
                    ? paymentMethodStyle.active
                    : paymentMethodStyle.inactive
                }
                click={() => setPaymentMethod(method.id, payable)}
              />
            );
          })}
        </div>

        {/* Payment details */}
        {payment && (
          <div className="p-4 flex flex-col space-y-2">
            {/* Down payment */}
            {isCredit && (
              <NextInput
                name="downPayment"
                type="number"
                inputClassName="bg-white"
                label={
                  paymentMethods.find((method) => method.id === paymentMethod)
                    ?.downLabel
                }
                placeholder="0.00"
                value={payment.amount}
                onChange={(e) =>
                  updatePayment(payment.id, "amount", e.target.value)
                }
              />
            )}

            {/* Cash payment */}
            {paymentMethod === PAYMENT_METHOD.CASH &&
              (isFull || amount > 0) && (
                <>
                  <NextInput
                    name="cashReceived"
                    type="number"
                    inputClassName="bg-white"
                    label="Cash Received"
                    placeholder="0.00"
                    value={payment.cashReceived}
                    onChange={(e) =>
                      updatePayment(payment.id, "cashReceived", e.target.value)
                    }
                  />

                  <NextInput
                    inputClassName="bg-white cursor-not-allowed"
                    label="Change Due"
                    placeholder="0.00"
                    readonly={true}
                    value={money(changeDue)}
                  />
                </>
              )}

            {/* Card payment */}
            {paymentMethod === PAYMENT_METHOD.CARD &&
              (isFull || amount > 0) && (
                <>
                  <div className="grid grid-cols-2 gap-2 mt-1">
                    <Button
                      name={<RiVisaLine />}
                      fg={`flex items-center justify-center text-5xl ${
                        payment.cardType === "VISA"
                          ? "border-l-12 border-green-400"
                          : ""
                      }`}
                      pd="px-4 py-2"
                      wfull={true}
                      disabled={pending}
                      click={() =>
                        updatePayment(payment.id, "cardType", "VISA")
                      }
                    />

                    <Button
                      name={<FaCcMastercard />}
                      fg={`flex items-center justify-center text-4xl ${
                        payment.cardType === "MASTER"
                          ? "border-l-12 border-green-400"
                          : ""
                      }`}
                      bg="bg-orange-400 text-white hover:bg-orange-500"
                      pd="px-4 py-2"
                      wfull={true}
                      disabled={pending}
                      click={() =>
                        updatePayment(payment.id, "cardType", "MASTER")
                      }
                    />
                  </div>

                  <NextInput
                    name="cardDigits"
                    label="Last 4 Digits"
                    placeholder="6564"
                    inputClassName="bg-white"
                    value={payment.cardDigits}
                    max={4}
                    onChange={(e) =>
                      updatePayment(
                        payment.id,
                        "cardDigits",
                        e.target.value.replace(/\D/g, "").slice(0, 4),
                      )
                    }
                  />
                </>
              )}

            {/* Bank payment */}
            {paymentMethod === PAYMENT_METHOD.BANK &&
              (isFull || amount > 0) && (
                <NextInput
                  name="receiptNo"
                  label="Receipt No"
                  placeholder="856987"
                  inputClassName="bg-white"
                  max={6}
                  value={payment.receiptNo}
                  onChange={(e) =>
                    updatePayment(
                      payment.id,
                      "receiptNo",
                      e.target.value.slice(0, 6),
                    )
                  }
                />
              )}
          </div>
        )}
      </div>

      {/* Credit dues */}
      {isCredit && (
        <div className="bg-red-400 rounded-xl p-4 flex flex-col gap-4">
          <NextInput
            type="date"
            labelClassName="text-white"
            label="Due Date & Amount"
            value={dueDate}
            onChange={(e) => setPaymentField("dueDate", e.target.value)}
          />

          <span className="text-center text-white font-bold text-2xl">
            {money(calculatedCreditAmount)}
          </span>
        </div>
      )}

      {/* Save transaction */}
      <div className="flex items-center gap-2">
        <Button
          pd="px-4 py-3"
          name={pending ? "Saving..." : "Save"}
          disabled={pending}
          wfull={true}
          fg="text-xl uppercase"
          bg="bg-green-600 hover:bg-green-500 text-white"
          click={handleSave}
        />

        <Button
          name={
            <RefreshCcw
              size={20}
              className="group-hover:rotate-90 transition-transform duration-300"
            />
          }
          pd="px-4 py-4"
          bg="bg-red-400 hover:bg-red-600 text-white group aspect-square"
          disabled={pending}
          click={handleReset}
        />
      </div>
    </div>
  );
};

export default PaymentNew;
