import { calculateCourierPrice } from "@/features/courier/utils";
import { create } from "zustand";

export const useDELIVERYStore = create((set, get) => ({
  // details
  id: ``,
  trackingNo: ``,
  date: ``,

  weight: 0,
  courierId: ``,
  firstKgCharge: ``,
  additionalKgCharge: ``,

  deliveryCharges: ``,
  cod: false,
  codAmount: 0,

  // header actions
  setDeliveryField: (field, value) => {
    set({
      [field]: value,
    });
  },

  setTotalWeight: (weight) => {
    const deliveryCharges = calculateCourierPrice(
      Number(weight || 0),
      Number(get().firstKgCharge || 0),
      Number(get().additionalKgCharge || 0),
    );

    set({
      weight: Number(weight || 0),
      deliveryCharges,
    });
  },

  resetDelivery: () => {
    set({
      // details
      id: ``,
      trackingNo: ``,
      date: ``,

      courierId: ``,
      firstKgCharge: ``,
      additionalKgCharge: ``,

      deliveryCharges: ``,
      cod: false,
      codAmount: 0,
    });
  },
}));
