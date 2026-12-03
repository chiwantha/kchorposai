"use client";

import { useMemo, useState } from "react";
import Button from "../button/Button";
import Drawer from "../drawer/Drawer";
import { RiFileExcel2Fill } from "react-icons/ri";
import { MdPictureAsPdf } from "react-icons/md";
import { cn } from "@/lib/utils";
import { toast } from "react-toastify";
import ConfirmModal from "../form/confirmmodal/ConfirmModal";
import { useRouter } from "next/navigation";
import FlexActionColumn from "../actioncolumn/FlexActionColumn";

const EMPTY = [];
const money = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 4,
});

function textValue(value) {
  if (value == null) return "";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  return String(value);
}

function formatValue(value, type) {
  if (value == null || value === "") return "—";
  if (type === "money") {
    const number = Number(value);
    return Number.isFinite(number) ? money.format(number) : "—";
  }
  if (type === "date") {
    // Fixed timezone and locale keep server/client output consistent.
    const date = new Date(value);
    return Number.isNaN(date.getTime())
      ? "—"
      : new Intl.DateTimeFormat("en-GB", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
          timeZone: "UTC",
        }).format(date);
  }
  return textValue(value);
}

// Sum raw values, including numeric strings returned by SQL DECIMAL columns.
function sumColumn(rows, column) {
  let total = 0;
  for (const row of rows) {
    const value = row[column];
    // Null and blank fields contribute zero; missing/unsupported fields are NaN.
    if (value === null || (typeof value === "string" && value.trim() === ""))
      continue;
    if (typeof value !== "number" && typeof value !== "string") return NaN;
    const number = Number(value);
    if (!Number.isFinite(number)) return NaN;
    total += number;
    if (!Number.isFinite(total)) return NaN;
  }
  return total;
}

