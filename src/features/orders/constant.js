export const ORDER_STATE = {
  PENDING: 0,
  STARTED: 1,
  FINISHED: 2,
  COMPLETED: 3,
  CANCELLED: 4,
};

export const orderTemplates = {
  CREATE: (data) => `
Hello ${data.customerName},

Your order has been created successfully.

Order No : ${data.ordNo}
Status: Pending to Start

Thank you !
`,

  STARTED: (data) => `
Hello ${data.customerName},

Work on your order has started.

Order No : ${data.ordNo}
Status: In Progress

We will notify you once the order is completed.

Thank you !
`,
  RESTARTED: (data) => `
Hello ${data.customerName},

Work on your order has been restarted.

Job No : ${data.ordNo}
Status: In Progress

We will notify you once the order is completed.

Thank you !
`,

  FINISHED: (data) => `
Hello ${data.customerName},

Your order has been completed.

Order No : ${data.ordNo}
Status: Completed
Total: Rs. ${data.netTotal}

${data.delivery ? "" : "Ready for collection. Please collect your order at your convenience."}

Thank you !
`,

  DISPATCHED: (data) => `
Hello ${data.customerName},

Your order ${data.ordNo} has been dispatched.

Order No : ${data.ordNo}
Status: Dispatched

${data.trackingNo ? `Tracking No : ${data.trackingNo}` : ""}

Thank you !
`,

  CANCELLED: (data) => `
Hello ${data.customerName},

Your order has been cancelled.

Order No : ${data.ordNo}
Reason: ${data.reason}

Please contact us if you need more information.

Thank you.
`,
};
