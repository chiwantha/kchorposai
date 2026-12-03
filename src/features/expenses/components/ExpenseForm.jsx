"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";

import Button from "@/components/button/Button";
import NextInput from "@/components/form/nextinput/NextInput";
import NextDropdown from "@/components/form/nextinput/NextDropdown";
import Separator from "@/components/separator/Separator";

import {
  EXPENSE_CATEGORIES,
  EXPENSE_PAYMENT_METHODS,
} from "@/features/expenses/constant";
import { useSession } from "next-auth/react";

const initialState = {
  category: "",
  payee: "",
  description: "",
  amount: "",
  note: "",
  paymentMethod: "CASH",
  cardType: "",
  cardDigits: "",
  receiptNo: "",
};

const ExpenseForm = ({ onCancel }) => {
  const router = useRouter();
  const { data: userData } = useSession();

  const [pending, setPending] = useState(false);
  const saving = useRef(false);
  const requestId = useRef(null);

  const [form, setForm] = useState(initialState);

  const setField = (field, value) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const handleSave = async () => {
    if (saving.current) return;

    if (!form.category || !form.payee.trim() || !form.description.trim()) {
      toast.error("Please complete all required expense fields.");
      return;
    }

    if (
      !/^\d{1,9}(\.\d{1,2})?$/.test(form.amount) ||
      Number(form.amount) <= 0
    ) {
      toast.error("Enter a valid expense amount.");
      return;
    }

    if (
      form.paymentMethod === "CARD" &&
      (!form.cardType || !/^\d{4}$/.test(form.cardDigits))
    ) {
      toast.error("Select the card type and enter its last four digits.");
      return;
    }

    if (form.paymentMethod === "BANK" && !form.receiptNo.trim()) {
      toast.error("Enter the bank reference.");
      return;
    }

    saving.current = true;
    setPending(true);

    try {
      // Retain the same ID if a network error requires retrying.
      if (!requestId.current) {
        requestId.current = crypto.randomUUID();
      }

      const res = await fetch("/api/pos/expenses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          expenseData: {
            category: form.category,
            payee: form.payee,
            description: form.description,
            note: form.note,
            userId: userData?.user?.id,
            requestId: requestId.current,
          },
          paymentData: {
            paymentMethod: form.paymentMethod,
            amount: form.amount,
            cardType: form.cardType,
            cardDigits: form.cardDigits,
            receiptNo: form.receiptNo,
          },
        }),
      });

      // Response
      const response = await res.json().catch(() => ({}));

      if (!res.ok) {
        toast.error(`Expense Add Failed !`);

        if (response.error) {
          toast.warning(response.error);
        }

        return;
      }

      onCancel();
      setForm(initialState);
      toast.success("Saved !");
      router.refresh();
    } catch (err) {
      console.error("Operation Failed:", err);
      toast.error("Something went wrong !");
    } finally {
      saving.current = false;
      setPending(false);
    }
  };

  return (
    <fieldset disabled={pending} className="flex min-w-0 flex-col gap-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <NextDropdown
          name="category"
          label="Category"
          required={true}
          defaultValue={form.category}
          items={EXPENSE_CATEGORIES}
          placeholder="Select Category"
          onChange={(value) => setField("category", value)}
        />

        <NextInput
          name="payee"
          label="Paid To"
          required={true}
          placeholder="Person or business name"
          value={form.payee}
          onChange={(e) => setField("payee", e.target.value)}
        />

        <NextInput
          name="amount"
          label="Amount"
          type="number"
          required={true}
          placeholder="0.00"
          value={form.amount}
          onChange={(e) => setField("amount", e.target.value)}
        />

        <NextDropdown
          name="paymentMethod"
          label="Payment Method"
          required={true}
          defaultValue={form.paymentMethod}
          items={EXPENSE_PAYMENT_METHODS}
          placeholder="Select Payment Method"
          onChange={(value) => setField("paymentMethod", value)}
        />

        <div className="col-span-full grid grid-cols-1 gap-4 md:grid-cols-2">
          <NextInput
            name="description"
            label="Description"
            required={true}
            textarea
            placeholder="What was this expense for?"
            value={form.description}
            onChange={(e) => setField("description", e.target.value)}
          />

          <NextInput
            name="note"
            label="Note"
            textarea
            placeholder="Additional notes"
            value={form.note}
            onChange={(e) => setField("note", e.target.value)}
          />
        </div>
      </div>

      {form.paymentMethod === "CARD" && (
        <>
          <Separator title="Card Details" />

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <NextDropdown
              name="cardType"
              label="Card Type"
              required={true}
              defaultValue={form.cardType}
              placeholder="Select Card Type"
              items={[
                { value: "VISA", label: "Visa" },
                { value: "MASTER", label: "Mastercard" },
              ]}
              onChange={(value) => setField("cardType", value)}
            />

            <NextInput
              name="cardDigits"
              label="Last 4 Digits"
              required={true}
              placeholder="1234"
              value={form.cardDigits}
              onChange={(e) => {
                setField(
                  "cardDigits",
                  e.target.value.replace(/\D/g, "").slice(0, 4),
                );
              }}
            />
          </div>
        </>
      )}

      {form.paymentMethod === "BANK" && (
        <>
          <Separator title="Bank Details" />

          <NextInput
            name="receiptNo"
            label="Bank Reference"
            required={true}
            placeholder="Transfer reference"
            value={form.receiptNo}
            onChange={(e) => setField("receiptNo", e.target.value)}
          />
        </>
      )}

      <Separator title="Payment Summary" />

      <div className="flex items-center justify-between gap-4 rounded-xl bg-red-50 p-4">
        <span className="font-medium text-gray-600">
          Total Expense / Payment Out
        </span>

        <span className="text-2xl font-bold text-red-500">
          Rs.{" "}
          {Number(form.amount || 0).toLocaleString("en-LK", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}
        </span>
      </div>

      <div className="flex ">
        <Button
          name={pending ? "Processing..." : "Save Expense"}
          bg="bg-green-400 hover:bg-green-500 text-white"
          wfull={false}
          disabled={pending}
          click={handleSave}
        />
      </div>
    </fieldset>
  );
};

export default ExpenseForm;
