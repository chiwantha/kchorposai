import { CompanyData } from "@/constant/Company";
import { formatDateTimeYear } from "@/lib/utils";

const escapeHTML = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (character) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[character],
  );

export const printAdvanceReceipt = async ({
  amount,
  company = CompanyData,
  referenceNo = "",
  phone = "",
  cashierName = "",
  customerName = "",
  date = new Date().toISOString(),
}) => {
  if (company.settingsUnavailable) throw new Error("Company settings unavailable. Refresh before printing.");
  const advance = Number(amount);

  if (!Number.isFinite(advance) || advance <= 0) {
    throw new Error("Enter a valid advance payment amount.");
  }

  const money = advance.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  const logoSource = company.logo?.src || company.logo;

  const logoUrl = logoSource
    ? new URL(logoSource, window.location.href).href
    : "";

  const contacts = [company.contact1, company.contact2]
    .filter(Boolean)
    .join(" - ");

  const line = (value, className = "small") =>
    value ? `<div class="${className}">${escapeHTML(value)}</div>` : "";

  const html = `
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <title>Advance Payment Receipt</title>

        <style>
          @page {
            margin: 0;
          }

          * {
            box-sizing: border-box;
          }

          html,
          body {
            margin: 0;
            padding: 0;
            background: #fff;
            color: #000;
          }

          .receipt {
            width: 80mm;
            max-width: 80mm;
            padding: 3mm 2.5mm;
            font-family: Arial, Helvetica, sans-serif;
            font-size: 11px;
            line-height: 1.35;
            overflow-wrap: anywhere;
          }

          .center {
            text-align: center;
          }

          .logo {
            display: block;
            width: 60mm;
            height: 25mm;
            object-fit: contain;
            margin: 0 auto 1.5mm;
          }

          .company {
            font-size: 18px;
            font-weight: 700;
            text-transform: uppercase;
            line-height: 1.15;
          }

          .subtitle {
            font-size: 10px;
            font-weight: 700;
            margin-top: 1mm;
          }

          .small {
            font-size: 10px;
          }

          .divider {
            border-top: 1px dashed #000;
            margin: 2.5mm 0;
          }

          .title {
            font-size: 17px;
            font-weight: 800;
            line-height: 1.25;
          }

          .reference {
            font-size: 12px;
            font-weight: 700;
            margin: 1.5mm 0;
          }

          .details {
            display: flex;
            flex-direction: column;
            gap: 1.5mm;
          }

          .row {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            gap: 3mm;
          }

          .row span:last-child {
            text-align: right;
            font-weight: 700;
            min-width: 0;
          }

          .label {
            font-size: 11px;
            font-weight: 700;
          }

          .payment {
            padding: 2mm 0;
            break-inside: avoid;
          }

          .amount {
            font-size: 23px;
            font-weight: 800;
            margin-top: 1.5mm;
          }

          .thanks {
            font-size: 13px;
            font-weight: 700;
            margin-bottom: 1.5mm;
          }

          .system {
            margin-top: 3mm;
          }

          @media print {
            html,
            body {
              width: 80mm;
            }

            .receipt {
              margin: 0;
            }
          }
        </style>
      </head>

      <body>
        <main class="receipt">
          <header class="center">
            ${
              logoUrl
                ? `<img
                    class="logo"
                    src="${escapeHTML(logoUrl)}"
                    alt="Company logo"
                  />`
                : ""
            }

            ${line(company.name || "Company Name", "company")}
            ${line(company.subtitle, "subtitle")}
            ${line(contacts)}
            ${line(company.webUrl)}
            ${line(company.address)}
          </header>

          <div class="divider"></div>

          <section class="center">
            <div class="title">ADVANCE PAYMENT RECEIPT</div>

            ${referenceNo ? line(`Reference: ${referenceNo}`, "reference") : ""}

            ${line(formatDateTimeYear(date))}
          </section>

          ${
            phone || cashierName
              ? `
                <div class="divider"></div>

                <section class="details">
                  ${
                    phone
                      ? `
                        <div class="row">
                          <span>Phone</span>
                          <span>${escapeHTML(phone)}</span>
                        </div>
                      `
                      : ""
                  }

                  ${
                    customerName
                      ? `
                        <div class="row">
                          <span>Customer</span>
                          <span>${escapeHTML(customerName)}</span>
                        </div>
                      `
                      : ""
                  }

                  ${
                    cashierName
                      ? `
                        <div class="row">
                          <span>Cashier</span>
                          <span>${escapeHTML(cashierName)}</span>
                        </div>
                      `
                      : ""
                  }
                </section>
              `
              : ""
          }

          <div class="divider"></div>

          <section class="center payment">
            <div class="label">ADVANCE AMOUNT RECEIVED</div>
            <div class="amount">Rs. ${escapeHTML(money)}</div>
          </section>

          <div class="divider"></div>

          <footer class="center">
            <div class="thanks">Thank You!</div>
            <div class="small">
              Please retain this receipt for reference.
            </div>

            <div class="system">
              <div class="small">System By: K-Chord (Pvt) Ltd</div>
              <div class="small">078 880 6670</div>
            </div>
          </footer>
        </main>
      </body>
    </html>
  `;

  const iframe = document.createElement("iframe");

  iframe.title = "Advance payment receipt";
  iframe.setAttribute("aria-hidden", "true");

  iframe.style.cssText = `
    position: fixed;
    width: 1px;
    height: 1px;
    left: 0;
    top: 0;
    border: 0;
    opacity: 0;
    pointer-events: none;
  `;

  return new Promise((resolve, reject) => {
    iframe.onload = async () => {
      const printWindow = iframe.contentWindow;

      try {
        if (!printWindow) {
          throw new Error("Could not open the receipt for printing.");
        }

        await printWindow.document.fonts.ready;

        // Wait for the company logo before printing.
        await Promise.all(
          Array.from(printWindow.document.images).map((image) =>
            image.decode().catch(() => {}),
          ),
        );

        printWindow.addEventListener(
          "afterprint",
          () => {
            setTimeout(() => iframe.remove(), 0);
          },
          { once: true },
        );

        await new Promise((ready) => printWindow.requestAnimationFrame(ready));

        printWindow.focus();
        printWindow.print();

        resolve();
      } catch (error) {
        iframe.remove();
        reject(error);
      }
    };

    iframe.srcdoc = html;
    document.body.appendChild(iframe);
  });
};
