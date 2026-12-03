"use client";

import { useMemo, useState } from "react";
import {
  ArrowRight,
  ArrowDownRight,
  ArrowUpRight,
  BriefcaseBusiness,
  CircleAlert,
  Languages,
  Printer,
  ReceiptText,
  ShoppingBag,
  Users,
  Wallet,
  Wrench,
} from "lucide-react";

const messages = {
  en: {
    title: "Owner profit-sharing report",
    subtitle:
      "Sameera & Kasthuri · Transparent sales, expenses and profit allocation",
    allTime: "All-time totals",
    invoiceBased: "Based on issued invoices, not cash collected",
    print: "Print report",
    overview: "Business overview",
    totalNetSales: "Sales after discounts",
    salesProfit: "Sales profit after costs & discounts",
    expenses: "Total business expenses",
    businessProfit: "Profit after all listed expenses",
    ownerAllocation: "Final owner allocations",
    ownerAllocationDesc:
      "Sameera receives all job profit after salaries, plus half of shared profit. Kasthuri receives the other half.",
    sameera: "Sameera",
    kasthuri: "Kasthuri",
    finalAllocation: "Calculated allocation",
    jobAllocation: "Job profit after salaries",
    sharedShare: "50% of shared profit",
    sharedShareShort: "Shared profit portion",
    salesBreakdown: "Sales by invoice source",
    salesBreakdownDesc:
      "Each invoice discount is counted once, after adding up its line items.",
    source: "Source",
    invoices: "Invoices",
    items: "Items",
    revenue: "Before discount",
    cost: "Item cost",
    discount: "Discount",
    netSales: "Net sales",
    grossProfit: "Profit before discount",
    profit: "Profit after discount",
    orders: "Order sales",
    jobs: "Job sales",
    direct: "Direct sales",
    combined: "All sales",
    allocationMethod: "How profits are distributed",
    jobTrack: "1. Sameera's job-profit portion",
    jobTrackDesc:
      "Job sales belong to Sameera after SALARY-category expenses are deducted.",
    jobProfit: "Job sales profit",
    salaryExpenses: "Salary expenses only",
    sameeraJob: "Sameera's job portion",
    sharedTrack: "2. Shared direct + order portion",
    sharedTrackDesc:
      "The two owners divide this balance equally after non-salary business expenses.",
    orderProfit: "Order sales profit",
    directProfit: "Direct sales profit",
    sharedBeforeExpenses: "Combined shared profit",
    otherExpenses: "All expenses except salaries",
    sharedAfterExpenses: "Profit available to split",
    divided: "Each owner's 50% share",
    expenseBreakdown: "Expense category breakdown",
    expenseBreakdownDesc:
      "SALARY expenses affect job profit only. Every other category affects the shared portion only.",
    category: "Expense category",
    allocation: "Deducted from",
    jobPortion: "Job portion",
    sharedPortion: "Shared portion",
    noExpenses: "No active expenses found in the supplied breakdown.",
    salaryGroup: "Salaries total",
    otherGroup: "Other expenses total",
    totalGroup: "All expenses total",
    formulaSameera: "Job portion + shared 50%",
    formulaKasthuri: "Shared 50% only",
    salary: "Salary",
    delivery: "Delivery",
    rent: "Rent",
    electricity: "Electricity",
    transport: "Transport",
    utilities: "Utilities",
    maintenance: "Maintenance",
    supplies: "Supplies",
    other: "Other",
    important: "Important accounting notes",
    noteInvoice:
      "These figures reflect invoiced profit. Credit invoices and unpaid invoices may be included, so this is not automatically the amount of cash available for withdrawal.",
    noteScope:
      "Check that your sales queries exclude voided/refunded invoices, and that item costs and all relevant expenses are recorded. Delivery-charge income and tax are not added by this report.",
    noteRound:
      "For an odd one-cent split, the balancing cent is assigned to Kasthuri so totals reconcile exactly.",
    noteNegative:
      "There is a negative allocation. Treat this as a loss to resolve, not a withdrawal amount.",
    noteMismatch:
      "The expense category totals do not match the supplied overall expense total. Verify the repository query before using these payouts.",
  },
  si: {
    title: "හිමිකරුවන්ගේ ලාභ බෙදාහැරීමේ වාර්තාව",
    subtitle: "සමීර සහ කස්තුරි · විකුණුම්, වියදම් සහ ලාභ බෙදීම පැහැදිලිව",
    allTime: "සියලු කාලයන්හි එකතුව",
    invoiceBased: "නිකුත් කළ ඉන්වොයිසි අනුවයි; ලැබුණු මුදල් අනුව නොවේ",
    print: "වාර්තාව මුද්‍රණය කරන්න",
    overview: "ව්‍යාපාරයේ සාරාංශය",
    totalNetSales: "වට්ටම් අඩු කළ විකුණුම්",
    salesProfit: "පිරිවැය සහ වට්ටම් අඩු කළ විකුණුම් ලාභය",
    expenses: "මුළු ව්‍යාපාර වියදම්",
    businessProfit: "සියලු වියදම් අඩු කළ පසු ලාභය",
    ownerAllocation: "හිමිකරුවන්ට හිමි අවසාන කොටස්",
    ownerAllocationDesc:
      "සමීරට වැටුප් අඩු කළ රැකියා ලාභය සම්පූර්ණයෙන්ද පොදු ලාභයෙන් අඩක්ද හිමි වේ. අනෙක් අඩ කස්තුරිට හිමි වේ.",
    sameera: "සමීර",
    kasthuri: "කස්තුරි",
    finalAllocation: "ගණනය කළ හිමි කොටස",
    jobAllocation: "වැටුප් අඩු කළ රැකියා ලාභය",
    sharedShare: "පොදු ලාභයෙන් 50%",
    sharedShareShort: "පොදු ලාභ කොටස",
    salesBreakdown: "ඉන්වොයිසි වර්ගය අනුව විකුණුම්",
    salesBreakdownDesc:
      "භාණ්ඩ පේළි එකතු කිරීමෙන් පසුව එක් ඉන්වොයිසියක වට්ටම එක් වරක් පමණක් ගණනය කෙරේ.",
    source: "වර්ගය",
    invoices: "ඉන්වොයිසි",
    items: "ඒකක",
    revenue: "වට්ටමට පෙර",
    cost: "පිරිවැය",
    discount: "වට්ටම",
    netSales: "ශුද්ධ විකුණුම්",
    grossProfit: "වට්ටමට පෙර ලාභය",
    profit: "වට්ටමට පසු ලාභය",
    orders: "ඇණවුම් විකුණුම්",
    jobs: "රැකියා විකුණුම්",
    direct: "සෘජු විකුණුම්",
    combined: "සියලු විකුණුම්",
    allocationMethod: "ලාභය බෙදන ආකාරය",
    jobTrack: "1. සමීරගේ රැකියා ලාභ කොටස",
    jobTrackDesc:
      "SALARY වර්ගයේ වියදම් අඩු කිරීමෙන් පසු රැකියා ලාභය සමීරට හිමි වේ.",
    jobProfit: "රැකියා විකුණුම් ලාභය",
    salaryExpenses: "වැටුප් වියදම් පමණක්",
    sameeraJob: "සමීරගේ රැකියා කොටස",
    sharedTrack: "2. ඇණවුම් සහ සෘජු විකුණුම් පොදු කොටස",
    sharedTrackDesc:
      "වැටුප් නොවන ව්‍යාපාර වියදම් අඩු කිරීමෙන් පසුව ඉතිරිය දෙදෙනා සමානව බෙදා ගනී.",
    orderProfit: "ඇණවුම් ලාභය",
    directProfit: "සෘජු විකුණුම් ලාභය",
    sharedBeforeExpenses: "එකතු කළ පොදු ලාභය",
    otherExpenses: "වැටුප් හැර අනෙකුත් වියදම්",
    sharedAfterExpenses: "බෙදා ගත හැකි පොදු ලාභය",
    divided: "එක් හිමිකරුවෙකුගේ 50% කොටස",
    expenseBreakdown: "වියදම් කාණ්ඩ අනුව විස්තරය",
    expenseBreakdownDesc:
      "වැටුප් වියදම් රැකියා ලාභයට පමණක් බලපායි. අනෙකුත් සියලු වියදම් පොදු ලාභයට පමණක් බලපායි.",
    category: "වියදම් කාණ්ඩය",
    allocation: "අඩු කරන කොටස",
    jobPortion: "රැකියා කොටස",
    sharedPortion: "පොදු කොටස",
    noExpenses: "වියදම් විස්තරයේ සක්‍රීය වියදම් නොමැත.",
    salaryGroup: "මුළු වැටුප්",
    otherGroup: "අනෙකුත් වියදම් එකතුව",
    totalGroup: "මුළු වියදම්",
    formulaSameera: "රැකියා කොටස + පොදු 50%",
    formulaKasthuri: "පොදු 50% පමණයි",
    salary: "වැටුප්",
    delivery: "බෙදාහැරීම",
    rent: "කුලිය",
    electricity: "විදුලිය",
    transport: "ප්‍රවාහනය",
    utilities: "පොදු පහසුකම්",
    maintenance: "නඩත්තුව",
    supplies: "සැපයුම්",
    other: "වෙනත්",
    important: "ගිණුම්කරණය පිළිබඳ වැදගත් කරුණු",
    noteInvoice:
      "මෙම ලාභය ගණනය කරන්නේ නිකුත් කළ ඉන්වොයිසි අනුවයි. ණය සහ නොගෙවූ ඉන්වොයිසි ඇතුළත් විය හැකි නිසා මෙය මුදලින් ලබාගත හැකි ශේෂය නොවිය හැක.",
    noteScope:
      "අවලංගු කළ හෝ ආපසු ගෙවූ ඉන්වොයිසි ඉවත් කර ඇතිද, පිරිවැය හා සියලු වියදම් ඇතුළත්ද යන්න තහවුරු කරන්න. බෙදාහැරීමේ ආදායම සහ බදු මෙහි ඇතුළත් කර නැත.",
    noteRound:
      "සතයක් වෙනසක් ඇති වුවහොත් එකතුව නිවැරදි වීමට ඉතිරි සතය කස්තුරිගේ කොටසට එකතු වේ.",
    noteNegative:
      "හිමිකරුගේ කොටසක් ඍණ අගයක් ගනී. එය මුදල් ලබාගැනීමක් නොව පියවිය යුතු පාඩුවක් ලෙස සලකන්න.",
    noteMismatch:
      "කාණ්ඩ අනුව වියදම් එකතුව සහ මුළු වියදම් අගය සමාන නොවේ. හිමිකරුවන්ගේ කොටස් භාවිතයට පෙර දත්ත පරීක්ෂා කරන්න.",
  },
};

