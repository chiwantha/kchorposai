"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Button from "@/components/button/Button";
import NextInput from "@/components/form/nextinput/NextInput";
import DashCard from "@/features/dashboard/components/DashCard";
import FlexTable from "@/components/table/FlexTable";
import LineChartTemp from "@/components/charts/LineChartTemp";
import PieChartTemp from "@/components/charts/PieChartTemp";
import {
  BanknoteArrowDown,
  BanknoteX,
  Eye,
  Percent,
  Sprout,
} from "lucide-react";
import TableActionBtn from "@/components/button/TableActionBtn";

const formatMoney = (n) =>
  `Rs. ${Number(n || 0).toLocaleString("en-LK", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 4,
  })}`;
const formatNumber = (n) => Number(n || 0).toLocaleString("en-LK");
const localISO = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
const currentMonthStart = () => {
  const date = new Date();
  return localISO(new Date(date.getFullYear(), date.getMonth(), 1));
};
const todayISO = () => localISO(new Date());
const validDate = (str) =>
  /^\d{4}-\d{2}-\d{2}$/.test(str || "") &&
  !Number.isNaN(new Date(`${str}T00:00:00Z`).getTime()) &&
  new Date(`${str}T00:00:00Z`).toISOString().slice(0, 10) === str;
const shortDate = (str) => {
  if (!str) return "—";
  const [y, m, d] = String(str).slice(0, 10).split("-");
  return `${d}/${m}/${y}`;
};

function Section({ title, subtitle, children, actions }) {
  return (
    <section className="rounded-xl bg-white p-4 shadow-md sm:p-5 rpt-panel">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-slate-900">{title}</h2>
          {subtitle && (
            <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
          )}
        </div>
        {actions}
      </div>
      {children}
    </section>
  );
}

function SmallMetric({ label, value, secondary, numeric = false }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className="mt-2 text-xl font-bold tracking-tight text-slate-900">
        {numeric ? formatNumber(value) : formatMoney(value)}
      </p>
      {secondary && (
        <p className="mt-1 text-[11px] text-slate-500">{secondary}</p>
      )}
    </div>
  );
}

