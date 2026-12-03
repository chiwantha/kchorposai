"use client";

import FlexTable from "@/components/table/FlexTable";
import { Trash, Eye } from "lucide-react";
import { useState } from "react";
import ExpenseForm from "./ExpenseForm";
import TableActionBtn from "@/components/button/TableActionBtn";
import Modal from "@/components/modal/Modal";
import ExpenseVoidForm from "./ExpenseVoidForm";
import { useSession } from "next-auth/react";
import ExpenseView from "./ExpenseView";

const ExpensesCC = ({ expensesList, admin = false }) => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTitle, setDrawerTitle] = useState("");
  const [drawerForm, setDrawerForm] = useState(null);
  const { data: userData } = useSession();

  const stateColors = {
    ACTIVE: `border-green-300 bg-green-200 text-green-600`,
    VOID: `border-red-300 bg-red-200 text-red-600`,
  };

  const colunmsList = [
    {
      header: "Expense No.",
      data_name: "id",
      data_className: "font-medium ",
      className: "md:table-cell hidden",
    },
    {
      header: "Date",
      data_name: "date",
      className: "md:table-cell hidden",
    },
    {
      header: "Category",
      data_name: "category",
      className: "",
    },
    {
      header: "Paid To",
      data_name: "payee",
    },
    {
      header: "Description",
      data_name: "description",
      className: "xl:table-cell hidden",
    },
    {
      header: "Amount",
      data_name: "active_amount",
      data_className: "text-red-500 font-semibold",
      type: "money",
    },
    {
      header: "Void",
      data_name: "void_amount",
      data_className: "text-blue-500 font-semibold",
      type: "money",
    },
    {
      header: "Payment",
      data_name: "payment_method",
      className: "lg:table-cell hidden",
    },
    {
      header: "State",
      data_name: "state",
      className: "md:table-cell hidden",
    },
    {
      header: "Action",
      data_name: "action",
    },
  ];

  const cellsList = Object.fromEntries(
    expensesList.map((row) => [
      row.id,
      {
        action: (
          <div className="flex gap-2 items-center">
            <TableActionBtn
              icon={<Eye />}
              bg="bg-blue-500 text-white hover:bg-blue-600"
              click={() =>
                handleAction({
                  method: "VIEW",
                  id: row.id,
                })
              }
            />

            {admin && (
              <TableActionBtn
                icon={<Trash />}
                bg="bg-red-400 text-white hover:bg-red-500"
                disabled={row.state === "VOID"}
                click={() =>
                  handleAction({
                    method: "DELETE",
                    id: row.id,
                  })
                }
              />
            )}
          </div>
        ),
        payment_method: (
          <div className="">
            <span className="py-2 px-4 text-xs font-bold w-fit text-center rounded-xl border border-gray-300 bg-gray-200 text-gray-600">
              {row.payment_method}
            </span>
          </div>
        ),
        state: (
          <div className="">
            <span
              className={`py-2 px-4 text-xs font-bold w-fit text-center rounded-xl border ${stateColors[row.state]} `}
            >
              {row.state}
            </span>
          </div>
        ),
      },
    ]),
  );

  const handleAction = ({ method, id }) => {
    if (method === "NEW") {
      setDrawerTitle("New Expense");

      setDrawerForm(<ExpenseForm onCancel={() => setDrawerOpen(false)} />);
    } else if (method === "VIEW") {
      const expense = expensesList.find((row) => row.id === id);

      if (!expense) return;

      setDrawerTitle(`Expense Details - ${id}`);

      setDrawerForm(
        <ExpenseView data={expense} onCancel={() => setDrawerOpen(false)} />,
      );
    } else if (method === "DELETE") {
      const expense = expensesList.find((row) => row.id === id);

      if (!expense) return;

      setDrawerTitle(`Cancel Expense ${id}`);

      setDrawerForm(
        <ExpenseVoidForm
          data={expense}
          onCancel={() => setDrawerOpen(false)}
        />,
      );
    } else if (method === "PRINT") {
      alert("Upcoming Option !");
      return;
    } else {
      return;
    }

    setDrawerOpen(true);
  };

  return (
    <div className="flex flex-col">
      <Modal
        trigger={false}
        open={drawerOpen}
        setOpen={setDrawerOpen}
        title={drawerTitle}
        form={drawerForm}
        size="xl"
      />

      <FlexTable
        newButtonClick={{
          name: "New",
          click: () => handleAction({ method: "NEW" }),
        }}
        colunms={colunmsList}
        cells={cellsList}
        rows={expensesList}
        searchkeys={["payee", "date", "category", "description"]}
        tablename="Expenses List"
        report={true}
        sum={[
          {
            column: "active_amount",
            className: "bg-red-400 text-white",
          },
          {
            column: "void_amount",
            className: "bg-red-400 text-white",
          },
        ]}
      />
    </div>
  );
};

export default ExpensesCC;