export default function FlexTable({
  colunms, // Original spelling retained so existing column definitions work.
  rows = EMPTY,
  cells = {},
  rowKey = "id",
  searchkeys = EMPTY,
  tablename = "Items",
  rowsPerPage = 15,
  sum = EMPTY,
  report = false,
  newButtonLink,
  newButtonClick,
  toolbar,
  emptyMessage = "No data found",
  action = false,
  push_link,
  form: FormComponent,
  form_props,
  deleteUrl,
  deleteTitle,
  deleteMessage,
}) {
  const [open, setOpen] = useState(false);
  const [deletePending, setDeletePending] = useState(false);
  const { confirm, modal } = ConfirmModal();
  const router = useRouter();

  const [changeData, setChangeData] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [sort, setSort] = useState({ key: null, type: null, direction: "asc" });
  const [page, setPage] = useState(1);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState("");
  const pageSize = Math.max(1, Math.floor(Number(rowsPerPage)) || 15);

  const sortedRows = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    const filtered = query
      ? rows.filter((row) =>
          searchkeys.some((key) =>
            textValue(row[key]).toLowerCase().includes(query),
          ),
        )
      : rows;
    if (!sort.key) return filtered;

    return [...filtered].sort((a, b) => {
      let left = a[sort.key];
      let right = b[sort.key];
      // Keep missing values last in either direction.
      if (left == null && right == null) return 0;
      if (left == null) return 1;
      if (right == null) return -1;
      if (sort.type === "number" || sort.type === "money") {
        left = Number(left);
        right = Number(right);
      } else if (sort.type === "date") {
        left = new Date(left).getTime();
        right = new Date(right).getTime();
      }
      const comparison =
        typeof left === "number" && typeof right === "number"
          ? Number.isFinite(left) && Number.isFinite(right)
            ? left - right
            : 0
          : textValue(left).localeCompare(textValue(right), "en", {
              numeric: true,
              sensitivity: "base",
            });
      return sort.direction === "asc" ? comparison : -comparison;
    });
  }, [rows, searchkeys, searchTerm, sort]);

  const sumTotals = useMemo(
    () =>
      sum.map((item) => ({
        ...item,
        total: sumColumn(sortedRows, item.column),
      })),
    [sortedRows, sum],
  );

  const totalPages = Math.max(1, Math.ceil(sortedRows.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const start = (currentPage - 1) * pageSize;
  const paginatedRows = sortedRows.slice(start, start + pageSize);

  function handleSort(column) {
    if (column.sortable === false) return;
    const key = column.sort_key ?? column.data_name;
    setSort((previous) => ({
      key,
      type: column.sort_type ?? column.type,
      direction:
        previous.key === key && previous.direction === "asc" ? "desc" : "asc",
    }));
    setPage(1);
  }

  // Exports deliberately use raw values, never try to stringify JSX.
  function getExportData() {
    const columns = colunms.filter((column) => column.export !== false);
    return {
      headers: columns.map((column) => column.export_header ?? column.header),
      body: sortedRows.map((row) =>
        columns.map((column) => {
          if (column.export_fields) {
            return column.export_fields
              .map((key) => textValue(row[key]))
              .join(" / ");
          }
          const value = row[column.export_key ?? column.data_name];
          return formatValue(value, column.type);
        }),
      ),
    };
  }

  function exportCSV() {
    const { headers, body } = getExportData();
    const escape = (value) => {
      let text = textValue(value);
      // Treat spreadsheet formula prefixes as text in CSV downloads.
      if (/^[\s]*[=+@\-]/.test(text)) text = "'" + text;
      return '"' + text.replaceAll('"', '""') + '"';
    };
    const csv = [headers, ...body]
      .map((row) => row.map(escape).join(","))
      .join("\r\n");
    const url = URL.createObjectURL(
      new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8;" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = `${tablename}-Report.csv`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function exportPDF() {
    setExporting(true);
    setExportError("");
    try {
      const [{ jsPDF }, { default: autoTable }] = await Promise.all([
        import("jspdf"),
        import("jspdf-autotable"),
      ]);
      const { headers, body } = getExportData();
      const doc = new jsPDF({
        orientation: headers.length >= 5 ? "landscape" : "portrait",
      });
      doc.setFontSize(16);
      doc.text(tablename, 10, 15);
      autoTable(doc, {
        head: [headers],
        body,
        startY: 23,
        styles: { fontSize: 9, cellPadding: 3 },
        headStyles: { fillColor: [37, 99, 235] },
      });
      doc.save(`${tablename}-Report.pdf`);
    } catch {
      setExportError(
        "PDF export failed. Check that jspdf and jspdf-autotable are installed.",
      );
    } finally {
      setExporting(false);
    }
  }

  const handleDelete = async (id) => {
    setDeletePending(true);

    try {
      if (!deleteUrl || !deleteMessage || !deleteTitle) {
        toast.error("Delete Details Missing !");
        return;
      }

      if (!id) {
        toast.error("Id Missing For Delete !");
        return;
      }

      const { confirmed } = await confirm({
        title: deleteTitle,
        description: deleteMessage || "This action cannot be undone !",
        confirmText: "Yes, Proceed !",
        confirmBg: "bg-red-500 text-white hover:bg-red-600",
        requireReason: false,
        reasonPlaceholder: "Enter Reason...",
      });

      if (!confirmed) {
        return;
      }
      const res = await fetch(deleteUrl, {
        method: "DELETE",
        body: JSON.stringify({
          id,
        }),
      });

      if (!res.ok) {
        const data = await res.json();

        toast.error(`Action Failed On Server !`);

        if (data.error) {
          toast.warning(data.error);
        }

        return;
      }

      router.refresh();
      toast.success(`Action Successfull !`);
    } catch (err) {
      console.log(err);
      toast.error(`Action Failed !`);
      return;
    } finally {
      setDeletePending(false);
    }
  };

  return (
    <div className="flex flex-col gap-2 bg-white p-2 rounded-xl shadow-lg">
      {modal}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 w-full">
        <h2 className="text-lg font-semibold text-gray-600 px-2 truncate min-w-0">
          {tablename || "Items"}
        </h2>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto lg:justify-end">
          {toolbar}

          {!newButtonLink && !newButtonClick && FormComponent && form_props && (
            <Drawer
              form={
                <FormComponent
                  defaultData={changeData}
                  form_props={form_props}
                  close_drawer={() => setOpen(false)}
                />
              }
              open={open}
              setOpen={setOpen}
              rounded="rounded-lg"
              callback={() => setChangeData(null)}
            />
          )}

          {newButtonLink && (
            <div className="flex-1 md:flex-none">
              <Button
                name={newButtonLink?.name || "New"}
                rounded="rounded-lg"
                pd="px-4 py-1.5"
                wfull={true}
                bg={
                  newButtonLink.bg ||
                  "bg-green-500 text-white hover:bg-green-600"
                }
                link={newButtonLink?.link || "#"}
              />
            </div>
          )}

          {newButtonClick && (
            <div className="flex-1 md:flex-none">
              <Button
                name={newButtonClick?.name || "New"}
                rounded="rounded-lg"
                pd="px-4 py-1.5"
                wfull={true}
                bg={
                  newButtonClick.bg ||
                  "bg-green-500 text-white hover:bg-green-600"
                }
                click={newButtonClick?.click || (() => alert("No Event Set !"))}
              />
            </div>
          )}

          {report && (
            <div className="flex flex-nowrap items-center gap-2 bg-gray-200 rounded-lg shrink-0">
              <Button
                rounded="rounded-lg"
                name={<RiFileExcel2Fill size={20} />}
                pd="p-2"
                bg="bg-green-600 text-white hover:bg-green-700"
                click={exportCSV}
              />

              <Button
                rounded="rounded-lg"
                name={<MdPictureAsPdf size={20} />}
                pd="p-2"
                bg="bg-red-500 text-white hover:bg-red-600"
                click={exportPDF}
                disabled={exporting}
              />
            </div>
          )}

          {searchkeys.length > 0 && (
            <input
              type="text"
              value={searchTerm}
              aria-label={`Search ${tablename}`}
              placeholder={`Search by ${searchkeys.join(" / ")} ...`}
              className="bg-gray-200 px-4 py-2 rounded-lg text-sm
          w-full min-w-0 sm:w-56 xl:w-80
          focus:outline-none focus:ring-2 focus:ring-blue-500
          transition"
              onChange={(event) => {
                setSearchTerm(event.target.value);
                setPage(1);
              }}
            />
          )}
        </div>
      </div>
      {exportError && (
        <p role="alert" className="px-2 py-2 text-sm text-red-600">
          {exportError}
        </p>
      )}
      <div className="overflow-x-auto rounded-lg" id="table_component">
        <table className="min-w-full text-sm rounded-lg overflow-hidden">
          <thead className=" bg-red-300 overflow-hidden">
            <tr className="bg-blue-100 text-gray-600 uppercase text-xs">
              {colunms.map((column, index) => {
                const active =
                  sort.key === (column.sort_key ?? column.data_name);
                return (
                  <th
                    key={column.data_name || index}
                    scope="col"
                    onClick={() => handleSort(column)}
                    aria-sort={
                      column.sortable === false
                        ? undefined
                        : active
                          ? sort.direction === "asc"
                            ? "ascending"
                            : "descending"
                          : "none"
                    }
                    className={`px-4 py-3 text-left font-semibold cursor-pointer select-none ${column.className ?? ""}`}
                  >
                    <div className="flex items-center gap-1">
                      {column.header}
                      {column.sortable !== false && active && (
                        <span className="text-blue-500">
                          {sort.direction === "asc" ? "↑" : "↓"}
                        </span>
                      )}
                    </div>
                  </th>
                );
              })}
              {action && (
                <th className="px-4 py-3 text-left font-semibold cursor-pointer select-none ">
                  Action
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {paginatedRows.length > 0 ? (
              paginatedRows.map((row, index) => (
                <tr
                  key={row[rowKey] || index}
                  className="border-b border-gray-100 hover:bg-blue-50 transition duration-150"
                >
                  {colunms.map((column) => {
                    const custom = cells[row[rowKey]];
                    const content =
                      custom &&
                      Object.prototype.hasOwnProperty.call(
                        custom,
                        column.data_name,
                      )
                        ? custom[column.data_name]
                        : column.render
                          ? column.render(row)
                          : formatValue(row[column.data_name], column.type);
                    return (
                      <td
                        key={column.data_name}
                        className={`px-4 py-3 ${column.className ?? ""} ${column.data_className ?? "text-gray-600"}`}
                      >
                        {content}
                      </td>
                    );
                  })}
                  {action && !(row?.name == "root root") ? (
                    <td className="border-b border-gray-100 hover:bg-blue-50 transition duration-150">
                      <FlexActionColumn
                        setChangeData={setChangeData}
                        setOpen={setOpen}
                        row={row}
                        handleDelete={() => {
                          handleDelete(row.id);
                        }}
                        deletePending={deletePending}
                        action={action}
                        push_link={push_link}
                      />
                    </td>
                  ) : (
                    <td></td>
                  )}
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={colunms.length + (action ? 1 : 0)}
                  className="text-center py-8 text-gray-400"
                >
                  {emptyMessage}
                </td>
              </tr>
            )}
            {sumTotals.length > 0 && (
              <tr className="border-t-2 border-blue-300 bg-blue-100 font-semibold text-gray-600">
                {colunms.map((column, index) => {
                  const item = sumTotals.find(
                    (total) => total.column === column.data_name,
                  );
                  return (
                    <td
                      key={column.data_name}
                      className={cn(
                        "px-4 py-2 tabular-nums",
                        column.className,
                        column.data_className,
                        item?.className,
                      )}
                    >
                      {index === 0 && (
                        <span className={item ? "mr-2" : undefined}>Total</span>
                      )}
                      {item && (
                        <span title={item.name}>
                          {Number.isFinite(item.total)
                            ? formatValue(item.total, item.type ?? "money")
                            : "NaN"}
                        </span>
                      )}
                    </td>
                  );
                })}
                {action && <td className="px-4 py-3" />}
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="flex justify-between items-center">
        <span className="px-2 text-sm text-gray-400">
          Page {currentPage} of {totalPages}
        </span>
        <div className="flex gap-2">
          <div className="flex flex-nowrap items-center justify-end gap-3">
            <Button
              pd="px-4 py-1"
              rounded="rounded-lg"
              name="Prev"
              click={() => setPage(currentPage - 1)}
              disabled={currentPage <= 1}
            />
            <Button
              pd="px-4 py-1"
              rounded="rounded-lg"
              name="Next"
              click={() => setPage(currentPage + 1)}
              disabled={currentPage >= totalPages}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
