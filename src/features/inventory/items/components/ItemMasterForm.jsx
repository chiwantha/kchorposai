"use client";

import NextInput from "@/components/form/nextinput/NextInput";
import NextImageInput from "@/components/form/nextinput/NextImageInput";
import Button from "@/components/button/Button";
import { useEffect, useRef, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import NextDropdown from "@/components/form/nextinput/NextDropdown";
import Separator from "@/components/separator/Separator";
import FormHeader from "@/components/form/formheader/FormHeader";
import DeleteData from "@/components/form/deletedata/DeleteData";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import { validateFields } from "@/lib/validation";

const ItemMasterForm = ({ defaultData, form_props, close_drawer }) => {
  const { category_list, brand_list, warranty_list, itemList } =
    form_props || {};
  const [pending, setIsPending] = useState(false);
  const router = useRouter();
  const dialogRef = useRef(null);
  const nextRowKey = useRef(0);
  const [bomMaterials, setBomMaterials] = useState([]);
  const [draftMaterials, setDraftMaterials] = useState([]);
  const [bomOpen, setBomOpen] = useState(false);
  const [bomLoaded, setBomLoaded] = useState(true);
  const [bomLoading, setBomLoading] = useState(false);
  const [formData, setFormData] = useState({
    id: ``,
    code: ``,
    weight: ``,
    name: ``,
    brand_id: ``,
    category_id: ``,
    warranty_id: ``,
    description: ``,
    image: ``,
    cost: ``,
    selling: ``,
    is_selling_flex: ``,
    reorder: ``,
    serial: ``,
    online: ``,
    is_bom: 0,
  });

  useEffect(() => {
    const row = defaultData?.row;
    const listedItem = itemList?.find(
      (item) => String(item.id) === String(row?.id),
    );
    const isExistingBom = Number(row?.is_bom ?? listedItem?.is_bom ?? 0) === 1;
    const existing = Array.isArray(row?.bom_materials)
      ? row.bom_materials
      : listedItem?.bom_materials;
    const normalize = (rows) =>
      rows.map((material) => ({
        material_item_id: Number(material.material_item_id),
        quantity: String(material.quantity),
      }));
    const controller = new AbortController();
    const needsFetch =
      isExistingBom &&
      !Array.isArray(existing) &&
      defaultData?.type !== "delete";

    setBomLoaded(!isExistingBom || Array.isArray(existing));
    setBomLoading(needsFetch);
    setBomMaterials(Array.isArray(existing) ? normalize(existing) : []);

    // Fallback if the Table component strips BOM data from its edit row.
    if (needsFetch) {
      const loadBom = async () => {
        try {
          const res = await fetch(
            `/api/admin/master/items/?id=${encodeURIComponent(row.id)}`,
            { cache: "no-store", signal: controller.signal },
          );
          if (!res.ok) throw new Error("Unable to load BOM materials.");
          const item = await res.json();
          if (
            String(item.id) !== String(row.id) ||
            Number(item.is_bom) !== 1 ||
            !Array.isArray(item.bom_materials)
          ) {
            throw new Error("Invalid BOM edit data. Reload the item.");
          }
          if (controller.signal.aborted) return;
          setBomMaterials(normalize(item.bom_materials));
          setBomLoaded(true);
        } catch (err) {
          if (!controller.signal.aborted) {
            console.error("BOM load error:", err);
            setBomLoaded(false);
          }
        } finally {
          if (!controller.signal.aborted) setBomLoading(false);
        }
      };
      loadBom();
    }
    setDraftMaterials([]);
    setBomOpen(false);
    setIsPending(false);
    if (defaultData)
      setFormData({
        id: defaultData.row.id,
        code: defaultData.row.code,
        weight: defaultData.row.weight,
        name: defaultData.row.name,
        brand_id: defaultData.row.brand_id,
        category_id: defaultData.row.category_id,
        warranty_id: defaultData.row.warranty_id,
        description: defaultData.row.description,
        image: defaultData.row.image,
        cost: defaultData.row.cost,
        selling: defaultData.row.selling,
        is_selling_flex: defaultData.row.is_selling_flex,
        reorder: defaultData.row.reorder_level,
        serial: defaultData.row.is_serial,
        online: defaultData.row.online,
        is_bom: Number(defaultData.row.is_bom ?? listedItem?.is_bom ?? 0),
      });
    else
      setFormData({
        id: ``,
        code: ``,
        weight: ``,
        name: ``,
        brand_id: ``,
        category_id: ``,
        warranty_id: ``,
        description: ``,
        image: ``,
        cost: ``,
        selling: ``,
        is_selling_flex: ``,
        reorder: ``,
        serial: ``,
        online: ``,
        is_bom: 0,
      });
    return () => controller.abort();
  }, [defaultData, itemList]);

  const isBom = Number(formData.is_bom) === 1;
  const availableItems = (itemList || []).filter(
    (item) =>
      Number(item.state) === 1 &&
      Number(item.is_bom ?? 0) === 0 &&
      String(item.id) !== String(formData.id),
  );

  const getItem = (id) =>
    availableItems.find((item) => String(item.id) === String(id));
  const getTotal = (rows) =>
    rows.reduce((total, row) => {
      const item = getItem(row.material_item_id);
      const qty = Number(row.quantity);
      return (
        total +
        (item && Number.isFinite(qty) ? Number(item.cost || 0) * qty : 0)
      );
    }, 0);
  const hasUnavailableMaterials = bomMaterials.some((row) => {
    const item = getItem(row.material_item_id);
    return (
      !item ||
      item.cost == null ||
      !Number.isFinite(Number(item.cost)) ||
      Number(item.cost) < 0
    );
  });
  const bomCost = hasUnavailableMaterials
    ? ""
    : getTotal(bomMaterials).toFixed(4);
  const newRow = () => ({
    key: ++nextRowKey.current,
    material_item_id: "",
    quantity: "1",
  });

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (bomOpen && !dialog.open) dialog.showModal();
    if (!bomOpen && dialog.open) dialog.close();
  }, [bomOpen]);

  const openBom = () => {
    if (bomLoading) return;
    if (!bomLoaded) {
      toast.error(
        "Existing BOM materials were not loaded. Reload the item first.",
      );
      return;
    }
    setDraftMaterials(
      bomMaterials.length
        ? bomMaterials.map((row) => ({ ...row, key: ++nextRowKey.current }))
        : [newRow()],
    );
    setBomOpen(true);
  };

  const updateMaterial = (key, field, value) => {
    setDraftMaterials((prev) =>
      prev.map((row) => (row.key === key ? { ...row, [field]: value } : row)),
    );
  };

  const validateBom = (rows) => {
    if (!rows.length) return "Add at least one BOM material.";
    const ids = new Set();
    for (const row of rows) {
      const id = String(row.material_item_id);
      const item = getItem(id);
      if (
        !item ||
        item.cost == null ||
        !Number.isFinite(Number(item.cost)) ||
        Number(item.cost) < 0
      )
        return "Select a valid active non-BOM material with a valid cost.";
      const qty = String(row.quantity).trim();
      if (!/^\d{1,8}(?:\.\d{1,4})?$/.test(qty) || Number(qty) <= 0) {
        return "Enter a positive quantity (up to 4 decimal places).";
      }
      if (ids.has(id)) return "A material cannot be added twice.";
      ids.add(id);
    }
    return null;
  };

  const applyBom = () => {
    const error = validateBom(draftMaterials);
    if (error) return toast.error(error);
    setBomMaterials(
      draftMaterials.map(({ material_item_id, quantity }) => ({
        material_item_id: Number(material_item_id),
        quantity: String(quantity),
      })),
    );
    setBomOpen(false);
  };

  const handleCrud = async () => {
    if (pending) return;
    setIsPending(true);

    try {
      const isEdit = defaultData?.type === "edit";
      const isDelete = defaultData?.type === "delete";

      const method = isDelete ? "DELETE" : isEdit ? "PUT" : "POST";

      let validation;

      if (method === "POST") {
        validation = validateFields(formData, [
          "name",
          "brand_id",
          "category_id",
          ...(!isBom ? ["cost"] : []),
          "selling",
          "is_selling_flex",
          "reorder",
          "serial",
          "online",
        ]);
      } else if (method === "PUT") {
        validation = validateFields(formData, [
          "id",
          "name",
          "brand_id",
          "category_id",
          ...(!isBom ? ["cost"] : []),
          "selling",
          "is_selling_flex",
          "reorder",
          "serial",
          "online",
        ]);
      } else {
        // delete → only id
        validation = validateFields(formData, ["id"]);
      }

      if (!validation.isValid) {
        toast.error(`Missing: ${validation.emptyFields.join(", ")}`);
        return;
      }

      if (!isDelete && (bomLoading || !bomLoaded)) {
        return toast.error(
          "Existing BOM materials were not loaded. Reload the item first.",
        );
      }

      if (!isDelete && isBom) {
        const error = validateBom(bomMaterials);
        if (error) return toast.error(error);
      }

      const data = new FormData();
      data.append("id", formData.id);
      data.append("code", formData.code);
      data.append("weight", formData.weight);
      data.append("name", formData.name);
      data.append("brand", formData.brand_id);
      data.append("category", formData.category_id);
      data.append("warranty", formData.warranty_id);
      data.append("description", formData.description);
      data.append("image", formData.image);
      data.append("cost", isBom ? bomCost : formData.cost);
      data.append("is_bom", isBom ? "1" : "0");
      data.append("bom_materials", JSON.stringify(isBom ? bomMaterials : []));
      data.append("selling", formData.selling);
      data.append("is_selling_flex", formData.is_selling_flex);
      data.append("reorder", formData.reorder);
      data.append("serial", formData.serial);
      data.append("type", `P`);
      data.append("online", formData.online);

      const res = await fetch(`/api/admin/master/items/`, {
        method,
        body: data,
      });

      if (!res.ok) {
        const result = await res.json().catch(() => ({}));

        toast.error(
          result.error ||
            `${isDelete ? "Delete" : isEdit ? "Update" : "Create"} failed !`,
        );

        return;
      }

      toast.success(
        `Item ${
          isDelete ? "Deleted" : isEdit ? "Updated" : "Created"
        } successfully !`,
      );

      setFormData({
        id: ``,
        code: ``,
        weight: ``,
        name: ``,
        brand_id: ``,
        category_id: ``,
        warranty_id: ``,
        description: ``,
        image: ``,
        cost: ``,
        selling: ``,
        is_selling_flex: ``,
        reorder: ``,
        serial: ``,
        online: ``,
        is_bom: 0,
      });
      setBomMaterials([]);
      close_drawer(true);
      router.refresh();
    } catch (err) {
      console.log("Operation Failed:", err);
      toast.error("Something went wrong !");
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* header form */}
      <FormHeader defaultData={defaultData} title={`Master Item`} />
      <Separator />
      {!defaultData || defaultData?.type !== `delete` ? (
        //form
        <div className="grid sm:grid-cols-2 grid-cols-1 gap-4">
          {defaultData && (
            <div className="col-span-full">
              <NextInput
                label={`Item Id`}
                id={`item_id`}
                name={`item_id`}
                placeholder={`ITM-001`}
                onChange={() => {}}
                value={formData.id}
              />
            </div>
          )}
          <NextInput
            label={`Item Code`}
            id={`item_code`}
            max={10}
            name={`item_code`}
            placeholder={`LAP1504VA`}
            onChange={(e) => setFormData({ ...formData, code: e.target.value })}
            value={formData.code}
          />
          <NextInput
            label={`Item Weight`}
            id={`item_weight`}
            max={10}
            name={`item_weight`}
            placeholder={`0.5`}
            onChange={(e) =>
              setFormData({ ...formData, weight: e.target.value })
            }
            value={formData.weight}
          />
          <NextInput
            label={`Item Name`}
            id={`item_name`}
            name={`item_name`}
            max={150}
            required={true}
            placeholder={`Asus Vivobook X1504VA`}
            className={`sm:col-span-2`}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            value={formData.name}
          />

          <NextDropdown
            label={`Brand`}
            id={`item_brand`}
            placeholder={`Asus`}
            required={true}
            items={brand_list}
            defaultValue={formData.brand_id}
            onChange={(value) => setFormData({ ...formData, brand_id: value })}
          />
          <NextDropdown
            label={`Category`}
            id={`item_category`}
            placeholder={`Laptop`}
            required={true}
            items={category_list}
            defaultValue={formData.category_id}
            onChange={(value) =>
              setFormData({ ...formData, category_id: value })
            }
          />
          <NextInput
            label={`Description`}
            id={`item_description`}
            textarea={true}
            textareaRows={3}
            placeholder={`Asus Vivobook 15 X1504VA i5 13th Gen 8-Gb Ram ...`}
            className={`sm:col-span-2`}
            onChange={(e) =>
              setFormData({ ...formData, description: e.target.value })
            }
            value={formData.description || ``}
          />
          <NextImageInput
            label={`Image`}
            onChange={(img) => setFormData({ ...formData, image: img })}
            folder={`/master/items`}
            value={formData.image}
          />
          <Separator />
          <div className="col-span-full grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="col-span-full">
              <NextDropdown
                label={`Warranty`}
                id={`item_warranty`}
                placeholder={`Blank for No Warranty`}
                items={warranty_list}
                defaultValue={formData.warranty_id}
                onChange={(value) =>
                  setFormData({ ...formData, warranty_id: value })
                }
              />
            </div>
            <div className="col-span-full grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
              <NextDropdown
                label="BOM"
                id="item_bom"
                placeholder="Yes / No"
                required={true}
                items={[
                  { value: 1, label: "Yes" },
                  { value: 0, label: "No" },
                ]}
                defaultValue={formData.is_bom}
                onChange={(value) => {
                  if (bomLoading || !bomLoaded) return;
                  const enabled = Number(value) === 1;
                  setFormData((prev) => ({ ...prev, is_bom: enabled ? 1 : 0 }));
                  if (enabled) openBom();
                }}
              />
              {isBom && (
                <div className="sm:col-span-2">
                  <Button
                    name={
                      bomLoading
                        ? "Loading BOM..."
                        : `Manage BOM (${bomMaterials.length})`
                    }
                    click={openBom}
                    disabled={bomLoading || !bomLoaded}
                  />
                  {!bomLoaded && !bomLoading && (
                    <p className="text-sm text-red-500">
                      Unable to load saved BOM materials. Reload the page before
                      editing.
                    </p>
                  )}
                  {bomLoaded &&
                    defaultData?.type === "edit" &&
                    !bomMaterials.length && (
                      <p className="text-sm text-amber-600">
                        No materials are saved for this BOM. Add materials
                        before updating.
                      </p>
                    )}
                </div>
              )}
            </div>
            <fieldset disabled={isBom} className="min-w-0 disabled:opacity-60">
              <NextInput
                label={isBom ? "Calculated Cost" : "Cost"}
                id="item_cost"
                name="item_cost"
                placeholder="189000"
                onChange={(e) => {
                  if (!isBom)
                    setFormData((prev) => ({ ...prev, cost: e.target.value }));
                }}
                value={isBom ? (bomLoaded ? bomCost : "") : formData.cost}
              />
            </fieldset>
            <NextInput
              label={`Selling`}
              id={`item_selling`}
              required={true}
              name={`item_selling`}
              placeholder={`201000`}
              onChange={(e) =>
                setFormData({ ...formData, selling: e.target.value })
              }
              value={formData.selling}
            />
            <NextInput
              label={`ReOrder`}
              id={`stock_reorder`}
              required={true}
              name={`stock_reorder`}
              placeholder={`5`}
              onChange={(e) =>
                setFormData({ ...formData, reorder: e.target.value })
              }
              value={formData.reorder}
            />
            <NextDropdown
              placeholder={`Yes / No`}
              label={`Serial`}
              id={`item_serial`}
              required={true}
              items={[
                { value: 1, label: `Yes` },
                { value: 0, label: `No` },
              ]}
              defaultValue={formData.serial}
              onChange={(value) => setFormData({ ...formData, serial: value })}
            />

            <NextDropdown
              placeholder={`Yes / No`}
              label={`Selling Flex`}
              id={`flex_selling`}
              required={true}
              items={[
                { value: 1, label: `Yes` },
                { value: 0, label: `No` },
              ]}
              defaultValue={formData.is_selling_flex}
              onChange={(value) =>
                setFormData({ ...formData, is_selling_flex: value })
              }
            />
            <NextDropdown
              placeholder={`Yes / No`}
              label={`Online`}
              id={`online`}
              required={true}
              items={[
                { value: 1, label: `Yes` },
                { value: 0, label: `No` },
              ]}
              defaultValue={formData.online}
              onChange={(value) => setFormData({ ...formData, online: value })}
            />
          </div>
          <Separator />
          <Button
            name={
              pending
                ? `Processing !`
                : `${defaultData ? `Update` : `Save`} Item`
            }
            bg={`bg-green-400 hover:bg-green-500 text-white`}
            click={() => {
              handleCrud();
            }}
            disabled={pending || bomLoading || !bomLoaded}
          />
        </div>
      ) : (
        //delete
        <DeleteData
          defaultData={defaultData}
          table={`mst_items`}
          explicit={false}
          click={() => {
            handleCrud();
          }}
        />
      )}
      <dialog
        ref={dialogRef}
        onCancel={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setBomOpen(false);
        }}
        className="m-auto w-[95%] max-w-3xl max-h-[85vh] overflow-y-auto rounded-xl bg-white p-5 text-slate-900 shadow-xl backdrop:bg-black/50"
      >
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-semibold">Bill of Materials</h2>
            <button
              type="button"
              onClick={() => setBomOpen(false)}
              className="text-sm"
            >
              Close
            </button>
          </div>
          <Separator />
          {draftMaterials.map((row) => {
            const item = getItem(row.material_item_id);
            const options = availableItems.filter(
              (option) =>
                String(option.id) === String(row.material_item_id) ||
                !draftMaterials.some(
                  (other) =>
                    other.key !== row.key &&
                    String(other.material_item_id) === String(option.id),
                ),
            );
            return (
              <div
                key={row.key}
                className="grid grid-cols-1 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_auto] items-end gap-3 rounded-lg border p-3"
              >
                <NextDropdown
                  label="Material Item"
                  id={`bom_item_${row.key}`}
                  placeholder="Select Item"
                  items={options.map((i) => ({
                    value: i.id,
                    label: `${i.name} (${i.code || i.id})`,
                  }))}
                  defaultValue={row.material_item_id}
                  onChange={(value) =>
                    updateMaterial(row.key, "material_item_id", value)
                  }
                />
                <NextInput
                  label="Quantity"
                  id={`bom_qty_${row.key}`}
                  name={`bom_qty_${row.key}`}
                  placeholder="1"
                  value={row.quantity}
                  onChange={(e) =>
                    updateMaterial(row.key, "quantity", e.target.value)
                  }
                />
                <div className="text-sm">
                  <p className="text-slate-500">
                    Unit: {Number(item?.cost || 0).toFixed(4)}
                  </p>
                  <p className="font-medium">
                    Rs.{" "}
                    {(
                      Number(item?.cost || 0) * (Number(row.quantity) || 0)
                    ).toFixed(4)}
                  </p>
                </div>
                <button
                  type="button"
                  title="Remove material"
                  aria-label="Remove material"
                  className="rounded p-2 text-red-500"
                  onClick={() =>
                    setDraftMaterials((prev) =>
                      prev.filter((r) => r.key !== row.key),
                    )
                  }
                >
                  <Trash2 size={18} />
                </button>
              </div>
            );
          })}
          <button
            type="button"
            className="flex items-center gap-2 self-start rounded border px-3 py-2 text-sm"
            onClick={() => {
              const row = newRow();
              setDraftMaterials((prev) => [...prev, row]);
            }}
          >
            <Plus size={18} /> Add Material
          </button>
          <div className="flex justify-between border-t pt-3 font-semibold">
            <span>Total Cost</span>
            <span>Rs. {getTotal(draftMaterials).toFixed(4)}</span>
          </div>
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setBomOpen(false)}
              className="rounded border px-4 py-2"
            >
              Cancel
            </button>
            <Button
              name="Apply BOM"
              bg="bg-green-400 hover:bg-green-500 text-white"
              click={applyBom}
            />
          </div>
        </div>
      </dialog>
    </div>
  );
};

export default ItemMasterForm;
