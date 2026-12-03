import {
  PAYMENT_METHOD,
  SETTLEMENT_STATUS,
} from "@/features/payments/constant";
import { create } from "zustand";

const initialState = {
  settlement: SETTLEMENT_STATUS.FULL,
  paymentMethod: PAYMENT_METHOD.CASH,
  payments: [],
  creditAmount: 0,
  dueDate: "",
};

const createPayment = (method, amount = "") => ({
  id: crypto.randomUUID(),
  method,
  amount,

  // Cash
  cashReceived: "",
  changeDue: "",

  // Card
  cardType: "",
  cardDigits: "",

  // Bank
  receiptNo: "",
});

export const usePAYMENTStore = create((set, get) => ({
  ...initialState,

  // Update payment fields
  setPaymentField: (field, value) => set({ [field]: value }),

  // Change settlement
  setSettlement: (settlement) =>
    set({
      settlement,
      payments: [],
      creditAmount: 0,
      dueDate: "",
    }),

  // Select payment method
  setPaymentMethod: (method, payable = 0) => {
    const amount = get().settlement === SETTLEMENT_STATUS.FULL ? payable : "";

    set({
      paymentMethod: method,
      payments: [createPayment(method, amount)],
    });
  },

  // Update a payment
  updatePayment: (id, field, value) =>
    set((state) => ({
      payments: state.payments.map((payment) =>
        payment.id === id ? { ...payment, [field]: value } : payment,
      ),
    })),

  // Reset payment
  resetPAYMENT: () =>
    set({
      ...initialState,
      payments: [],
    }),
}));
