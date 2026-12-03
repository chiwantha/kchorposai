import NextInput from "@/components/form/nextinput/NextInput";
import ComboboxAdapter from "@/components/ui/combobox-adapter";
import { useCUSTOMERStore } from "@/store/customerStore";
import { useINVOICEStore } from "@/store/invoiceStore";
import { RefreshCcw } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

const SelectTrnDoc = ({ island = true, jobList, quoteList, orderList }) => {
  const searchParams = useSearchParams();
  const doc = searchParams.get("doc");
  const docNo = searchParams.get("docNo");
  const docId = searchParams.get("docId");

  const [pending, setPending] = useState(false);
  const reference = useINVOICEStore((state) => state.reference);
  const referenceId = useINVOICEStore((state) => state.referenceId);
  const setHeaderField = useINVOICEStore((state) => state.setHeaderField);
  const setDiscount = useINVOICEStore((state) => state.setDiscount);
  const setDeliveryCharges = useINVOICEStore(
    (state) => state.setDeliveryCharges,
  );
  const setPaid = useINVOICEStore((state) => state.setPaid);
  const setRows = useINVOICEStore((state) => state.setRows);
  const setCustomerField = useCUSTOMERStore((state) => state.setCustomerField);
  const resetCustomer = useCUSTOMERStore((state) => state.resetCustomer);
  const resetINVOICE = useINVOICEStore((state) => state.resetINVOICE);

  const resetInvType = () => {
    resetINVOICE();
    setHeaderField(`reference`, `DIRECT`);
    setHeaderField(`referenceId`, ``);
    setHeaderField(`docType`, `INVOICE`);
    resetCustomer();
  };

  const get_job_data = async (jobId) => {
    setPending(true);
    try {
      const res = await fetch(`/api/pos/jobs/${jobId}`);

      if (!res.ok) {
        return [];
      }

      return await res.json();
    } catch (err) {
      console.log(`Error Fetching Job Data : `, err);
      return [];
    } finally {
      setPending(false);
    }
  };

  const get_ord_data = async (orderId) => {
    setPending(true);
    try {
      const res = await fetch(`/api/pos/orders/${orderId}`);

      if (!res.ok) {
        return [];
      }

      return await res.json();
    } catch (err) {
      console.log(`Error Fetching Order Data : `, err);
      return [];
    } finally {
      setPending(false);
    }
  };

  const handleLoad = async () => {
    if (reference === `JOB`) {
      const data = await get_job_data(referenceId);
      if (!Array.isArray(data?.jobItems) || data?.jobHeader?.invoice_id) return;
      setCustomerField("customerState",0);
      setCustomerField("customerId",data.jobHeader.customer_id);
      setDiscount(Number(data.jobHeader.discount || 0));
      setDeliveryCharges(0);
      setRows(data.jobItems);

      if (data?.payments) {
        const totalPaid = data?.payments.reduce(
          (total, payment) => total + Number(payment.amount || 0),
          0,
        );
        setPaid(totalPaid);
      } else {
        setPaid("0.00");
      }
    } else if (reference === "ORD") {
      const data = await get_ord_data(referenceId);
      if (!Array.isArray(data?.ordItems) || data?.ordHeader?.invoice_id) return;
      setCustomerField("customerState",0);
      setCustomerField("customerId",data.ordHeader.customer_id);
      setDeliveryCharges(0);
      setRows(data.ordItems);
      setDiscount(Number(data?.ordHeader?.discount || 0));
      if (data?.ordDelivery?.id) {
        if (!Number(data.ordHeader.free_delivery) && data?.ordDelivery?.cod == 0) {
          setDeliveryCharges(Number(data?.ordDelivery?.delivery_charges || 0));
        }
      }
      if (data?.payments) {
        const totalPaid = data?.payments.reduce(
          (total, payment) => total + Number(payment.amount || 0),
          0,
        );
        setPaid(totalPaid);
      } else {
        setPaid("0.00");
      }
    } else if (reference === "QUOTATION") {
      setPending(true);
      try {
        const res = await fetch(`/api/pos/terminal/quotation/${referenceId}`);
        if (!res.ok) return;
        const data = await res.json();
        setCustomerField("customerState",0);
        setCustomerField("customerId",data.header.customer_id);
        setRows(data.items);
        setDiscount(Number(data.header.discount || 0));
        setDeliveryCharges(Number(data.header.delivery_charges || 0));
        setPaid(0);
      } finally { setPending(false); }
    }
  };

  return (
    <div
      className={`${island && `bg-white rounded-xl shadow-md  p-4`} flex flex-col space-y-4`}
    >
      <div className="flex gap-2 justify-between items-center">
        <div className="flex items-center bg-gray-200 hover:bg-gray-300 rounded-xl">
          <button
            className={`px-4 py-1.5 rounded-xl transition-colors duration-300 ${reference == `DIRECT` ? `bg-blue-500  text-white` : `text-gray-600`}`}
            onClick={() => {
              resetInvType();
            }}
          >
            Direct
          </button>
          <button
            className={`px-4 py-1.5 rounded-xl transition-colors duration-300 ${reference == `JOB` ? `bg-blue-500  text-white` : `text-gray-600`}`}
            onClick={() => {
              resetInvType();
              setHeaderField(`reference`, `JOB`);
            }}
          >
            Job
          </button>

          <button
            className={`px-4 py-1.5 rounded-xl  transition-colors duration-300 ${reference == `ORD` ? `bg-blue-500  text-white` : `text-gray-600`}`}
            onClick={() => {
              resetInvType();
              setHeaderField(`reference`, `ORD`);
            }}
          >
            Order
          </button>
          <button
            className={`px-4 py-1.5 rounded-xl  transition-colors duration-300 ${reference == `QUOTATION` ? `bg-blue-500  text-white` : `text-gray-600`}`}
            onClick={() => {
              resetInvType();
              setHeaderField(`reference`, `QUOTATION`);
            }}
          >
            Quote
          </button>
        </div>
        <div className="flex gap-2 items-center">
          <button
            onClick={() => {
              handleLoad();
            }}
            disabled={pending}
            className={`px-3 text-white py-1.5 rounded-xl text-ellipsis line-clamp-1 ${referenceId !== `` && `scale-100`} scale-0 transition-all group bg-green-400 hover:bg-green-600 duration-300`}
          >
            {pending
              ? `Wait ... !`
              : reference == `JOB`
                ? `Load Job`
                : reference === `ORD`
                  ? `Load Order`
                  : `Load Quote`}
          </button>
          <button
            onClick={() => {
              resetInvType();
              resetINVOICE();
            }}
            className="px-2 text-white py-2 rounded-xl group bg-red-400 hover:bg-red-600 transition-colors duration-300"
          >
            <RefreshCcw
              size={20}
              className="group-hover:rotate-90 transition-transform duration-300"
            />
          </button>
        </div>
      </div>
      {/* exsisting customer */}
      {reference == `JOB` ? (
        <div className="">
          <ComboboxAdapter
            name={`Select Job`}
            placeholder={`Select Job ...`}
            items={
              jobList || [
                { value: 0, label: `Job 1` },
                { value: 1, label: `Job 2` },
                { value: 2, label: `Job 3` },
              ]
            }
            defaultValue={referenceId}
            onChange={(value, selected) => {
              setCustomerField(`customerState`, 0);
              setCustomerField(`customerId`, selected?.customer_id);
              setHeaderField(`referenceId`, value);
            }}
          />
        </div>
      ) : reference == `QUOTATION` ? (
        <div className="">
          <ComboboxAdapter
            name={`quote`}
            placeholder={`Select Quote ...`}
            items={
              quoteList || [
                { value: 0, label: `Qoute 1` },
                { value: 1, label: `Qoute 2` },
                { value: 2, label: `Qoute 3` },
              ]
            }
            defaultValue={referenceId}
            onChange={(val, selected) => {setCustomerField("customerState",0);setCustomerField("customerId",selected?.customer_id);setHeaderField("referenceId",val);}}
          />
        </div>
      ) : reference == `ORD` ? (
        <div className="">
          <ComboboxAdapter
            name={`order`}
            placeholder={`Select Order ...`}
            items={
              orderList || [
                { value: 0, label: `Order 1` },
                { value: 1, label: `Order 2` },
                { value: 2, label: `Order 3` },
              ]
            }
            defaultValue={referenceId}
            onChange={(val, selected) => {
              setCustomerField(`customerState`, 0);
              setCustomerField(`customerId`, selected?.customer_id);
              setHeaderField(`referenceId`, val);
            }}
          />
        </div>
      ) : (
        <div className="">
          <NextInput
            readonly={true}
            value={`Direct Invoice Mode`}
            inputClassName={`bg-red-100`}
            name={`direct`}
          />
        </div>
      )}
    </div>
  );
};

export default SelectTrnDoc;
