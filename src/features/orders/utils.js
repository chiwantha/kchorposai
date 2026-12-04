import { getWaybillCompany } from "@/constant/Company";
export const handleWaybillPrint = (data) => {
  const CompanyData = getWaybillCompany(data.company);
  const escapeHtml = (value) =>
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
  const trackingNo = String(data.trackingNo ?? "").trim();
  if (!trackingNo || !/^[\x20-\x7e]+$/.test(trackingNo)) {
    throw new Error("A valid tracking number is required.");
  }
  const weight = Number(data.weight);
  const codAmount = data.isPaid === true ? 0 : Number(data.codAmount);
  if (!Number.isFinite(weight) || weight < 0) {
    throw new Error("Invalid weight.");
  }
  if (!Number.isFinite(codAmount) || codAmount < 0) {
    throw new Error("Invalid COD amount.");
  }
  // Code 128 barcode — works without external libraries.
  const patterns = [
    "212222",
    "222122",
    "222221",
    "121223",
    "121322",
    "131222",
    "122213",
    "122312",
    "132212",
    "221213",
    "221312",
    "231212",
    "112232",
    "122132",
    "122231",
    "113222",
    "123122",
    "123221",
    "223211",
    "221132",
    "221231",
    "213212",
    "223112",
    "312131",
    "311222",
    "321122",
    "321221",
    "312212",
    "322112",
    "322211",
    "212123",
    "212321",
    "232121",
    "111323",
    "131123",
    "131321",
    "112313",
    "132113",
    "132311",
    "211313",
    "231113",
    "231311",
    "112133",
    "112331",
    "132131",
    "113123",
    "113321",
    "133121",
    "313121",
    "211331",
    "231131",
    "213113",
    "213311",
    "213131",
    "311123",
    "311321",
    "331121",
    "312113",
    "312311",
    "332111",
    "314111",
    "221411",
    "431111",
    "111224",
    "111422",
    "121124",
    "121421",
    "141122",
    "141221",
    "112214",
    "112412",
    "122114",
    "122411",
    "142112",
    "142211",
    "241211",
    "221114",
    "413111",
    "241112",
    "134111",
    "111242",
    "121142",
    "121241",
    "114212",
    "124112",
    "124211",
    "411212",
    "421112",
    "421211",
    "212141",
    "214121",
    "412121",
    "111143",
    "111341",
    "131141",
    "114113",
    "114311",
    "411113",
    "411311",
    "113141",
    "114131",
    "311141",
    "411131",
    "211412",
    "211214",
    "211232",
    "2331112",
  ];
  const codes = Array.from(
    trackingNo,
    (character) => character.charCodeAt(0) - 32,
  );
  const checksum =
    (104 +
      codes.reduce((total, code, index) => total + code * (index + 1), 0)) %
    103;
  let barcodeBars = "";
  let position = 10;
  for (const code of [104, ...codes, checksum, 106]) {
    Array.from(patterns[code], Number).forEach((width, index) => {
      if (index % 2 === 0) {
        barcodeBars += `
          <rect
            x="${position}"
            y="0"
            width="${width}"
            height="60"
            fill="black"
          />
        `;
      }
      position += width;
    });
  }
  const phones = [data.customerPhone1, data.customerPhone2]
    .filter(Boolean)
    .join(" - ");
  const today = new Date();
  const date = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("/");
  const amount = codAmount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const html = `
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <title>Waybill ${escapeHtml(data.orderNo)}</title>
        <style>
          * { box-sizing: border-box; }
          @page { size: A5 portrait; margin: 6mm; }
          html, body { margin: 0; padding: 0; background: #fff; color: #171717;
            font-family: Arial, Helvetica, sans-serif; }
          .sheet { width: 136mm; height: 197mm; margin: 0 auto; }
          .content { display: flex; flex-direction: column; min-height: 197mm; }
          h1 { margin: 0; font-size: 20pt; line-height: 1.15; text-align: center;
            letter-spacing: -.4px; overflow-wrap: anywhere; }
          .subtitle { display: block; text-align: center; font-size: 9pt;
            color: #555; padding: 1.5mm 0 3mm; border-bottom: 2px solid #171717; }
          .addresses { padding: 4mm 0; border-bottom: 1px solid #ccc; }
          .address + .address { margin-top: 4mm; padding-top: 4mm;
            border-top: 1px solid #e0e0e0; }
          h2 { margin: 0 0 1mm; font-size: 8pt; letter-spacing: 1px; color: #555; }
          .address p { margin: 0; font-size: 10.5pt; line-height: 1.3;
            white-space: pre-line; overflow-wrap: anywhere; }
          .address p:first-of-type { font-weight: 700; }
          .address p { font-size: 12pt; }
          .address p:first-of-type { font-size: 14pt; }
          .metadata { padding: 4mm 0 2mm; font-size: 9pt; }
          .row { display: flex; justify-content: space-between; gap: 3mm; }
          .row p { min-width: 0; }
          .metadata p { margin: 0 0 3mm; line-height: 1.3; overflow-wrap: anywhere;}
          .description { font-size: 9pt; white-space: pre-line; }
          .cod { display: flex; flex-direction: column; align-items: center;
            justify-content: center; width: 100%; gap: 2mm; padding: 4mm 3mm;
            border: 2px solid #171717; border-radius: 2mm; text-align: center;
            font-weight: 700; margin-top: 1mm; break-inside: avoid; }
          .cod-label { font-size: 12pt; letter-spacing: 1px; }
          .cod-amount { font-size: 26pt; line-height: 1.1; overflow-wrap: anywhere;
            max-width: 100%; }
          .cod.paid .cod-label { font-size: 24pt; }
          .tracking { padding-top: 5mm; text-align: center; break-inside: avoid; }
          .tracking h2 { margin-bottom: 2mm; font-size: 8pt; }
          .barcode { display: block; width: 116mm; max-width: 100%; height: 18mm;
            margin: auto; }
          .tracking p { margin: 1.5mm 0 0; font-size: 12pt; font-weight: 700;
            letter-spacing: 1px; overflow-wrap: anywhere; }
          footer { margin-top: auto; padding-top: 3mm; text-align: center;
            font-size: 8pt; color: #555; overflow-wrap: anywhere; }
          @media print { .sheet { margin: 0; } }
        </style>
      </head>
      <body>
        <main class="sheet">
          <div class="content">
          ${CompanyData.logo ? `<img src="${escapeHtml(new URL(CompanyData.logo,window.location.href).href)}" alt="Company logo" style="display:block;max-height:12mm;max-width:40mm;object-fit:contain;margin:0 auto 1mm"/>` : ""}
          <h1>${escapeHtml(CompanyData.name)}</h1>
          <span class="subtitle">${escapeHtml(CompanyData.subtitle)}</span>

          <section class="addresses">
            <div class="address">
              <h2>FROM:</h2>
              <p>${escapeHtml(CompanyData.name)}</p>
              <p>${escapeHtml(CompanyData.address)}</p>
              <p>Phone: ${escapeHtml(
                [CompanyData.contact1, CompanyData.contact2]
                  .filter(Boolean)
                  .join(" - "),
              )}</p>
            </div>
            <div class="address">
              <h2>TO:</h2>
              <p>${escapeHtml(data.customerName)}</p>
              <p>${escapeHtml(data.customerAddress)}</p>
              <p>Phone: ${escapeHtml(phones)}</p>
            </div>
          </section>
          <section class="metadata">
            <div class="row">
            <p>ORDER NUMBER: ${escapeHtml(data.orderNo)}</p>
              <p>DATE: ${date}</p>
            </div>
            <p>WEIGHT: ${weight.toFixed(2)} KG</p>
            ${
              data.description
                ? `
              <p class="description">
              ${
                data.description
                  ? `DESCRIPTION: ${escapeHtml(data.description)}`
                  : "DESCRIPTION: Fragile"
              }
            </p>`
                : ""
            }
          </section>
          <section class="cod ${data.isPaid === true ? "paid" : ""}">
            <span class="cod-label">
              ${data.isPaid === true ? "PAID" : "COD AMOUNT:"}
            </span>
            ${
              data.isPaid !== true
                ? `<span class="cod-amount">Rs. ${amount}</span>`
                : ""
            }
          </section>
          <section class="tracking">
            <h2>Tracking ID</h2>
            <svg
              class="barcode"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 ${position + 10} 60"
              preserveAspectRatio="none"
            >
              ${barcodeBars}
            </svg>
            <p>${escapeHtml(trackingNo)}</p>
          </section>
          <footer>${escapeHtml(CompanyData.footer ?? "")}</footer>
        </div>
        </main>
      </body>
    </html>
  `;
  // Hidden iframe prints only the waybill.
  const iframe = document.createElement("iframe");
  iframe.title = "Waybill print";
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
  iframe.onload = async () => {
    const printWindow = iframe.contentWindow;
    try {
      await printWindow.document.fonts.ready;
      await Promise.all(Array.from(printWindow.document.images, image => image.decode().catch(()=>{})));
      printWindow.addEventListener(
        "afterprint",
        () => setTimeout(() => iframe.remove(), 0),
        { once: true },
      );
      // Measure real content after fonts load; shrink only when necessary.
      // No text is clipped or removed to force a single page.
      const sheet = printWindow.document.querySelector(".sheet");
      const content = printWindow.document.querySelector(".content");
      const availableHeight = sheet.clientHeight - 2;
      content.style.minHeight = "0";
      let scale = 1;
      for (let attempt = 0; attempt < 5; attempt += 1) {
        const actualHeight = content.getBoundingClientRect().height;
        if (actualHeight <= availableHeight) break;
        scale *= availableHeight / actualHeight;
        content.style.zoom = String(scale);
      }
      content.style.minHeight = `${availableHeight / scale}px`;
      await new Promise((resolve) =>
        printWindow.requestAnimationFrame(resolve),
      );
      printWindow.focus();
      printWindow.print();
    } catch (error) {
      iframe.remove();
      console.error("Could not print waybill:", error);
    }
  };
  iframe.srcdoc = html;
  document.body.appendChild(iframe);
};
