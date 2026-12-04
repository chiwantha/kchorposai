// InvoicePreviewThermal.jsx
"use client";

import { toast } from "react-toastify";
import Button from "@/components/button/Button";
import { useCompany } from "@/context/CompanyContext";
import { formatDateTimeYear } from "@/lib/utils";
import { format_date } from "@/lib/validation";
import { ChevronLeft, Printer } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const handlePrint = () => {
  const printContent = document.getElementById("invoice-thermal");

  if (!printContent) return;

  const originalContent = document.body.innerHTML;

  document.body.innerHTML = printContent.outerHTML;

  window.print();

  document.body.innerHTML = originalContent;
  window.location.reload();
};

const money = (value) => Number(value || 0).toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:4});

const InvoicePreviewThermal = ({ invoiceData, backURL }) => {
  const CompanyData = useCompany();
  const router = useRouter();

  const invData = invoiceData?.data;

  const [payments, setPayments] = useState({
    jobAdvance: 0,
    invAdvance: 0,
  });

  useEffect(() => {
    const jobAdvance =
      (invData?.payments ?? []).filter(payment => ["JOB","ORD"].includes(payment.doc)).reduce((total,payment) => total + Number(payment.amount),0);

    const invAdvance =
      (invData?.payments ?? []).filter(payment => payment.doc === "INV").reduce((total,payment) => total + Number(payment.amount),0);

    setPayments({
      jobAdvance,
      invAdvance,
    });
  }, [invData]);

  const isInvoice = invData?.header?.doc_type === "INVOICE";

  const customerName = invData?.header?.customerName || "Walk-in Customer";
  const phone = invData?.header?.phone || "";
  const phoneAlt = invData?.header?.phone_alt
    ? ` - ${invData?.header?.phone_alt}`
    : "";

  const documentNumber = invData?.header?.inv_no
    ? `${invData.header.inv_no}${
        invData.header.reference === "JOB"
          ? ` / JOB#${invData.header.reference_id}`
          : ""
      }`
    : "0";

  const cashierName = invData?.header?.cashierName || "Unknown";

  const paymentText = isInvoice
    ? invData?.header?.settlement === "CREDIT"
      ? `CREDIT ISSUED / ${money(invData?.header?.credit_amount)}`
      : invData?.header?.settlement || "Unknown"
    : "-";

  const dateText = isInvoice
    ? formatDateTimeYear(invData?.header?.created_at) || "0000 JAN 00"
    : `Valid Until ${format_date(invData?.header?.quote_expiry_date)}`;

  return (
    <>
      {/* Screen controls */}
      <div className="flex items-start justify-center gap-4">
        <div className=" flex flex-row justify-center">
          <div className="flex gap-4 items-center xl:flex-col">
            <Button
              name={<ChevronLeft size={30} />}
              // link={`/pos/terminal`}
              click={() => {
                router.push(backURL || `/pos/terminal`);
              }}
              pd={`py-4 px-4 flex items-center justify-center`}
              bg={`bg-gray-200 text-gray-500 hover:bg-gray-300 aspect-square `}
              fg={`font-bold text-lg`}
            />
            <Button
              name={<Printer size={30} />}
              click={()=>CompanyData.settingsUnavailable ? toast.error("Company settings unavailable. Refresh before printing.") : handlePrint()}
              pd={`py-4 px-4 flex items-center justify-center`}
              bg={`bg-green-500 text-white hover:bg-green-600`}
              fg={`font-bold text-lg`}
            />
          </div>
        </div>

        {/* Thermal receipt */}
        <div className="w-fit flex justify-center">
          <div
            id="invoice-thermal"
            className="thermal-receipt bg-white text-black mx-auto"
          >
            {/* Header */}
            <div className="text-center">
              {CompanyData.logo && (
                <div className="thermal-logo">
                  <Image
                    alt="logo"
                    src={CompanyData.logo || "/app/kchord.png"}
                  unoptimized
                    fill
                    sizes="50mm"
                    loading="eager"
                    className="object-contain"
                  />
                </div>
              )}

              <div className="thermal-company-name">
                {CompanyData.name || "Company Name"}
              </div>

              {CompanyData.subtitle && (
                <div className="thermal-subtitle">{CompanyData.subtitle}</div>
              )}

              <div className="thermal-company-info">
                {CompanyData.contact1
                  ? `${CompanyData.contact1} ${CompanyData.contact2 ? "- " + CompanyData.contact2 || "" : ""}`
                  : "011 000 0000 - 123 000 0000"}
              </div>

              {CompanyData.webUrl && (
                <div className="thermal-company-info">{CompanyData.webUrl}</div>
              )}

              {CompanyData.address && (
                <div className="thermal-company-info">
                  {CompanyData.address}
                </div>
              )}
            </div>

            <div className="thermal-line" />

            {/* Document */}
            <div className="text-center">
              <div className="thermal-document-title">
                {isInvoice ? "INVOICE" : "QUOTATION"}
              </div>

              <div className="thermal-document-number">{documentNumber}</div>

              <div className="thermal-small">{dateText}</div>

              <div className="thermal-small">Cashier: {cashierName}</div>
            </div>

            <div className="thermal-line" />

            {/* Customer */}
            <div>
              <div className="thermal-label">CUSTOMER</div>
              <div className="thermal-value">{customerName}</div>

              {phone && (
                <div className="thermal-small">
                  {phone}
                  {phoneAlt}
                </div>
              )}
            </div>

            <div className="thermal-line" />

            {/* Items */}
            <div>
              <div className="thermal-items-header">
                <span>ITEM</span>
                <span>QTY</span>
                <span>TOTAL</span>
              </div>

              <div className="thermal-line thermal-line-light" />

              {invData?.details?.length > 0 ? (
                invData.details.map((row, index) => (
                  <div key={index} className="thermal-item">
                    <div className="thermal-item-name">{row.item_name}</div>

                    <div className="thermal-item-row">
                      <span>
                        {money(row.unit_selling)} × {row.quantity}
                      </span>

                      <span className="thermal-item-total">
                        {money(row.line_total)}
                      </span>
                    </div>

                    {row.note && <div className="thermal-note">{row.note}</div>}
                  </div>
                ))
              ) : (
                <div className="thermal-empty">No Items Found!</div>
              )}
            </div>

            <div className="thermal-line" />

            {/* Totals */}
            <div className="thermal-totals">
              <div className="thermal-total-row">
                <span>Gross Total</span>
                <span>{money(invData?.header?.gross_total)}</span>
              </div>

              {payments.jobAdvance ? (
                <div className="thermal-total-row">
                  <span>Job / Order Advance</span>
                  <span>{money(payments.jobAdvance)}</span>
                </div>
              ) : null}

              <div className="thermal-total-row">
                <span>Discount</span>
                <span>{money(invData?.header?.discount)}</span>
              </div>

              {invData?.header?.delivery_charges &&
              invData?.header?.delivery_charges > 0 ? (
                <div className="thermal-total-row">
                  <span>Delivery Charges</span>
                  <span>{money(invData?.header?.delivery_charges)}</span>
                </div>
              ) : (
                false
              )}

              <div className="thermal-net-row">
                <span>NET TOTAL</span>
                <span>{money(invData?.header?.net_total)}</span>
              </div>

              {payments.invAdvance ? (
                <div className="thermal-total-row">
                  <span>Invoice Payments (Net)</span>
                  <span>{money(payments.invAdvance)}</span>
                </div>
              ) : null}

              {invData?.ledger && <div className="thermal-total-row"><span>Current Balance</span><span>{money(invData.ledger.balance)}</span></div>}
              <div className="thermal-line -mt-2" />
              <div className="thermal-total-row">
                <span>Cash Received</span>
                <span>{money(invData?.header?.received)}</span>
              </div>
              <div className="thermal-total-row">
                <span>Changes</span>
                <span>{money(invData?.header?.change_due)}</span>
              </div>
            </div>

            <div className="thermal-line" />

            {/* Payment */}
            <div className="text-center">
              <div className="thermal-label">PAYMENT</div>
              <div className="thermal-payment">{paymentText}</div>
              {isInvoice && <div className="thermal-small">{invData?.ledger?.paymentState || invData?.header?.state}</div>}
            </div>

            <div className="thermal-line" />

            {/* Footer */}
            <div className="text-center thermal-footer">
              <div className="thermal-thank-you">Thank You!</div>

              <div className="thermal-small">System By: K-Chord (Pvt) Ltd</div>

              <div className="thermal-small">078 880 6670</div>
            </div>
          </div>
        </div>
      </div>

      {/* Thermal printer CSS */}
      <style jsx global>{`
        .thermal-receipt {
          width: 80mm;
          max-width: 80mm;
          box-sizing: border-box;
          padding: 3mm 2.5mm;
          font-family: Arial, Helvetica, sans-serif;
          font-size: 11px;
          line-height: 1.35;
          overflow-wrap: anywhere;
        }

        .thermal-logo {
          position: relative;
          width: 60mm;
          height: 25mm;
          margin: 0 auto 1.5mm;
        }

        .thermal-company-name {
          font-size: 18px;
          font-weight: 700;
          text-transform: uppercase;
          line-height: 1.15;
        }

        .thermal-subtitle {
          font-size: 10px;
          font-weight: 700;
          margin-top: 1mm;
        }

        .thermal-company-info {
          font-size: 10px;
          line-height: 1.25;
        }

        .thermal-line {
          border-top: 1px dashed #000;
          margin: 2.5mm 0;
          width: 100%;
        }

        .thermal-line-light {
          margin: 1.5mm 0;
          border-top-style: solid;
        }

        .thermal-document-title {
          font-size: 18px;
          font-weight: 800;
          letter-spacing: 0.5px;
        }

        .thermal-document-number {
          font-size: 12px;
          font-weight: 700;
          margin-top: 1mm;
        }

        .thermal-label {
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.5px;
        }

        .thermal-value {
          font-size: 12px;
          font-weight: 700;
          margin-top: 0.5mm;
        }

        .thermal-small {
          font-size: 10px;
        }

        .thermal-items-header {
          display: grid;
          grid-template-columns: minmax(0, 1fr) 9mm 14mm;
          gap: 1mm;
          font-size: 10px;
          font-weight: 700;
        }

        .thermal-items-header span:nth-child(2),
        .thermal-items-header span:nth-child(3) {
          text-align: right;
        }

        .thermal-item {
          margin-bottom: 2.5mm;
          page-break-inside: avoid;
        }

        .thermal-item-name {
          font-size: 11px;
          font-weight: 700;
          line-height: 1.25;
        }

        .thermal-item-row {
          display: flex;
          justify-content: space-between;
          gap: 2mm;
          font-size: 10px;
          margin-top: 0.5mm;
        }

        .thermal-item-total {
          font-weight: 700;
          white-space: nowrap;
        }

        .thermal-note {
          font-size: 9px;
          font-style: italic;
          margin-top: 0.5mm;
        }

        .thermal-empty {
          text-align: center;
          padding: 4mm 0;
          font-size: 9px;
        }

        .thermal-totals {
          display: flex;
          flex-direction: column;
          gap: 1.2mm;
        }

        .thermal-total-row,
        .thermal-net-row {
          display: flex;
          justify-content: space-between;
          gap: 3mm;
          font-size: 11px;
        }

        .thermal-net-row {
          font-size: 14px;
          font-weight: 800;
          padding: 1.5mm 0;
        }

        .thermal-payment {
          font-size: 13px;
          font-weight: 800;
          margin-top: 1mm;
          text-transform: uppercase;
        }

        .thermal-footer {
          padding-bottom: 1mm;
        }

        .thermal-thank-you {
          font-size: 13px;
          font-weight: 700;
          margin-bottom: 1.5mm;
        }

        @media screen {
          .thermal-receipt {
            box-shadow: 0 2px 12px rgba(0, 0, 0, 0.12);
            border: 1px solid #e5e7eb;
          }
        }

        @media print {
          @page {
            size: 80mm auto;
            margin: 0;
          }

          html,
          body {
            width: 80mm;
            margin: 0 !important;
            padding: 0 !important;
            background: white !important;
          }

          body {
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }

          .thermal-receipt {
            width: 80mm;
            max-width: 80mm;
            margin: 0;
            padding: 3mm 2.5mm;
            box-shadow: none !important;
            border: 0 !important;
          }

          .thermal-receipt,
          .thermal-receipt * {
            color: #000 !important;
          }
        }
      `}</style>
    </>
  );
};

export default InvoicePreviewThermal;