function AmountBar({ label, amount, max, color = "bg-blue-500", note }) {
  const width =
    max > 0
      ? Math.max(amount > 0 ? 2 : 0, Math.min(100, (amount / max) * 100))
      : 0;
  return (
    <div className="space-y-1.5">
      <div className="flex items-start justify-between gap-2 text-xs">
        <div>
          <span className="font-semibold text-slate-700">{label}</span>
          {note && <span className="ml-2 text-slate-400">{note}</span>}
        </div>
        <span className="shrink-0 font-semibold text-slate-800">
          {formatMoney(amount)}
        </span>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full ${color}`}
          style={{ width: `${width}%` }}
        />
      </div>
    </div>
  );
}

function csvCell(value) {
  // Prevent Excel/Sheets CSV formula injection from names/notes.
  let text = String(value ?? "");
  if (typeof value !== "number" && /^[\s]*[=+\-@]/.test(text))
    text = `'${text}`;
  return `"${text.replaceAll('"', '""')}"`;
}

const RptAdminSales = () => {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  // Use YYYY-MM-DD for type="date". en-GB's DD/MM/YYYY won't work.
  const appliedFrom = validDate(params.get("from"))
    ? params.get("from")
    : currentMonthStart();
  const appliedTo = validDate(params.get("to")) ? params.get("to") : todayISO();

  const [fromDate, setFromDate] = useState(appliedFrom);
  const [toDate, setToDate] = useState(appliedTo);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [search, setSearch] = useState("");
  const [generatedAt, setGeneratedAt] = useState("");
  const [refreshVersion, setRefreshVersion] = useState(0);
  useEffect(() => {
    const refresh = () => setRefreshVersion(v => v + 1);
    window.addEventListener("focus", refresh);
    return () => window.removeEventListener("focus", refresh);
  }, []);

  useEffect(() => {
    setFromDate(appliedFrom);
    setToDate(appliedTo);
  }, [appliedFrom, appliedTo]);

  useEffect(() => {
    const controller = new AbortController();
    const loadReport = async () => {
      setLoading(true);
      setError("");
      setReport(null);
      try {
        const query = new URLSearchParams({ from: appliedFrom, to: appliedTo });
        const response = await fetch(
          `/api/admin/reports/sales?${query.toString()}`,
          {
            cache: "no-store",
            signal: controller.signal,
          },
        );
        const json = await response.json();
        if (!response.ok)
          throw new Error(json.error || "Failed to load sales report.");
        if (!controller.signal.aborted) { setReport(json); setGeneratedAt(new Date().toLocaleString("en-LK")); }
      } catch (e) {
        if (!controller.signal.aborted)
          setError(e.message || "Unexpected error");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };
    loadReport();

    return () => controller.abort();
  }, [appliedFrom, appliedTo, refreshVersion]);

  const applyRange = (from, to) => {
    setFormError("");
    if (!validDate(from) || !validDate(to) || from > to) {
      setFormError(
        "Select a valid From and To date (From must be before or equal to To).",
      );
      return;
    }
    if (
      (new Date(`${to}T00:00:00Z`) - new Date(`${from}T00:00:00Z`)) / 86400000 >
      365
    ) {
      setFormError("The maximum report period is 366 days.");
      return;
    }
    setSearch("");
    setFromDate(from);
    setToDate(to);
    const query = new URLSearchParams(params.toString());
    query.set("from", from);
    query.set("to", to);
    if (from === appliedFrom && to === appliedTo) setRefreshVersion(v => v + 1);
    // Next.js will cause the GET to rerun when the date query changes.
    router.push(`${pathname}?${query.toString()}`, { scroll: false });
  };

  const applyPreset = (preset) => {
    const now = new Date();
    if (preset === "today") {
      const today = localISO(now);
      applyRange(today, today);
    } else if (preset === "month") {
      applyRange(currentMonthStart(), localISO(now));
    } else if (preset === "lastMonth") {
      applyRange(
        localISO(new Date(now.getFullYear(), now.getMonth() - 1, 1)),
        localISO(new Date(now.getFullYear(), now.getMonth(), 0)),
      );
    }
  };

  const visibleInvoices = useMemo(() => {
    const rows = report?.invoices || [];
    const q = search.trim().toLowerCase();
    return !q
      ? rows
      : rows.filter((r) =>
          [
            r.invoiceNo,
            r.customer,
            r.jobNo,
            r.source,
            r.paymentState,
            r.cashier,
          ].some((v) =>
            String(v || "")
              .toLowerCase()
              .includes(q),
          ),
        );
  }, [report, search]);

  const s = report?.summary;
  const daily = report?.dailySales || [];
  const categories = report?.categories || [];
  const topItems = report?.topItems || [];
  const maxDaily = Math.max(1, ...daily.map((r) => r.net));
  const maxCategory = Math.max(1, ...categories.map((r) => r.net));
  const maxTop = Math.max(1, ...topItems.map((r) => r.net));
  const maxPayment = Math.max(1, ...Object.values(report?.payments || {}));
  const dateLabel = `${shortDate(appliedFrom)} - ${shortDate(appliedTo)}`;

  const sourceColors = {
    JOB: "border-amber-300 bg-amber-200",
    DIRECT: "border-emerald-300 bg-emerald-200",
    ORDER: "border-violet-300 bg-violet-200",
  };
  const paymentStateColors = {
    PAID: "border-green-300 bg-green-200 text-green-600",
    PARTIAL: "border-amber-300 bg-amber-200 text-amber-600",
    UNPAID: "border-red-300 bg-red-200 text-red-600",
  };

  return (
    <div className="flex flex-col gap-4 text-slate-900 rpt-sales-root ">
      {/* PRINT-ONLY HEADER */}
      <div className="hidden print:block">
        <h1 className="text-2xl font-bold">Sales Report</h1>
        <p className="text-sm">
          Period: {dateLabel} · Currency: LKR · Generated {generatedAt}
        </p>
      </div>

      <div className="rounded-xl bg-white p-4 shadow-md rpt-no-print">
        <div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <NextInput
            label="From Date"
            inputClassName="rounded-lg"
            placeholder="From Date"
            type="date"
            required={true}
            value={fromDate}
            onChange={(e) => setFromDate(e?.target?.value ?? e)}
          />
          <NextInput
            label="To Date"
            inputClassName="rounded-lg"
            placeholder="To Date"
            type="date"
            required={true}
            value={toDate}
            onChange={(e) => setToDate(e?.target?.value ?? e)}
          />
          <div className="grid grid-cols-3 bg-gray-300 rounded-lg">
            <Button
              name={loading ? "Loading..." : "Today"}
              rounded="rounded-l-lg text-center"
              bg={`bg-gray-200`}
              wfull={true}
              click={() => applyPreset("today")}
            />
            <Button
              name={loading ? "Loading..." : "This Month"}
              rounded="rounded-none text-center"
              bg={`bg-gray-300`}
              wfull={true}
              click={() => applyPreset("month")}
            />
            <Button
              name={loading ? "Loading..." : "Last Month"}
              rounded="rounded-r-lg text-center"
              bg={`bg-gray-200`}
              wfull={true}
              click={() => applyPreset("lastMonth")}
            />
          </div>
          <div className="flex gap-4">
            <Button
              name={loading ? "Loading..." : "Find"}
              rounded="rounded-lg text-center"
              wfull={true}
              link={`/admin/reports/sales?from=${fromDate}&to=${toDate}`}
            />
            <Button
              name="Print"
              rounded="rounded-lg"
              wfull={true}
              bg="bg-green-500 text-white hover:bg-green-600"
              onClick={() => {
                if (report) window.print();
              }}
            />
          </div>
        </div>
        {formError && <p className="mt-3 text-sm text-red-600">{formError}</p>}
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
        </div>
      )}
      {loading && (
        <div className="rounded-xl bg-white p-8 text-center text-slate-500 shadow-md">
          Loading sales report...
        </div>
      )}

      {!loading && report && s && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <DashCard
              title="Revenue"
              value={formatMoney(s.revenue)}
              icon={<Percent />}
              valueClassName={`text-3xl`}
              bgClassName={`bg-green-100 hover:bg-green-200 border-green-300 hover:border-green-500`}
              iconClassName={`border-none bg-green-500`}
            />
            <DashCard
              title="Business Expenses"
              value={formatMoney(s.expenses)}
              icon={<BanknoteArrowDown />}
              valueClassName={`text-3xl`}
              bgClassName={`bg-red-100 hover:bg-red-200 border-red-300 hover:border-red-500`}
              iconClassName={`border-none bg-red-500`}
            />
            <DashCard
              title="Cost Of Sale"
              value={formatMoney(s.costOfSale)}
              icon={<BanknoteX />}
              valueClassName={`text-3xl`}
              bgClassName={`bg-amber-100 hover:bg-amber-200 border-amber-300 hover:border-amber-500`}
              iconClassName={`border-none bg-amber-500`}
            />
            <DashCard
              title="Profit"
              period={`Margin ${s.profitMargin}%`}
              icon={<Sprout />}
              value={formatMoney(s.profit)}
              valueClassName={`text-3xl`}
              bgClassName={`bg-emerald-100 hover:bg-emerald-200 border-emerald-300 hover:border-emerald-500`}
              iconClassName={`border-none bg-emerald-500`}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 ">
            <DashCard
              title="Direct Revenue"
              period="Includes converted quotations"
              value={formatMoney(report.bySource.DIRECT)}
            />
            <DashCard
              title="Job Revenue"
              period="Invoiced jobs only"
              value={formatMoney(report.bySource.JOB)}
            />
            <DashCard
              title="Order Revenue"
              period="No orders in this schema"
              value={formatMoney(report.bySource.ORDER)}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <DashCard
              title="Products Revenue"
              value={formatMoney(s.productSalesBeforeDiscount)}
              period={`After Discount: ${formatMoney(s.productSales)} ( Before Refunds )`}
              icon={<BanknoteArrowDown />}
              valueClassName="text-3xl"
              bgClassName="bg-blue-100 hover:bg-blue-200 border-blue-300 hover:border-blue-500"
              iconClassName="border-none bg-blue-500"
            />

            <DashCard
              title="Services Revenue"
              value={formatMoney(s.serviceRevenueBeforeDiscount)}
              period={`After Discount: ${formatMoney(s.serviceRevenue)} ( Before Refunds )`}
              icon={<Sprout />}
              valueClassName="text-3xl"
              bgClassName="bg-violet-100 hover:bg-violet-200 border-violet-300 hover:border-violet-500"
              iconClassName="border-none bg-violet-500"
            />

            <DashCard
              title="Cash Drawer"
              value={formatMoney(s.cashDrawerMovement)}
              period={`Period Movement · In: ${formatMoney(s.cashIn)} · Out: ${formatMoney(s.cashOut)}`}
              icon={<BanknoteArrowDown />}
              valueClassName="text-3xl"
              bgClassName="bg-cyan-100 hover:bg-cyan-200 border-cyan-300 hover:border-cyan-500"
              iconClassName="border-none bg-cyan-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            <SmallMetric
              label="Invoices Issued"
              value={s.invoiceCount}
              numeric
            />
            <SmallMetric label="Discounts Given" value={s.discounts} />
            <SmallMetric
              label="Refunds / Returns"
              value={s.refunds}
              secondary="Recorded customer refunds (cash outflow)"
            />
            <SmallMetric label="Avg. Net Invoice" value={s.avgNetInvoice} />
          </div>

          <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            <SmallMetric label="Gross Invoiced" value={s.grossSales} />
            <SmallMetric
              label="Net Invoiced"
              value={s.netInvoiced}
              secondary="Before refunded payments"
            />
            <SmallMetric
              label="Cash/Card/Bank Collected"
              value={s.totalCollected}
              secondary="By payment date, incl. job advances"
            />
            <SmallMetric
              label="Period Invoices Outstanding"
              value={s.outstanding}
              secondary={`Balance as of ${shortDate(appliedTo)}`}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            <LineChartTemp
              data={daily}
              xKey="date"
              lines={[
                { key: "net", label: "Revenue", color: "#2563eb" },
                { key: "invoices", label: "Invoice Count", color: "#f97316" },
              ]}
              title="Sales Trend"
              description={`${fromDate + " - " + toDate || `This Month`} performance`}
            />

            <PieChartTemp
              legendType="value"
              data={[
                {
                  name: "Cash",
                  value: Number(report.payments.CASH),
                },
                {
                  name: "Card",
                  value: Number(report.payments.CARD),
                },
                {
                  name: "Bank",
                  value: Number(report.payments.BANK),
                },
              ]}
              title="Collection"
              description={`${fromDate + " - " + toDate || `This Month`} performance`}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            <Section
              title="Sales by Category"
              subtitle="Invoice discounts allocated across lines; category names use today's item master"
            >
              {categories.length === 0 ? (
                <p className="py-6 text-center text-sm text-slate-400">
                  No category sales.
                </p>
              ) : (
                <div className="space-y-4">
                  {categories.slice(0, 10).map((c, i) => (
                    <AmountBar
                      key={`${c.category}-${i}`}
                      label={c.category}
                      note={`${formatNumber(c.quantity)} units`}
                      amount={c.net}
                      max={maxCategory}
                      color="bg-cyan-500"
                    />
                  ))}
                  {categories.length > 10 && (
                    <p className="text-xs text-slate-500">
                      Showing top 10 of {categories.length} categories.
                    </p>
                  )}
                </div>
              )}
            </Section>

            <Section
              title="Top-Selling Items"
              subtitle="Ranked by discount-adjusted invoice sales"
            >
              {topItems.length === 0 ? (
                <p className="py-6 text-center text-sm text-slate-400">
                  No sold items.
                </p>
              ) : (
                <div className="space-y-4">
                  {topItems.map((item, i) => (
                    <AmountBar
                      key={`${item.itemId}-${i}`}
                      label={item.name}
                      note={`${formatNumber(item.quantity)} units`}
                      amount={item.net}
                      max={maxTop}
                      color="bg-indigo-500"
                    />
                  ))}
                </div>
              )}
            </Section>
          </div>

          <Section
            title="Credit & Outstanding"
            subtitle="Current balances of invoices issued within the selected date range, including later payments and linked advances"
          >
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <SmallMetric
                label="Credit Invoices"
                value={s.creditInvoices}
                numeric
              />
              <SmallMetric label="Credit Issued" value={s.creditIssued} />
              <SmallMetric
                label="Collected on These Invoices (All Dates)"
                value={s.receivedOnPeriodInvoices}
              />
              <SmallMetric label="Outstanding" value={s.outstanding} />
            </div>
            {s.paymentStateMismatches > 0 && <p className="mt-3 text-xs text-amber-600">{s.paymentStateMismatches} invoice(s) have a stored status that disagrees with the payment ledger. Review their original records before collecting further payments.</p>}
          </Section>

          <section>
            <FlexTable
              tablename="Daily Sales Breakdown"
              colunms={[
                {
                  header: "Day",
                  data_name: "date",
                  className: "",
                  data_className: "",
                },
                {
                  header: "Invoices",
                  data_name: "invoices",
                  className: "lg:table-cell hidden",
                  data_className: "",
                },
                {
                  header: "Gross",
                  data_name: "gross",
                  className: "xl:table-cell hidden",
                  data_className: "",
                  type: `money`,
                },
                {
                  header: "Discount",
                  data_name: "discounts",
                  className: "",
                  data_className: "text-red-400 font-medium",
                  type: `money`,
                },
                {
                  header: "Net Sales",
                  data_name: "net",
                  className: "md:table-cell hidden",
                  data_className: "",
                  type: `money`,
                },
                {
                  header: "Cost of Sale",
                  data_name: "costOfSale",
                  className: "xl:table-cell hidden",
                  data_className: "",
                  type: "money",
                },
                {
                  header: "Gross Profit",
                  data_name: "grossProfitBeforeRefunds",
                  className: "",
                  data_className: "text-blue-400 font-medium",
                  type: `money`,
                },
              ]}
              rowsPerPage={31}
              rows={daily}
              searchkeys={["date"]}
              sum={[
                { column: "invoices", className: "" },
                {
                  column: "gross",
                  className: "bg-gray-500 text-white",
                },
                {
                  column: "discounts",
                  className: "bg-red-400 text-white",
                },
                {
                  column: "net",
                  className: "bg-green-400 text-white",
                },
                {
                  column: "costOfSale",
                  className: "bg-amber-400 text-white",
                },
                {
                  column: "grossProfitBeforeRefunds",
                  className: "bg-blue-400 text-white",
                },
              ]}
            />
          </section>

          <section>
            <FlexTable
              tablename="Full Invoice Breakdown"
              colunms={[
                {
                  header: "Date / Invoice",
                  data_name: "invoiceNo",
                  className: "",
                  data_className: "",
                },
                {
                  header: "Customer",
                  data_name: "customer",
                  className: "lg:table-cell hidden",
                  data_className: "",
                },
                {
                  header: "Source",
                  data_name: "source",
                  className: "xl:table-cell hidden",
                  data_className: "",
                },
                {
                  header: "Gross",
                  data_name: "gross",
                  className: "",
                  data_className: "",
                  type: `money`,
                },
                {
                  header: "Discount",
                  data_name: "discount",
                  className: "md:table-cell hidden",
                  data_className: "",
                  type: `money`,
                },
                {
                  header: "Net Sales",
                  data_name: "net",
                  className: "xl:table-cell hidden",
                  data_className: "text-blue-400 font-medium",
                  type: "money",
                },
                {
                  header: "COGS",
                  data_name: "costOfSale",
                  className: "",
                  data_className: "",
                  type: `money`,
                },
                {
                  header: "Paid",
                  data_name: "paid",
                  className: "",
                  data_className: "text-blue-400 font-medium",
                  type: `money`,
                },
                {
                  header: "Balance",
                  data_name: "balance",
                  className: "",
                  data_className: "text-red-400 font-medium",
                  type: `money`,
                },
                {
                  header: "Status / Methods",
                  data_name: "paymentState",
                  className: "",
                  data_className: "",
                },
              ]}
              cells={Object.fromEntries(
                visibleInvoices.map((row, index) => [
                  row.id,
                  {
                    invoiceNo: (
                      <div className="flex flex-col">
                        <span className="text-nowrap">{row.invoiceNo}</span>
                        <span className="text-xs">
                          {shortDate(row.date)} {row.time}
                        </span>
                      </div>
                    ),
                    customer: (
                      <div className="flex flex-col">
                        <span className="font-semibold">{row.customer}</span>
                        <span className="text-sm">{row.cashier}</span>
                      </div>
                    ),
                    source: (
                      <div className="flex flex-col gap-1">
                        <span
                          className={` py-2 px-4 text-xs font-bold w-fit text-center rounded-xl border ${sourceColors[row.source.toUpperCase()]}`}
                        >
                          {row.source}
                        </span>
                        <span className="text-xs">
                          {row.source === "JOB"
                            ? row.jobNo
                            : row.source === "ORDER"
                              ? row.ordNo
                              : ""}
                        </span>
                      </div>
                    ),
                    paymentState: (
                      <div className="flex flex-col gap-1">
                        <div className="flex flex-row gap-2 items-center">
                          <span className="py-2 px-4 text-xs font-bold w-fit text-center rounded-xl border border-gray-300 bg-gray-200 text-gray-600">
                            {row.paymentMethods}
                          </span>
                          <span
                            className={` py-2 px-4 text-xs font-bold w-fit text-center rounded-xl border ${paymentStateColors[row.paymentState.toUpperCase()]}`}
                          >
                            {row.paymentState}
                          </span>
                          {row.paymentStateMismatch && <span className="text-xs text-amber-600" title={`Stored status: ${row.storedPaymentState}`}>Review ledger</span>}
                          <TableActionBtn
                            icon={<Eye />}
                            bg={`bg-green-500 hover:bg-green-600 text-white`}
                            push_link={`/admin/reports/invoices/${row.id}`}
                            prefetch={true}
                          />
                        </div>
                      </div>
                    ),
                  },
                ]),
              )}
              rowsPerPage={15}
              rows={visibleInvoices}
              searchkeys={[
                "date",
                "paymentState",
                "paymentMethods",
                "source",
                "customer",
              ]}
              sum={[
                {
                  column: "gross",
                  className: "bg-green-500 text-white",
                },
                {
                  column: "discount",
                  className: "bg-red-400 text-white",
                },
                {
                  column: "net",
                  className: "bg-blue-400 text-white",
                },
                {
                  column: "costOfSale",
                  className: "bg-amber-400 text-white",
                },
                {
                  column: "paid",
                  className: "bg-gray-500 text-white",
                },
                {
                  column: "balance",
                  className: "bg-green-400 text-white",
                },
              ]}
            />
          </section>
        </>
      )}

      <style jsx global>{`
        @media print {
          @page {
            size: A4 landscape;
            margin: 10mm;
          }
          html,
          body {
            background: #fff !important;
          }
          body * {
            print-color-adjust: exact;
            -webkit-print-color-adjust: exact;
          }
          nav,
          aside,
          header:not(.rpt-sales-root header),
          footer:not(.rpt-sales-root footer),
          .rpt-no-print {
            display: none !important;
          }
          .rpt-sales-root {
            display: block !important;
            color: #111827 !important;
          }
          .rpt-sales-root > * {
            margin-bottom: 12px !important;
          }
          .rpt-panel {
            box-shadow: none !important;
            border: 1px solid #e2e8f0 !important;
            break-inside: avoid;
          }
          .rpt-invoice-table {
            min-width: 0 !important;
            width: 100% !important;
            font-size: 8px !important;
          }
          .rpt-invoice-table th,
          .rpt-invoice-table td {
            padding: 4px !important;
          }
          .rpt-invoice-table tr {
            break-inside: avoid;
          }
          .rpt-invoice-table thead {
            display: table-header-group;
          }
          .rpt-invoice-table tfoot {
            display: table-row-group;
          }
          .rpt-invoice-table td p {
            white-space: normal;
            overflow-wrap: anywhere;
          }
          .rpt-sales-root .overflow-x-auto {
            overflow: visible !important;
          }
          .rpt-sales-root .rpt-invoice-table {
            table-layout: auto;
          }
          .rpt-notes {
            break-inside: avoid;
          }
        }
      `}</style>
    </div>
  );
};

export default RptAdminSales;
