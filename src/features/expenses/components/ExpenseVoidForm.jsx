import Button from "@/components/button/Button";
import NextInput from "@/components/form/nextinput/NextInput";
import Separator from "@/components/separator/Separator";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { toast } from "react-toastify";

const ExpenseVoidForm = ({ data, onCancel }) => {
  const [reason, setReason] = useState("");
  const [pending, setPending] = useState(false);
  const saving = useRef(false);
  const router = useRouter();

  const handleDelete = async () => {
    if (saving.current) return;

    if (!data.id || data.id == "") {
      toast.error("Expense Id Not Found ! !");
      return;
    }

    if (!reason || reason == "") {
      toast.error("Please enterthe reason of cancellation !");
      return;
    }

    saving.current = true;
    setPending(true);

    try {
      const res = await fetch("/api/pos/expenses", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          expenseVoidData: {
            id: data.id,
            voidReason: reason,
          },
        }),
      });

      // Response
      const response = await res.json().catch(() => ({}));

      if (!res.ok) {
        toast.error(`Expense Void Failed !`);

        if (response.error) {
          toast.warning(response.error);
        }

        return;
      }

      onCancel();
      toast.success("Voided !");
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
    <form className="flex flex-col gap-5">
      <div className="border border-gray-200 rounded-xl p-4 space-y-4">
        {[
          ["Expense No.", data.id],
          ["Paid To", data.payee],
          ["Category", data.category],
          ["Date", data.date],
          ["Payment", data.payment_method],
        ].map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4 text-sm">
            <span className="text-gray-500">{label}</span>
            <span className="text-gray-600">{value}</span>
          </div>
        ))}

        <Separator />

        <div className="flex justify-between">
          <span>Total Amount</span>
          <span className="font-semibold text-red-500">
            LKR {Number(data.amount).toFixed(2)}
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <NextInput
          label={`Cancellation Reason`}
          textarea={true}
          textareaRows={4}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder={`Duplication, Paid Separately, Invalid, Duplication`}
        />
      </div>

      <div className="flex gap-3">
        <Button
          name={`Go Back`}
          bg={`bg-gray-300 hover:bg-gray-400 text-gray-600`}
          wfull={true}
          pd={`px-4 py-4`}
          click={onCancel}
        />
        <Button
          name={`Confirm Cancellation`}
          click={() => {
            handleDelete();
          }}
          wfull={true}
          pd={`px-4 py-4`}
          disabled={!reason.trim() || pending}
          bg={`bg-red-400 hover:bg-red-500 text-white`}
        />
      </div>
    </form>
  );
};

export default ExpenseVoidForm;