const categoryLabels = {
  SALARY: "salary",
  DELIVERY: "delivery",
  RENT: "rent",
  ELECTRICITY: "electricity",
  TRANSPORT: "transport",
  UTILITIES: "utilities",
  MAINTENANCE: "maintenance",
  SUPPLIES: "supplies",
  OTHER: "other",
};

const moneyFormatter = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function toCents(value) {
  const amount = Number(value ?? 0);
  return Number.isFinite(amount) ? Math.round(amount * 100) : 0;
}

function money(cents) {
  const sign = cents < 0 ? "−" : "";
  return `${sign}Rs. ${moneyFormatter.format(Math.abs(cents) / 100)}`;
}

function normalizeSale(raw = {}) {
  const revenue = toCents(raw?.total_revenue);
  const discount = toCents(raw?.total_discount);
  const cost = toCents(raw?.total_cost);

  return {
    count: Number(raw?.total_invoices ?? raw?.total_orders ?? 0) || 0,
    items: Number(raw?.total_items_sold ?? 0) || 0,
    revenue,
    cost,
    discount,
    netSales: revenue - discount,
    grossProfit: revenue - cost,
    profit: revenue - discount - cost,
  };
}

function buildReport(sales, expenses) {
  const orders = normalizeSale(sales?.ordSales);
  const jobs = normalizeSale(sales?.jobSales);
  const direct = normalizeSale(sales?.directSales);
  const sources = [
    { key: "orders", data: orders, Icon: ShoppingBag },
    { key: "jobs", data: jobs, Icon: Wrench },
    { key: "direct", data: direct, Icon: BriefcaseBusiness },
  ];

  const combined = sources.reduce(
    (sum, source) => {
      for (const key of [
        "count",
        "items",
        "revenue",
        "cost",
        "discount",
        "netSales",
        "grossProfit",
        "profit",
      ]) {
        sum[key] += source.data[key];
      }
      return sum;
    },
    {
      count: 0,
      items: 0,
      revenue: 0,
      cost: 0,
      discount: 0,
      netSales: 0,
      grossProfit: 0,
      profit: 0,
    },
  );

  const categoryTotals = new Map();
  for (const item of expenses?.categories ?? []) {
    const key =
      String(item?.category ?? "OTHER")
        .trim()
        .toUpperCase() || "OTHER";
    categoryTotals.set(
      key,
      (categoryTotals.get(key) ?? 0) + toCents(item?.total),
    );
  }

  const categories = [...categoryTotals].map(([name, amount]) => ({
    name,
    amount,
    isSalary: name === "SALARY",
  }));

  const salaryExpenses = categories
    .filter((item) => item.isSalary)
    .reduce((sum, item) => sum + item.amount, 0);
  const otherExpenses = categories
    .filter((item) => !item.isSalary)
    .reduce((sum, item) => sum + item.amount, 0);
  const totalExpenses = salaryExpenses + otherExpenses;
  const expectedExpenseTotal =
    expenses?.totalExpenses == null
      ? totalExpenses
      : toCents(expenses.totalExpenses);

  const jobAfterSalary = jobs.profit - salaryExpenses;
  const sharedBeforeExpenses = orders.profit + direct.profit;
  const sharedPool = sharedBeforeExpenses - otherExpenses;
  // If there is an odd cent, give the remainder to Kasthuri to preserve the total.
  const sameeraShared = Math.trunc(sharedPool / 2);
  const kasthuriShared = sharedPool - sameeraShared;
  const sameeraTotal = jobAfterSalary + sameeraShared;
  const kasthuriTotal = kasthuriShared;
  const overallProfit = combined.profit - totalExpenses;

  return {
    sources,
    combined,
    categories,
    salaryExpenses,
    otherExpenses,
    totalExpenses,
    expenseMismatch: expectedExpenseTotal !== totalExpenses,
    jobAfterSalary,
    sharedBeforeExpenses,
    sharedPool,
    sameeraShared,
    kasthuriShared,
    sameeraTotal,
    kasthuriTotal,
    overallProfit,
    hasLoss: sharedPool < 0 || sameeraTotal < 0 || kasthuriTotal < 0,
  };
}

