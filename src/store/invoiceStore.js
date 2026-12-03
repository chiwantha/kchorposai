import { PAYMENT_STATUS } from "@/features/payments/constant";
import { calculateWarrantyEndDate } from "@/lib/utils";
import { create } from "zustand";

// Convert values to numbers
const toNumber = (value) => {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
};

// Calculate gross total
const calculateGrossTotal = (rows) => {
  return rows.reduce((sum, row) => {
    return sum + toNumber(row.lineTotal);
  }, 0);
};

// Calculate invoice totals
const calculateTotals = (grossTotal, discount, paid, deliveryCharges) => {
  const netTotal =
    toNumber(grossTotal) - toNumber(discount) + toNumber(deliveryCharges);

  const balance = netTotal - toNumber(paid);

  return {
    netTotal,
    balance,
  };
};

export const useINVOICEStore = create((set, get) => ({
  // Header
  invId: "",
  invNo: "",
  docType: "INVOICE",
  date: "",

  reference: "DIRECT",
  referenceId: "",

  // Amounts
  paid: 0,
  downPayment: "",
  grossTotal: 0,
  deliveryCharges: 0,
  discount: 0,
  netTotal: 0,
  balance: 0,

  // Meta
  note: "",
  status: 0,
  paymentState: PAYMENT_STATUS.UNPAID,
  quoteExpiryDate: "",
  billEdit: true,

  // Items
  rows: [],

  // Header actions
  setHeaderField: (field, value) => {
    set({
      [field]: value,
    });
  },

  // Discount
  setDiscount: (discount) => {
    const { balance, netTotal } = calculateTotals(
      get().grossTotal,
      discount,
      get().paid,
      get().deliveryCharges,
    );

    set({
      discount,
      balance,
      netTotal,
    });
  },

  // Paid amount
  setPaid: (paid) => {
    const { balance, netTotal } = calculateTotals(
      get().grossTotal,
      get().discount,
      paid,
      get().deliveryCharges,
    );

    set({
      paid,
      balance,
      netTotal,
    });
  },

  // Delivery charges
  setDeliveryCharges: (deliveryCharges) => {
    const { balance, netTotal } = calculateTotals(
      get().grossTotal,
      get().discount,
      get().paid,
      deliveryCharges,
    );

    set({
      deliveryCharges,
      balance,
      netTotal,
    });
  },

  // Reset legacy payment fields
  resetINVPayment: () => {
    set({
      cashAmount: "",
      cardAmount: "",
      bankAmount: "",
      creditAmount: "",
      dueDate: "",
      cardDigits: "",
      cardType: "",
      cashReceived: "",
      downPayment: "",
    });
  },

  // Reset invoice
  resetINVOICE: () => {
    set({
      // Header
      invId: "",
      invNo: "",
      docType: "INVOICE",
      date: "",

      reference: "DIRECT",
      referenceId: "",

      // Amounts
      paid: 0,
      downPayment: "",
      grossTotal: 0,
      deliveryCharges: 0,
      discount: 0,
      netTotal: 0,
      balance: 0,

      // Meta
      note: "",
      status: 0,
      paymentState: PAYMENT_STATUS.UNPAID,
      quoteExpiryDate: "",
      billEdit: true,

      // Items
      rows: [],
    });
  },

  // Add row
  addRow: (item) => {
    const newRow = {
      tempId: crypto.randomUUID(),

      itemId: item.itemId,
      itemName: item.itemName,
      itemType: item.itemType,

      cost: item.cost || 0,
      selling: item.selling || 0,

      warrantyId: item.warrantyId || null,
      warrantyName: item.warrantyName || null,
      warrantyEndDate: item.warrantyEndDate || null,

      quantity: item.quantity || 0,

      reserved:
        get().reference === "JOB" || get().reference === "ORD"
          ? item.quantity
          : 0,

      lineTotal: toNumber(item.selling) * toNumber(item.quantity),

      serial: item.serial || false,
      showSerials: false,
      serials: [],

      note: item.note,
    };

    const rows = [...get().rows, newRow];

    const grossTotal = calculateGrossTotal(rows);

    const { balance, netTotal } = calculateTotals(
      grossTotal,
      get().discount,
      get().paid,
      get().deliveryCharges,
    );

    set({
      rows,
      grossTotal,
      balance,
      netTotal,
    });
  },

  // Update row
  updateRow: (tempId, field, value) => {
    const rows = get().rows.map((row) => {
      if (row.tempId !== tempId) {
        return row;
      }

      const updatedRow = {
        ...row,
        [field]: value,
      };

      // Recalculate line total
      updatedRow.lineTotal =
        toNumber(updatedRow.selling) * toNumber(updatedRow.quantity);

      // Handle serial quantity
      if (field === "quantity" && updatedRow.serial) {
        const qty = Math.max(0, Math.floor(toNumber(updatedRow.quantity)));

        const serials = Array.isArray(updatedRow.serials)
          ? updatedRow.serials
          : [];

        // Grow serial array
        if (qty > serials.length) {
          updatedRow.serials = [
            ...serials,
            ...Array(qty - serials.length).fill(""),
          ];
        }

        // Shrink serial array
        else if (qty < serials.length) {
          updatedRow.serials = serials.slice(0, qty);
        }
      }

      return updatedRow;
    });

    const grossTotal = calculateGrossTotal(rows);

    const { balance, netTotal } = calculateTotals(
      grossTotal,
      get().discount,
      get().paid,
      get().deliveryCharges,
    );

    set({
      rows,
      grossTotal,
      balance,
      netTotal,
    });
  },

  // Update serial
  updateSerial: (tempId, serialIndex, value) => {
    const rows = get().rows.map((row) => {
      if (row.tempId !== tempId) {
        return row;
      }

      const serials = [...row.serials];

      serials[serialIndex] = value;

      return {
        ...row,
        serials,
      };
    });

    set({ rows });
  },

  // Remove row
  removeRow: (tempId) => {
    const rows = get().rows.filter((row) => row.tempId !== tempId);

    const grossTotal = calculateGrossTotal(rows);

    const { balance, netTotal } = calculateTotals(
      grossTotal,
      get().discount,
      get().paid,
      get().deliveryCharges,
    );

    set({
      rows,
      grossTotal,
      balance,
      netTotal,
    });
  },

  // Set rows from API
  setRows: (rowsData) => {
    const rows = rowsData.map((row) => {
      const selling = toNumber(
        row.unit_price ?? row.unit_selling ?? row.selling,
      );

      const quantity = toNumber(row.quantity);

      return {
        tempId: crypto.randomUUID(),

        itemId: row.item_id ?? row.itemId,
        itemName: row.item_name ?? row.itemName,
        itemType: row.item_type ?? row.itemType,

        warrantyId: row.warranty_id ?? row.warrantyId,

        warrantyName: row.warranty_name ?? row.warrantyName ?? null,

        warrantyEndDate:
          row.warrantyEndDate ??
          (row.warranty_id
            ? calculateWarrantyEndDate(row.warranty_duration)
            : null),

        cost: toNumber(row.unit_cost ?? row.cost),

        selling,
        quantity,

        reserved:
          get().reference === "JOB" || get().reference === "ORD" ? quantity : 0,

        lineTotal: toNumber(
          row.line_total ?? row.lineTotal ?? selling * quantity,
        ),

        serial: row.serial == 1,

        serials: Array.isArray(row.serials) ? row.serials : [],

        showSerials: false,

        note: row.note || "",
      };
    });

    const grossTotal = calculateGrossTotal(rows);

    const { balance, netTotal } = calculateTotals(
      grossTotal,
      get().discount,
      get().paid,
      get().deliveryCharges,
    );

    set({
      rows,
      grossTotal,
      balance,
      netTotal,
    });
  },

  // Toggle serials
  toggleSerials: (tempId) => {
    const rows = get().rows.map((row) => {
      if (row.tempId !== tempId) {
        return row;
      }

      return {
        ...row,
        showSerials: !row.showSerials,
      };
    });

    set({ rows });
  },

  // Remove serial
  removeSerial: (tempId, serialNo) => {
    const rows = get().rows.map((row) => {
      if (row.tempId !== tempId) {
        return row;
      }

      return {
        ...row,
        serials: row.serials.filter((serial) => serial !== serialNo),
      };
    });

    set({ rows });
  },
}));
