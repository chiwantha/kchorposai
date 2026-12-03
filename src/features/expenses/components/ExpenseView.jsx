import Button from "@/components/button/Button";
import Separator from "@/components/separator/Separator";

const ExpenseView = ({ data, onCancel }) => {
  const isVoid = data.state === "VOID";

  const details = [
    ["Expense No.", data.id],
    ["Date", data.date],
    ["Category", data.category],
    ["Paid To", data.payee],
    ["Description", data.description],
    ["Payment Method", data.payment_method],
    ["Note", data.note],
  ];

  return (
    <div className="flex flex-col gap-5">
      <div className="border border-gray-200 rounded-xl p-4 space-y-4">
        {details.map(([label, value]) => (
          <div
            key={label}
            className="flex justify-between items-start gap-4 text-sm"
          >
            <span className="text-gray-500 shrink-0">{label}</span>

            <span className="text-gray-700 font-medium text-right break-words min-w-0">
              {value || "-"}
            </span>
          </div>
        ))}

        <div className="flex justify-between items-center text-sm">
          <span className="text-gray-500">Status</span>

          <span
            className={`px-3 py-1 rounded-lg text-xs font-bold border ${
              isVoid
                ? "bg-red-100 text-red-600 border-red-300"
                : "bg-green-100 text-green-600 border-green-300"
            }`}
          >
            {data.state}
          </span>
        </div>

        <Separator />

        <div className="flex justify-between items-center">
          <span className="text-gray-600 font-medium">Total Amount</span>

          <span
            className={`text-lg font-semibold ${
              isVoid ? "text-red-500 line-through" : "text-gray-700"
            }`}
          >
            LKR {Number(data.amount || 0).toFixed(2)}
          </span>
        </div>
      </div>

      {isVoid && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4">
          <p className="text-sm font-semibold text-red-600 mb-2">
            Cancellation Reason
          </p>

          <p className="text-sm text-red-500 break-words">
            {data.void_reason || "No reason provided."}
          </p>
        </div>
      )}

      <Button
        name="Close"
        bg="bg-gray-200 hover:bg-gray-300 text-gray-600"
        wfull={true}
        pd="px-4 py-3"
        click={onCancel}
      />
    </div>
  );
};

export default ExpenseView;