function SectionHeading({ title, desc }) {
  return (
    <div className="mb-5">
      <h2 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
        {title}
      </h2>
      {desc && <p className="mt-1 text-sm leading-6 text-slate-500">{desc}</p>}
    </div>
  );
}

function OverviewCard({ Icon, title, value, hint, highlight = false }) {
  return (
    <div
      className={`rounded-2xl border p-5 shadow-sm ${highlight ? "border-indigo-200 bg-indigo-50/60" : "border-slate-200 bg-white"}`}
    >
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-medium leading-5 text-slate-500 sm:text-sm">
          {title}
        </span>
        <span
          className={`rounded-xl p-2 ${highlight ? "bg-indigo-100 text-indigo-700" : "bg-slate-100 text-slate-600"}`}
        >
          <Icon size={18} aria-hidden="true" />
        </span>
      </div>
      <div
        className={`mt-3 text-xl font-bold tracking-tight sm:text-2xl ${value < 0 ? "text-rose-700" : "text-slate-950"}`}
      >
        {money(value)}
      </div>
      {hint && <div className="mt-2 text-xs text-slate-500">{hint}</div>}
    </div>
  );
}

function CalcLine({ label, amount, symbol, emphasis = false }) {
  return (
    <div
      className={`flex items-center justify-between gap-4 py-3 ${emphasis ? "border-t border-slate-200 text-slate-950" : "text-slate-600"}`}
    >
      <div className="flex items-center gap-2 text-sm">
        <span className="flex w-5 shrink-0 justify-center font-semibold text-slate-400">
          {symbol || ""}
        </span>
        <span className={emphasis ? "font-bold" : ""}>{label}</span>
      </div>
      <span
        className={`shrink-0 whitespace-nowrap text-sm tabular-nums ${emphasis ? "font-extrabold text-slate-950" : "font-semibold text-slate-700"}`}
      >
        {money(amount)}
      </span>
    </div>
  );
}

