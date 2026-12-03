import { calculateWarrantyEndDate } from "@/lib/utils";
import { create } from "zustand";
import { useDELIVERYStore } from "./deliveryStore";
import { PAYMENT_STATUS } from "@/features/payments/constant";
import { calculateCourierPrice } from "@/features/courier/utils";

const calculateGrossTotal = (rows) => {
  return rows.reduce((sum, row) => {
    return sum + row.lineTotal;
  }, 0);
};

const calculateTotalWeight = (rows) => {
  return rows.reduce((sum, row) => {
    return sum + Number(row.itemWeight) * Number(row.quantity);
  }, 0);
};

const calculateTotals = (grossTotal, discount, paid) => {
  const netTotal = Number(grossTotal) - Number(discount);

  const balance = netTotal - Number(paid);

  return {
    netTotal,
    balance,
  };
};

export const useORDERStore = create((set, get) => ({
  // route handling
  section: `ITEMS`,

  // header
  ordId: ``,
  ordNo: ``,
  invNo: ``,
  // customerId we have that

  delivery: true,
  cod: false,
  courierId: "",
  courierFirstKg: 0,
  courierExtraKg: 0,
  totalWeight: 0,
  freeDelivery: false,
  trackingNo: ``,

  // amounts
  grossTotal: 0,
  paid: 0,
  deliveryCharges: 0,
  discount: 0,
  netTotal: 0,
  balance: 0,
  codAmount: 0,

  // Timeline
  deadline: ``,
  ordStart: ``,
  ordFinish: ``,

  paymentMethod: "CASH",
  downPayment: 0,

  // meta
  note: ``,
  // useId we have that
  createdAt: "",
  paymentState: PAYMENT_STATUS.UNPAID,
  state: 0,

  // items
  rows: [],

  // HEADER ACTIONS
  setHeaderField: (field, value) => {
    set({
      [field]: value,
    });
  },

  // DISCOUNT
  setDiscount: (discount) => {
    const { netTotal, balance } = calculateTotals(
      get().grossTotal,
      discount,
      get().paid,
    );

    set({
      discount,
      netTotal,
      balance,
    });
  },

  // FREE DELIVERY
  setFreeDelivery: (state) => {
    const { netTotal, balance } = calculateTotals(
      get().grossTotal,
      get().discount,
      get().paid,
    );

    set({
      freeDelivery: state,
      netTotal,
      balance,
    });
  },

  setTotalWeight: (weight) => {
    const deliveryCharges = calculateCourierPrice(
      Number(weight || 0),
      Number(get().courierFirstKg || 0),
      Number(get().courierExtraKg || 0),
    );

    set({
      totalWeight: Number(weight || 0),
      deliveryCharges,
    });
  },

  // PAID
  setPaid: (paid) => {
    const { netTotal, balance } = calculateTotals(
      get().grossTotal,
      get().discount,
      paid,
    );

    set({
      paid,
      netTotal,
      balance,
    });
  },

  // RESET
  resetORDER: () => {
    set({
      // route handling
      section: `ITEMS`,

      // header
      ordId: ``,
      ordNo: ``,
      invNo: ``,
      // customerId we have that

      delivery: true,
      cod: false,
      courierId: "",
      courierFirstKg: 0,
      courierExtraKg: 0,
      totalWeight: 0,
      freeDelivery: false,
      trackingNo: ``,

      // amounts
      grossTotal: 0,
      paid: 0,
      deliveryCharges: 0,
      discount: 0,
      netTotal: 0,
      balance: 0,

      // Timeline
      deadline: ``,
      ordStart: ``,
      ordFinish: ``,

      paymentMethod: "CASH",
      downPayment: 0,

      // meta
      note: ``,
      // useId we have that
      createdAt: "",
      paymentState: PAYMENT_STATUS.UNPAID,
      state: 0,

      // items
      rows: [],
    });
  },

  // ADD ROW
  addRow: (item) => {
    const newRow = {
      tempId: crypto.randomUUID(),

      itemId: item.itemId,
      itemName: item.itemName,
      itemType: item.itemType,
      itemWeight: item.itemWeight || 0,

      cost: item.cost || 0,
      selling: item.selling || 0,

      warrantyId: item.warrantyId || null,
      warrantyName: item.warrantyName || null,
      warrantyEndDate: item.warrantyEndDate || null,

      quantity: item.quantity || 0,
      reserved: get().jobId ? item.quantity : 0,
      lineTotal: (item.selling || 0) * (item.quantity || 0),

      serial: item.serial || false,
      showSerials: false,
      serials: [],

      note: item.note,
    };

    const rows = [...get().rows, newRow];

    const grossTotal = calculateGrossTotal(rows);

    const totalWeight = calculateTotalWeight(rows);

    const { netTotal, balance } = calculateTotals(
      grossTotal,
      get().discount,
      get().paid,
    );

    set({
      rows,
      totalWeight,
      grossTotal,
      netTotal,
      balance,
    });
  },

  // UPDATE ROW
  updateRow: (tempId, field, value) => {
    const rows = get().rows.map((row) => {
      if (row.tempId !== tempId) {
        return row;
      }

      const updatedRow = {
        ...row,
        [field]: value,
      };

      // RECALCULATE LINE TOTAL
      updatedRow.lineTotal =
        (updatedRow.selling || 0) * (updatedRow.quantity || 0);

      // HANDLE SERIAL QTY
      if (field === "quantity" && updatedRow.serial) {
        const qty = Number(updatedRow.quantity);

        // grow serial array
        if (qty > updatedRow.serials.length) {
          updatedRow.serials = [
            ...updatedRow.serials,
            ...Array(qty - updatedRow.serials.length).fill(""),
          ];
        }

        // shrink serial array
        else if (qty < updatedRow.serials.length) {
          updatedRow.serials = updatedRow.serials.slice(0, qty);
        }
      }

      return updatedRow;
    });

    const grossTotal = calculateGrossTotal(rows);

    const totalWeight = calculateTotalWeight(rows);

    const { netTotal, balance } = calculateTotals(
      grossTotal,
      get().discount,
      get().paid,
    );

    set({
      rows,
      totalWeight,
      grossTotal,
      netTotal,
      balance,
    });
  },

  // UPDATE SERIAL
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

  // REMOVE ROW
  removeRow: (tempId) => {
    const rows = get().rows.filter((row) => row.tempId !== tempId);

    const grossTotal = calculateGrossTotal(rows);

    const totalWeight = calculateTotalWeight(rows);

    const { netTotal, balance } = calculateTotals(
      grossTotal,
      get().discount,
      get().paid,
    );

    set({
      rows,
      totalWeight,
      grossTotal,
      netTotal,
      balance,
    });
  },

  // SET ROWS
  setRows: (rowsData) => {
    // console.log(`Rows :`, rowsData);

    const rows = rowsData.map((row) => ({
      tempId: crypto.randomUUID(),

      itemId: row.item_id,
      itemName: row.item_name,
      itemType: row.item_type,
      itemWeight: Number(row.unit_weight || 0),

      warrantyId: row.warranty_id,
      warrantyName: row.warranty_name || null,
      warrantyEndDate: row.warranty_id
        ? calculateWarrantyEndDate(row.warranty_duration)
        : null,

      cost: Number(row.unit_cost || 0),
      selling: Number(row.unit_selling),
      quantity: Number(row.quantity),
      reserved: get().ordId ? Number(row.quantity) : 0,
      lineTotal: Number(row.line_total),

      serial: row.serial == 1 ? true : false,
      serials: row.serials || [],
      showSerials: false,

      note: row.note || ``,
      // defaults
    }));

    const grossTotal = calculateGrossTotal(rows);

    const totalWeight = calculateTotalWeight(rows);

    const { netTotal, balance } = calculateTotals(
      grossTotal,
      get().discount,
      get().paid,
    );

    set({
      rows,
      totalWeight,
      grossTotal,
      netTotal,
      balance,
    });
  },

  // TOGGLE SERIALS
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

  // REMOVE SERIAL
  removeSerial: (tempId, serialNo) => {
    const rows = get().rows.map((row) => {
      if (row.tempId !== tempId) {
        return row;
      }

      return {
        ...row,
        serials: row.serials.filter((s) => s !== serialNo),
      };
    });

    set({ rows });
  },
}));
