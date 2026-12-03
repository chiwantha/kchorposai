import StockAdjustmentForm from "@/features/inventory/adjustment/components/StockAdjustmentForm";
import { get_items } from "@/lib/data";
import React from "react";

// Authenticated database pages must render per request, not at build time.
export const dynamic = "force-dynamic";

const NewAdjustmentPage = async () => {
  const items = (await get_items()).filter(item => item.type === "P" && !Number(item.is_bom));
  return (
    <div className="flex flex-col space-y-4">
      {/* <BreadCrumb /> */}
      <div className="bg-white p-4 rounded-xl shadow-lg">
        <StockAdjustmentForm form_props={{ items }} />
      </div>
    </div>
  );
};

export default NewAdjustmentPage;