function OwnerCard({ label, role, name, amount, children, primary = false }) {
  return (
    <div
      className={`overflow-hidden rounded-2xl border bg-white shadow-sm ${primary ? "border-indigo-200" : "border-emerald-200"}`}
    >
      <div
        className={`border-b px-5 py-5 sm:px-6 ${primary ? "border-indigo-100 bg-indigo-50/70" : "border-emerald-100 bg-emerald-50/70"}`}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p
              className={`text-xs font-bold uppercase tracking-wider ${primary ? "text-indigo-700" : "text-emerald-700"}`}
            >
              {role}
            </p>
            <h3 className="mt-1 text-xl font-bold text-slate-950">{name}</h3>
          </div>
          <span
            className={`rounded-xl p-2 ${primary ? "bg-indigo-100 text-indigo-700" : "bg-emerald-100 text-emerald-700"}`}
          >
            <Users size={20} aria-hidden="true" />
          </span>
        </div>
        <p className="mt-5 text-xs font-semibold text-slate-500">{label}</p>
        <p
          className={`mt-1 text-3xl font-extrabold tracking-tight tabular-nums sm:text-4xl ${amount < 0 ? "text-rose-700" : "text-slate-950"}`}
        >
          {money(amount)}
        </p>
      </div>
      <div className="px-5 py-2 sm:px-6">{children}</div>
    </div>
  );
}

