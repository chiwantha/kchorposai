"use client";
import Button from "@/components/button/Button";
import NextInput from "@/components/form/nextinput/NextInput";
import Separator from "@/components/separator/Separator";
import ComboboxAdapter from "@/components/ui/combobox-adapter";
import { validateFields } from "@/lib/validation";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import React, { useState } from "react";
import { toast } from "react-toastify";

const EmployeeForm = ({ designationList = [] }) => {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const { data: userData } = useSession();
  const [employeeData, setEmployeeData] = useState({
    firstName: ``,
    lastName: ``,
    designationId: ``,
    phone: ``,
    phoneAlt: ``,
    email: ``,
    address: ``,
    joinedDate: ``,
  });

  const handleCrud = async () => {
    setPending(true);
    try {
      const user = userData?.user?.id;
      let valdiation;
      valdiation = validateFields(employeeData, [
        "firstName",
        "lastName",
        "designationId",
        "phone",
        "joinedDate",
      ]);

      if (!valdiation.isValid) {
        toast.warning("Missing " + valdiation.emptyFields.join(", "));
        return;
      }

      const res = await fetch("/api/admin/staff/employees", {
        method: "POST",
        body: JSON.stringify({
          employeeData: {
            ...employeeData,
            createdBy: user,
          },
        }),
      });

      if (!res.ok) {
        const data = await res.json();

        toast.error("Employee Creation failed!");

        if (data.error) {
          toast.warning(data.error);
        }

        return;
      }

      const response = await res.json();
      toast.success(`Saved !`);
      router.push(`/admin/staff/employees/${response?.employeeId}`);
    } catch (err) {
      console.log("Operation Failed:", err);
      toast.error("Something went wrong !");
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-xl shadow-md bg-white p-4 grid gap-4 lg:grid-cols-2  grid-cols-1">
        <NextInput
          name={"firstName"}
          label={"First Name"}
          placeholder={"Kasun"}
          required={true}
          value={employeeData.firstName}
          onChange={(e) => {
            setEmployeeData((prev) => ({ ...prev, firstName: e.target.value }));
          }}
        />
        <NextInput
          name={"lastName"}
          label={"Last Name"}
          placeholder={"Chiwantha"}
          required={true}
          value={employeeData.lastName}
          onChange={(e) => {
            setEmployeeData((prev) => ({ ...prev, lastName: e.target.value }));
          }}
        />
        <NextInput
          name={"phone"}
          label={"Phone"}
          placeholder={"0788806670"}
          required={true}
          value={employeeData.phone}
          onChange={(e) => {
            setEmployeeData((prev) => ({ ...prev, phone: e.target.value }));
          }}
        />
        <NextInput
          name={"phoneAlt"}
          label={"Phone Alt"}
          placeholder={"0761294262"}
          value={employeeData.phoneAlt}
          onChange={(e) => {
            setEmployeeData((prev) => ({ ...prev, phoneAlt: e.target.value }));
          }}
        />
        <NextInput
          name={"email"}
          label={"Email"}
          placeholder={"kasunchiwantha789@gmail.com"}
          value={employeeData.email}
          onChange={(e) => {
            setEmployeeData((prev) => ({ ...prev, email: e.target.value }));
          }}
        />
        <NextInput
          name={"address"}
          label={"Address"}
          placeholder={"361/23 Parangoda, Dekatana"}
          value={employeeData.address}
          onChange={(e) => {
            setEmployeeData((prev) => ({ ...prev, address: e.target.value }));
          }}
        />

        <div className="col-span-full">
          <Separator title={"Formal Information"} />
        </div>

        <ComboboxAdapter
          name={"designation"}
          label={"Designation"}
          placeholder={"Admin"}
          items={designationList}
          required={true}
          defaultValue={employeeData.designationId}
          onChange={(val) => {
            setEmployeeData((prev) => ({ ...prev, designationId: val }));
          }}
        />

        <NextInput
          name={"joinedDate"}
          label={"Joined Date"}
          type="date"
          placeholder={"Joined Date"}
          required={true}
          value={employeeData.joinedDate}
          onChange={(e) => {
            setEmployeeData((prev) => ({
              ...prev,
              joinedDate: e.target.value,
            }));
          }}
        />
      </div>
      <Button
        name={pending ? `Processing !` : `Save Employee`}
        bg={`bg-green-400 hover:bg-green-500 text-white`}
        disabled={pending}
        click={handleCrud}
      />
    </div>
  );
};

export default EmployeeForm;
