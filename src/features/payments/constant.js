export const PAYMENT_METHOD = {
  CASH: "CASH",
  CARD: "CARD",
  BANK: "BANK",
  MIX: "MIX",
};

export const SETTLEMENT_STATUS = {
  FULL: "FULL",
  CREDIT: "CREDIT",
};

export const PAYMENT_STATUS = {
  UNPAID: "UNPAID",
  PARTIAL: "PARTIAL",
  PAID: "PAID",
};

export const PAYMENT_TYPE = {
  IN: "IN",
  OUT: "OUT",
};

export const paymentsSmsTemplate = {
  ADVANCE: (data) => `
Hello ${data.customerName},

We have successfully received your advance payment.

${data.doc} No: ${data.docNo}
Amount: Rs. ${data.amount}

Thank you!
`,
};

export const TRNS_STATE = {
  ACTIVE: "ACTIVE",
  VOID: "VOID",
};