export default function OwnerProfitReport({ sales = {}, expenses = {} }) {
  const [lang, setLang] = useState("en");
  const t = messages[lang];
  const report = useMemo(() => buildReport(sales, expenses), [sales, expenses]);
  const { combined, sources } = report;

  const categoryName = (key) => {
    const translationKey = categoryLabels[key];
    return translationKey ? t[translationKey] : key;
  };

  return (
    <main className="min-h-screen py-4 text-slate-900 lg:py-4">
      <div className="mx-auto space-y-9 print:max-w-none print:space-y-5">
        <header className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
          <div>
            <div className="mb-3 flex flex-wrap items-center gap-2 text-xs font-semibold text-indigo-700">
              <span className="rounded-full bg-indigo-50 px-3 py-1 ring-1 ring-indigo-100">
                {t.allTime}
              </span>
              <span className="font-normal text-slate-500">
                {t.invoiceBased}
              </span>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
              {t.title}
            </h1>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              {t.subtitle}
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2 print:hidden">
            <div
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1 shadow-sm"
              aria-label="Report language"
            >
              <Languages
                size={16}
                className="ml-2 text-slate-500"
                aria-hidden="true"
              />
              <button
                type="button"
                onClick={() => setLang("en")}
                aria-pressed={lang === "en"}
                className={`rounded-lg px-3 py-2 text-xs font-bold transition ${lang === "en" ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100"}`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setLang("si")}
                aria-pressed={lang === "si"}
                className={`rounded-lg px-3 py-2 text-xs font-bold transition ${lang === "si" ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100"}`}
              >
                සිංහල
              </button>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-3 text-xs font-bold text-slate-700 shadow-sm transition hover:bg-slate-100"
            >
              <Printer size={16} aria-hidden="true" /> {t.print}
            </button>
          </div>
        </header>

        {(report.expenseMismatch || report.hasLoss) && (
          <div className="space-y-2">
            {report.expenseMismatch && (
              <div
                role="alert"
                className="flex gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"
              >
                <CircleAlert
                  size={18}
                  className="mt-0.5 shrink-0"
                  aria-hidden="true"
                />
                {t.noteMismatch}
              </div>
            )}
            {report.hasLoss && (
              <div
                role="alert"
                className="flex gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900"
              >
                <CircleAlert
                  size={18}
                  className="mt-0.5 shrink-0"
                  aria-hidden="true"
                />
                {t.noteNegative}
              </div>
            )}
          </div>
        )}

        <section aria-labelledby="overview-heading">
          <SectionHeading title={t.overview} />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <OverviewCard
              Icon={ReceiptText}
              title={t.totalNetSales}
              value={combined.netSales}
              hint={`${combined.count} ${t.invoices.toLowerCase()}`}
            />
            <OverviewCard
              Icon={ArrowUpRight}
              title={t.salesProfit}
              value={combined.profit}
            />
            <OverviewCard
              Icon={ArrowDownRight}
              title={t.expenses}
              value={report.totalExpenses}
            />
            <OverviewCard
              Icon={Wallet}
              title={t.businessProfit}
              value={report.overallProfit}
              highlight
            />
          </div>
        </section>

        <section>
          <SectionHeading
            title={t.ownerAllocation}
            desc={t.ownerAllocationDesc}
          />
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <OwnerCard
              primary
              role={t.formulaSameera}
              name={t.sameera}
              label={t.finalAllocation}
              amount={report.sameeraTotal}
            >
              <CalcLine
                label={t.jobAllocation}
                amount={report.jobAfterSalary}
                symbol="+"
              />
              <CalcLine
                label={t.sharedShare}
                amount={report.sameeraShared}
                symbol="+"
              />
              <CalcLine
                label={t.finalAllocation}
                amount={report.sameeraTotal}
                symbol="="
                emphasis
              />
            </OwnerCard>
            <OwnerCard
              role={t.formulaKasthuri}
              name={t.kasthuri}
              label={t.finalAllocation}
              amount={report.kasthuriTotal}
            >
              <CalcLine
                label={t.sharedShare}
                amount={report.kasthuriShared}
                symbol="+"
              />
              <CalcLine
                label={t.finalAllocation}
                amount={report.kasthuriTotal}
                symbol="="
                emphasis
              />
            </OwnerCard>
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-5 py-4 text-sm">
            <span className="font-semibold text-slate-600">
              {t.businessProfit}
            </span>
            <span className="font-extrabold tabular-nums text-slate-900">
              {money(report.sameeraTotal)} + {money(report.kasthuriTotal)} ={" "}
              {money(report.overallProfit)}
            </span>
          </div>
        </section>

        <section>
          <SectionHeading title={t.allocationMethod} />
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="mb-5 flex items-start gap-3">
                <span className="rounded-xl bg-indigo-50 p-2 text-indigo-700">
                  <Wrench size={21} aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-bold text-slate-950">{t.jobTrack}</h3>
                  <p className="mt-1 text-sm leading-6 text-slate-500">
                    {t.jobTrackDesc}
                  </p>
                </div>
              </div>
              <CalcLine
                label={t.jobProfit}
                amount={report.sources[1].data.profit}
                symbol="+"
              />
              <CalcLine
                label={t.salaryExpenses}
                amount={report.salaryExpenses}
                symbol="−"
              />
              <CalcLine
                label={t.sameeraJob}
                amount={report.jobAfterSalary}
                symbol="="
                emphasis
              />
              <div className="mt-3 flex items-center gap-2 rounded-lg bg-indigo-50 px-3 py-3 text-xs font-semibold text-indigo-800">
                <ArrowRight size={16} aria-hidden="true" /> {t.sameera}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="mb-5 flex items-start gap-3">
                <span className="rounded-xl bg-emerald-50 p-2 text-emerald-700">
                  <Users size={21} aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-bold text-slate-950">{t.sharedTrack}</h3>
                  <p className="mt-1 text-sm leading-6 text-slate-500">
                    {t.sharedTrackDesc}
                  </p>
                </div>
              </div>
              <CalcLine
                label={t.orderProfit}
                amount={report.sources[0].data.profit}
                symbol="+"
              />
              <CalcLine
                label={t.directProfit}
                amount={report.sources[2].data.profit}
                symbol="+"
              />
              <CalcLine
                label={t.sharedBeforeExpenses}
                amount={report.sharedBeforeExpenses}
                symbol="="
                emphasis
              />
              <CalcLine
                label={t.otherExpenses}
                amount={report.otherExpenses}
                symbol="−"
              />
              <CalcLine
                label={t.sharedAfterExpenses}
                amount={report.sharedPool}
                symbol="="
                emphasis
              />
              <div className="mt-3 flex items-center justify-between gap-2 rounded-lg bg-emerald-50 px-3 py-3 text-xs font-bold text-emerald-900">
                <span>
                  {t.sameera}: {money(report.sameeraShared)}
                </span>
                <span className="text-emerald-600">50% / 50%</span>
                <span>
                  {t.kasthuri}: {money(report.kasthuriShared)}
                </span>
              </div>
            </div>
          </div>
        </section>

        <section>
          <SectionHeading
            title={t.salesBreakdown}
            desc={t.salesBreakdownDesc}
          />
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full min-w-267.5 border-collapse text-left text-sm">
              <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wide text-slate-500">
                <tr>
                  <th scope="col" className="px-5 py-4">
                    {t.source}
                  </th>
                  <th scope="col" className="px-3 py-4 text-right">
                    {t.invoices}
                  </th>
                  <th scope="col" className="px-3 py-4 text-right">
                    {t.items}
                  </th>
                  <th scope="col" className="px-3 py-4 text-right">
                    {t.revenue}
                  </th>
                  <th scope="col" className="px-3 py-4 text-right">
                    {t.cost}
                  </th>
                  <th scope="col" className="px-3 py-4 text-right">
                    {t.discount}
                  </th>
                  <th scope="col" className="px-3 py-4 text-right">
                    {t.netSales}
                  </th>
                  <th scope="col" className="px-3 py-4 text-right">
                    {t.grossProfit}
                  </th>
                  <th scope="col" className="px-5 py-4 text-right">
                    {t.profit}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sources.map(({ key, data: row, Icon }) => (
                  <tr key={key} className="hover:bg-slate-50/70">
                    <th
                      scope="row"
                      className="whitespace-nowrap px-5 py-4 font-semibold text-slate-800"
                    >
                      <span className="inline-flex items-center gap-2">
                        <Icon
                          size={16}
                          className="text-slate-500"
                          aria-hidden="true"
                        />{" "}
                        {t[key]}
                      </span>
                    </th>
                    <td className="px-3 py-4 text-right tabular-nums">
                      {row.count}
                    </td>
                    <td className="px-3 py-4 text-right tabular-nums">
                      {row.items}
                    </td>
                    <td className="px-3 py-4 text-right tabular-nums">
                      {money(row.revenue)}
                    </td>
                    <td className="px-3 py-4 text-right tabular-nums">
                      {money(row.cost)}
                    </td>
                    <td className="px-3 py-4 text-right tabular-nums">
                      {money(row.discount)}
                    </td>
                    <td className="px-3 py-4 text-right tabular-nums">
                      {money(row.netSales)}
                    </td>
                    <td className="px-3 py-4 text-right tabular-nums">
                      {money(row.grossProfit)}
                    </td>
                    <td className="px-5 py-4 text-right font-bold tabular-nums">
                      {money(row.profit)}
                    </td>
                  </tr>
                ))}
                <tr className="bg-slate-50 font-bold text-slate-950">
                  <th scope="row" className="px-5 py-4">
                    {t.combined}
                  </th>
                  <td className="px-3 py-4 text-right">{combined.count}</td>
                  <td className="px-3 py-4 text-right">{combined.items}</td>
                  <td className="px-3 py-4 text-right">
                    {money(combined.revenue)}
                  </td>
                  <td className="px-3 py-4 text-right">
                    {money(combined.cost)}
                  </td>
                  <td className="px-3 py-4 text-right">
                    {money(combined.discount)}
                  </td>
                  <td className="px-3 py-4 text-right">
                    {money(combined.netSales)}
                  </td>
                  <td className="px-3 py-4 text-right">
                    {money(combined.grossProfit)}
                  </td>
                  <td className="px-5 py-4 text-right text-indigo-700">
                    {money(combined.profit)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section>
          <SectionHeading
            title={t.expenseBreakdown}
            desc={t.expenseBreakdownDesc}
          />
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.65fr_1fr]">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="grid grid-cols-[1fr_auto_auto] gap-3 bg-slate-50 px-5 py-4 text-xs font-bold uppercase text-slate-500">
                <span>{t.category}</span>
                <span>{t.allocation}</span>
                <span className="text-right">{t.expenses}</span>
              </div>
              {report.categories.length === 0 ? (
                <p className="px-5 py-6 text-sm text-slate-500">
                  {t.noExpenses}
                </p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {report.categories.map((item) => (
                    <div
                      key={item.name}
                      className="grid grid-cols-[1fr_auto_auto] items-center gap-3 px-5 py-4 text-sm"
                    >
                      <span className="font-semibold text-slate-800">
                        {categoryName(item.name)}
                      </span>
                      <span
                        className={`rounded-full px-2 py-1 text-xs font-medium ${item.isSalary ? "bg-indigo-50 text-indigo-700" : "bg-emerald-50 text-emerald-700"}`}
                      >
                        {item.isSalary ? t.jobPortion : t.sharedPortion}
                      </span>
                      <span className="min-w-26.25 text-right font-semibold tabular-nums">
                        {money(item.amount)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white px-5 py-3 shadow-sm sm:px-6">
              <CalcLine label={t.salaryGroup} amount={report.salaryExpenses} />
              <CalcLine label={t.otherGroup} amount={report.otherExpenses} />
              <CalcLine
                label={t.totalGroup}
                amount={report.totalExpenses}
                symbol="="
                emphasis
              />
            </div>
          </div>
        </section>

        <aside className="rounded-2xl border border-amber-200 bg-amber-50/60 px-5 py-5 text-sm text-amber-950 print:break-inside-avoid">
          <div className="mb-3 flex items-center gap-2 font-bold">
            <CircleAlert size={19} aria-hidden="true" /> {t.important}
          </div>
          <ul className="ml-5 list-disc space-y-2 leading-6">
            <li>{t.noteInvoice}</li>
            <li>{t.noteScope}</li>
            <li>{t.noteRound}</li>
          </ul>
        </aside>
      </div>
    </main>
  );
}
