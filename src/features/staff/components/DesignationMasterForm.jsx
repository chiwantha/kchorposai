"use client";

import Button from "@/components/button/Button";
import DeleteData from "@/components/form/deletedata/DeleteData";
import FormHeader from "@/components/form/formheader/FormHeader";
import NextInput from "@/components/form/nextinput/NextInput";
import Separator from "@/components/separator/Separator";
import { validateFields } from "@/lib/validation";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";

const DesignationMasterForm = ({ defaultData, form_props, close_drawer }) => {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [formData, setformdata] = useState({
    id: ``,
    designation: ``,
  });

  useEffect(() => {
    setPending(false);
    if (defaultData) {
      setformdata({
        id: defaultData?.row?.id,
        designation: defaultData?.row?.designation,
      });
    } else {
      setformdata({
        id: ``,
        designation: ``,
      });
    }
  }, [defaultData]);

  const handleCrud = async () => {
    setPending(true);

    try {
      const isEdit = defaultData?.type === "edit";
      const isDelete = defaultData?.type === "delete";

      const method = isDelete ? "DELETE" : isEdit ? "PUT" : "POST";

      let validation;

      if (method === "POST") {
        validation = validateFields(formData, ["designation"]);
      } else if (method === "PUT") {
        validation = validateFields(formData, ["id", "designation"]);
      } else {
        validation = validateFields(formData, ["id"]);
      }

      if (!validation.isValid) {
        toast.error(`Missing: ${validation.emptyFields.join(", ")}`);
        return;
      }

      const res = await fetch(`/api/admin/staff/designation`, {
        method,
        body: JSON.stringify({
          id: formData.id,
          designation: formData.designation,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        toast.error(
          `${isDelete ? "Delete" : isEdit ? "Update" : "Create"} failed !`,
        );

        if (data.error) {
          toast.warning(data.error);
        }
        return;
      }

      toast.success(
        `${
          isDelete ? "Deleted" : isEdit ? "Updated" : "Created"
        } successfully !`,
      );

      router.refresh();
      close_drawer(true);
    } catch (err) {
      console.log("Operation Failed:", err);

      toast.error("Something went wrong !");
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <FormHeader defaultData={defaultData} title={`Designation`} />
      {!defaultData || defaultData?.type !== `delete` ? (
        <div className="grid sm:grid-cols-2 grid-cols-1 gap-4">
          {defaultData && (
            <NextInput
              label={`Id`}
              placeholder={`DES001`}
              name={`id`}
              value={formData.id}
              onChange={(e) => setformdata({ ...formData, id: e.target.value })}
            />
          )}
          <NextInput
            label={`Designation`}
            placeholder={`Admin`}
            name={`designation`}
            max={100}
            value={formData.designation}
            onChange={(e) =>
              setformdata({ ...formData, designation: e.target.value })
            }
            required={true}
          />
          <Separator />
          <Button
            name={
              pending
                ? `Processing !`
                : `${defaultData ? `Update` : `Save`} Designation`
            }
            bg={`bg-green-400 hover:bg-green-500 text-white col-span-full`}
            click={() => {
              handleCrud();
            }}
            disabled={pending}
          />
        </div>
      ) : (
        <DeleteData
          defaultData={defaultData}
          click={() => handleCrud()}
          text={formData.designation}
        />
      )}
    </div>
  );
};

export default DesignationMasterForm;
