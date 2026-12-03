"use client";

import { useEffect } from "react";
import { useSearchParams } from "next/navigation";

import SelectCustomer from "../../customer/components/SelectCustomer";
import SelectTrnDoc from "./SelectTrnDoc";
import InvoiceRow from "./InvoiceRow";
import { useINVOICEStore } from "@/store/invoiceStore";
import { useCUSTOMERStore } from "@/store/customerStore";
import PaymentSection from "./Payment";
import PaymentNew from "./PaymentNew";

const Terminal = ({
  customersList,
  itemsList,
  quotationList,
  jobList,
  warrantyList,
  orderList,
}) => {
  const params=useSearchParams();
  const linkedDoc=params.get("doc"), linkedId=params.get("docId");
  const docType = useINVOICEStore((state) => state.docType);
  const reference = useINVOICEStore((state) => state.reference);
  const setHeaderField = useINVOICEStore((state) => state.setHeaderField);
  const resetINVOICE = useINVOICEStore((state) => state.resetINVOICE);
  const resetCustomer = useCUSTOMERStore((state) => state.resetCustomer);

  useEffect(() => {
    resetINVOICE();
    resetCustomer();
    const list=linkedDoc==='JOB'?jobList:linkedDoc==='ORD'?orderList:[];
    const selected=(list||[]).find(row=>String(row.value)===linkedId);
    if (selected) {
      setHeaderField("reference", linkedDoc);
      setHeaderField("referenceId", selected.value);
      useCUSTOMERStore.getState().setCustomerField("customerId", selected.customer_id);
    }
  }, [linkedDoc,linkedId]);

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 2xl:grid-cols-4 gap-4">
        {/* Left Side */}
        <div className="2xl:col-span-3">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4 ">
            {/* Document Type */}
            <div
              style={{
                animationDelay: `${1 * 100}ms`,
              }}
              className="xl:col-span-1 col-span-full animate-fade-up opacity-0"
            >
              <div className=" rounded-xl shadow-md h-full">
                <div
                  className={`grid grid-cols-2 rounded-xl h-full ${
                    reference === "DIRECT" ? "bg-gray-200" : "bg-red-100"
                  }`}
                >
                  <button
                    className={`px-4 py-2 rounded-xl transition-colors ${
                      docType === "INVOICE"
                        ? "bg-green-500 text-white"
                        : "text-gray-600"
                    }`}
                    onClick={() => {
                      resetINVOICE();
                      resetCustomer();
                      setHeaderField("docType", "INVOICE");
                    }}
                  >
                    Invoice
                  </button>
                  <button
                    className={`px-4 py-2 rounded-xl transition-colors ${
                      docType === "QUOTATION" ? "bg-amber-500 text-white" : ""
                    }`}
                    onClick={() => {
                      resetINVOICE();
                      resetCustomer();
                      setHeaderField("docType", "QUOTATION");
                    }}
                    disabled={reference !== "DIRECT"}
                  >
                    Quote
                  </button>
                </div>
              </div>
            </div>

            {/* Transaction Document */}
            <div
              style={{
                animationDelay: `${2 * 100}ms`,
              }}
              className="xl:col-span-2 animate-fade-up opacity-0"
            >
              <SelectTrnDoc
                jobList={jobList}
                quoteList={quotationList}
                orderList={orderList}
              />
            </div>

            {/* Customer */}
            <div
              style={{
                animationDelay: `${3 * 100}ms`,
              }}
              className="xl:col-span-2 animate-fade-up opacity-0 z-50"
            >
              <SelectCustomer customersList={customersList} />
            </div>

            {/* Invoice Rows */}
            <div
              style={{
                animationDelay: `${5 * 100}ms`,
              }}
              className="col-span-full animate-fade-up opacity-0 z-40"
            >
              <div className="bg-white p-4 rounded-xl shadow-md overflow-hidden">
                <InvoiceRow
                  item_list={itemsList}
                  warranty_list={warrantyList}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Side */}
        <div
          style={{
            animationDelay: `${3 * 100}ms`,
          }}
          className="2xl:col-span-1 animate-fade-up opacity-0"
        >
          <PaymentNew />
          {/* <PaymentSection2 /> */}
        </div>
      </div>
    </div>
  );
};

export default Terminal;
