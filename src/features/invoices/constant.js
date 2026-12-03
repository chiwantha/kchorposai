export const invoiceTempaltes = {
  THANKYOU: ({ customerName, docType, paymentMethod, creditAmount }) => `
Hello ${customerName},

${
  docType === "QUOTATION"
    ? `Thank you for requesting a quotation from Theory Computer Solutions. Please let us know if you have any questions or would like to proceed.`
    : `Thank you for your purchase and for choosing Theory Computer Solutions.${
        paymentMethod === "CREDIT"
          ? `

Payment Type : Credit
Credit Amount : Rs. ${Number(creditAmount).toFixed(2)}
Please settle your outstanding balance by the agreed due date.`
          : ""
      }`
}

Regards,
Theory Computer Solutions
`,
};
