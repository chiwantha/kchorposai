"use client";

import Button from "@/components/button/Button";
import NextInput from "@/components/form/nextinput/NextInput";
import { cn } from "@/lib/utils";
import { X } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";

const DateRangeFilter = ({
  wFull = true,
  className,
  defaultFrom = "",
  defaultTo = "",
}) => {
  const path = usePathname();
  const router = useRouter();

  const [range, setRange] = useState({
    from: defaultFrom || "",
    to: defaultTo || "",
  });

  useEffect(() => {
    if (defaultFrom && defaultTo && defaultFrom <= defaultTo) {
      router.replace(`${path}?fromDate=${defaultFrom}&toDate=${defaultTo}`);
    }
  }, [defaultFrom, defaultTo, path, router]);

  const handlePush = () => {
    const { from, to } = range;

    if (!from || !to) {
      toast.warning("Please Select Date Range !");
      return;
    }

    if (from > to) {
      toast.warning("Invalid Date Range !");
      return;
    }

    router.push(path + `?fromDate=${from}&toDate=${to}`);
  };

  const handleClear = () => {
    setRange({
      from: "",
      to: "",
    });

    router.push(path);
  };

  return (
    <div
      className={cn(
        `bg-white rounded-xl p-3 sm:p-4 shadow-md
         grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5
         gap-3 sm:gap-4 items-end
         ${wFull ? "w-full" : "w-full lg:w-fit"}`,
        className,
      )}
    >
      <NextInput
        label="From Date"
        name="fromDate"
        type="date"
        className="w-full min-w-0 lg:col-span-2 rounded-lg"
        value={range.from}
        onChange={(e) => {
          setRange((prev) => ({
            ...prev,
            from: e.target.value,
          }));
        }}
      />

      <NextInput
        label="To Date"
        name="toDate"
        type="date"
        className="w-full min-w-0 lg:col-span-2 rounded-lg"
        value={range.to}
        onChange={(e) => {
          setRange((prev) => ({
            ...prev,
            to: e.target.value,
          }));
        }}
      />

      <div className="flex items-end gap-2 sm:col-span-2 lg:col-span-1">
        <div className="flex-1 min-w-0">
          <Button
            name="Search"
            wfull={true}
            rounded="rounded-lg h-10"
            bg="bg-green-400 text-white hover:bg-green-500"
            click={handlePush}
          />
        </div>

        <div className="shrink-0">
          <Button
            name={<X size={25} />}
            pd="p-2"
            rounded="rounded-lg h-10 aspect-square flex items-center justify-center"
            bg="bg-red-400 text-white hover:bg-red-500"
            click={handleClear}
          />
        </div>
      </div>
    </div>
  );
};

export default DateRangeFilter;
