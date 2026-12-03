import FlexTable from "@/components/table/FlexTable";
import { load_rpt_stock } from "@/data/common/reports";

const InventoryStock = async () => {
  const colunms = [
    {
      header: "Id",
      data_name: "id",
      className: "xl:table-cell hidden",
      data_className: "",
    },
    {
      header: "Item Id",
      data_name: "item_id",
      className: "2xl:table-cell hidden",
      data_className: "",
    },
    {
      header: "Item Name",
      data_name: "name",
      className: "",
      data_className: "",
    },
    {
      header: "Unit Cost",
      data_name: "cost",
      className: "lg:table-cell hidden",
      data_className: "",
      type: `money`,
    },
    {
      header: "Unit Selling",
      data_name: "selling",
      className: "lg:table-cell hidden",
      data_className: "",
      type: `money`,
    },
    {
      header: "Reorder Level",
      data_name: "reorder_level",
      className: "xl:table-cell hidden",
      data_className: "",
    },
    {
      header: "Stock",
      data_name: "quantity",
      className: "",
      data_className: "text-blue-400 font-medium",
    },
    {
      header: "Stock Level",
      data_name: "stock_level",
      className: "",
      data_className: "",
    },
    {
      header: "Stock Valuation",
      data_name: "stock_average_worth",
      className: "md:table-cell hidden",
      data_className: "text-blue-400 font-medium",
      type: `money`,
    },
    {
      header: "Stock Retail Value",
      data_name: "stock_retail_value",
      className: "md:table-cell hidden",
      data_className: "text-blue-400 font-medium",
      type: `money`,
    },
    {
      header: "Potential Gross Profit",
      data_name: "stock_average_profit",
      className: "lg:table-cell hidden",
      data_className: "",
      type: `money`,
    },
  ];
  const data = await load_rpt_stock();

  const statusBatch = {
    OUT: `bg-red-200 border-red-300`,
    LOW: `bg-amber-200 border-amber-300`,
    NORMAL: `bg-green-200 border-green-300`,
  };

  const cells = Object.fromEntries(
    data.map((stock) => [
      stock.id,
      {
        stock_level: (
          <div className="">
            <span
              className={`rounded-xl py-1 px-3 border capitalize ${statusBatch[stock.stock_level]}`}
            >
              {stock.stock_level.toLowerCase()}
            </span>
          </div>
        ),
      },
    ]),
  );

  return (
    <div>
      <FlexTable
        cells={cells}
        colunms={colunms}
        rows={data}
        searchkeys={["name", "item_id", "quantity", "stock_level"]}
        tablename={`Stock View`}
        report={true}
        sum={[
          {
            column: "stock_average_worth",
            className: "bg-amber-400 text-white",
          },
          {
            column: "stock_retail_value",
            className: "bg-blue-400 text-white",
          },
          {
            column: "stock_average_profit",
            className: "bg-green-400 text-white",
          },
        ]}
      />
    </div>
  );
};

export default InventoryStock;
