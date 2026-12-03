import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { invoicePaidSql, invoicePaymentPredicate, invoiceLedger } from "@/features/payments/invoiceLedger";
import pool from "@/lib/db";

export const dynamic = "force-dynamic";

function parseISODate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return null;
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  return !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
    ? date
    : null;
}

const amount = (value) => Number(value ?? 0);

const money = (value) =>
  Math.round((amount(value) + Number.EPSILON) * 10000) / 10000;

// Match the DB session calendar used by invoice dates and the other reports.
// Override only if payment timestamps and invoice dates use different calendars.
const localOffsetMinutes = Number(
  process.env.REPORT_LOCAL_OFFSET_MINUTES ?? 0,
);

function localMidnightInDatabaseTime(localDate) {
  if (
    !Number.isFinite(localOffsetMinutes) ||
    Math.abs(localOffsetMinutes) > 840
  ) {
    throw new Error("Invalid REPORT_LOCAL_OFFSET_MINUTES");
  }

  return new Date(
    new Date(`${localDate}T00:00:00Z`).getTime() - localOffsetMinutes * 60000,
  )
    .toISOString()
    .slice(0, 19)
    .replace("T", " ");
}

export async function GET(request) {
  let connection;
  try {
    const session = await auth();
    if (!session) return NextResponse.json({ error: "Unauthorized. Please sign in." }, { status: 401 });
    if (Number(session.user?.role) !== 1) return NextResponse.json({ error: "Administrator access required." }, { status: 403 });

    // 2. DATE RANGE

    const url = new URL(request.url);
    const from = url.searchParams.get("from");
    const to = url.searchParams.get("to");

    const fromDate = parseISODate(from);
    const toDate = parseISODate(to);

    if (!fromDate || !toDate || fromDate > toDate) {
      return NextResponse.json(
        { error: "Invalid date range." },
        { status: 400 },
      );
    }

    if ((toDate - fromDate) / 86400000 > 365) {
      return NextResponse.json(
        { error: "Maximum report period is 366 days." },
        { status: 400 },
      );
    }

    const toExclusive = new Date(toDate.getTime() + 86400000)
      .toISOString()
      .slice(0, 10);

    const dates = [from, toExclusive];

    const paymentFrom = localMidnightInDatabaseTime(from);
    const paymentToExclusive = localMidnightInDatabaseTime(toExclusive);

    const paymentDates = [paymentFrom, paymentToExclusive];

    const validInvoice = `
      h.doc_type = 'INVOICE'
      AND h.state = 'ACTIVE'
      AND h.date >= ?
      AND h.date < ?
    `;

    // Database reference = ORD.
    // ORDER is only the response/display label.
    const sourceCase = `
      CASE
        WHEN h.reference = 'JOB' THEN 'JOB'
        WHEN h.reference = 'ORD' THEN 'ORDER'
        ELSE 'DIRECT'
      END
    `;

    // 3. INVOICES + COSTS + LINKED PAYMENTS

    const cashDrawerSql = `
  SELECT
    COALESCE(SUM(
      CASE WHEN p.type = 'IN' THEN p.amount ELSE 0 END
    ), 0) AS cashIn,

    COALESCE(SUM(
      CASE WHEN p.type = 'OUT' THEN p.amount ELSE 0 END
    ), 0) AS cashOut

  FROM trn_payments p
  WHERE p.state = 1
    AND p.payment_method = 'CASH'
    AND p.created_at >= ?
    AND p.created_at < ?
`;

    const expensesSql = `
  SELECT COALESCE(SUM(e.amount), 0) AS expenses
  FROM trn_expenses e
  WHERE e.state = 'ACTIVE'
    AND e.created_at >= ?
    AND e.created_at < ?
`;

    const invoiceSql = `
      SELECT
        h.id,
        h.inv_no AS invoiceNo,
        DATE_FORMAT(h.date, '%Y-%m-%d') AS date,
        DATE_FORMAT(h.date, '%H:%i') AS time,

        CONCAT_WS(' ', c.first_name, c.last_name) AS customer,

        ${sourceCase} AS source,
        h.reference AS originalSource,
        h.reference_id AS referenceId,

        j.job_no AS jobNo,
        o.ord_no AS ordNo,

        h.settlement,
        h.credit_amount AS originalCredit,
        h.payment_state AS storedPaymentState,
        DATE_FORMAT(h.due_date, '%Y-%m-%d') AS dueDate,

        h.gross_total AS gross,
        COALESCE(h.discount, 0) AS discount,
        h.net_total AS net,

        COALESCE(costs.costOfSale, 0) AS costOfSale,

        ${invoicePaidSql("h")} AS received,
        (SELECT GROUP_CONCAT(DISTINCT p.payment_method ORDER BY p.payment_method SEPARATOR ', ')
         FROM trn_payments p WHERE ${invoicePaymentPredicate("h")} AND p.type='IN') AS paymentMethods,

        CONCAT_WS(' ', u.first_name, u.last_name) AS cashier

      FROM inv_header h

      LEFT JOIN customers c
        ON c.id = h.customer_id

      LEFT JOIN emp_master u
        ON u.id = h.user_id

      LEFT JOIN job_header j
        ON j.id = h.reference_id
        AND h.reference = 'JOB'

      LEFT JOIN ord_header o
        ON o.id = h.reference_id
        AND h.reference = 'ORD'

      LEFT JOIN (
        SELECT
          d.header_id,
          SUM(d.unit_cost * d.quantity) AS costOfSale
        FROM inv_details d
        WHERE d.state = 1
        GROUP BY d.header_id
      ) costs
        ON costs.header_id = h.id

      WHERE ${validInvoice}

      ORDER BY h.date DESC, h.id DESC
      LIMIT 10001
    `;

    // 4. DAILY SALES

    const dailySql = `
      SELECT
        DATE_FORMAT(h.date, '%Y-%m-%d') AS date,
        COUNT(*) AS invoices,
        COALESCE(SUM(h.gross_total), 0) AS gross,
        COALESCE(SUM(COALESCE(h.discount, 0)), 0) AS discounts,
        COALESCE(SUM(h.net_total), 0) AS net
      FROM inv_header h
      WHERE ${validInvoice}
      GROUP BY DATE_FORMAT(h.date, '%Y-%m-%d')
      ORDER BY date
    `;

    // 5. REVENUE BY SOURCE

    const sourceSql = `
      SELECT
        ${sourceCase} AS source,
        COUNT(*) AS invoices,
        COALESCE(SUM(h.net_total), 0) AS net
      FROM inv_header h
      WHERE ${validInvoice}
      GROUP BY ${sourceCase}
    `;

    //  ITEM TYPE SWL

    const itemTypeSql = `
  SELECT
    i.type,
    COALESCE(SUM(d.line_total), 0) AS gross,
    COALESCE(SUM(
      d.line_total *
      CASE
        WHEN h.gross_total <> 0
        THEN h.net_total / h.gross_total
        ELSE 0
      END
    ), 0) AS net
  FROM inv_header h
  INNER JOIN inv_details d
    ON d.header_id = h.id
    AND d.state = 1
  INNER JOIN mst_items i
    ON i.id = d.item_id
  WHERE ${validInvoice}
    AND i.type IN ('P', 'S')
  GROUP BY i.type
`;

    // 6. CATEGORY SALES

    const categorySql = `
      SELECT
        COALESCE(cat.name, 'Uncategorised') AS category,
        COALESCE(SUM(d.quantity), 0) AS quantity,
        COALESCE(SUM(d.line_total), 0) AS gross,

        COALESCE(
          SUM(
            d.line_total *
            CASE
              WHEN h.gross_total <> 0
              THEN h.net_total / h.gross_total
              ELSE 0
            END
          ),
          0
        ) AS net,

        COALESCE(
          SUM(d.unit_cost * d.quantity),
          0
        ) AS costOfSale

      FROM inv_header h

      INNER JOIN inv_details d
        ON d.header_id = h.id
        AND d.state = 1

      LEFT JOIN mst_items i
        ON i.id = d.item_id

      LEFT JOIN mst_category cat
        ON cat.id = i.category_id

      WHERE ${validInvoice}

      GROUP BY cat.id, cat.name
      ORDER BY net DESC
    `;

    // 7. TOP SELLING ITEMS

    const topItemsSql = `
      SELECT
        d.item_id AS itemId,
        d.item_name AS name,
        COALESCE(SUM(d.quantity), 0) AS quantity,

        COALESCE(
          SUM(
            d.line_total *
            CASE
              WHEN h.gross_total <> 0
              THEN h.net_total / h.gross_total
              ELSE 0
            END
          ),
          0
        ) AS net,

        COALESCE(
          SUM(d.unit_cost * d.quantity),
          0
        ) AS costOfSale

      FROM inv_header h

      INNER JOIN inv_details d
        ON d.header_id = h.id
        AND d.state = 1

      WHERE ${validInvoice}

      GROUP BY d.item_id, d.item_name
      ORDER BY net DESC
      LIMIT 10
    `;

    // 8. COLLECTIONS DURING THE SELECTED PERIOD
    // Each payment row is counted once by its payment date.

    const paymentsSql = `
      SELECT
        p.payment_method AS method,
        COUNT(*) AS transactions,
        COALESCE(SUM(p.amount), 0) AS amount
      FROM trn_payments p
      WHERE p.state = 1
      AND p.type = 'IN'
        AND p.reference IN ('INV', 'JOB', 'ORD')
        AND p.created_at >= ?
        AND p.created_at < ?
      GROUP BY p.payment_method
    `;

    // 9. REFUNDS

    const refundSql = `
      SELECT
        COALESCE(SUM(p.amount), 0) AS refunds
      FROM trn_payments p
      WHERE p.state = 1
        AND p.reference IN ('INV','JOB','ORD')
        AND p.type = 'OUT'
        AND p.created_at >= ?
        AND p.created_at < ?
    `;

    // 10. EXECUTE QUERIES against a single repeatable-read snapshot.
    connection = await pool.getConnection();
    await connection.query("SET TRANSACTION ISOLATION LEVEL REPEATABLE READ");
    await connection.beginTransaction();

    const [
      [invoiceRows],
      [dailyRows],
      [sourceRows],
      [categoryRows],
      [topItemRows],
      [paymentRows],
      [refundRows],
      [itemTypeRows],
      [cashDrawerRows],
      [expenseRows],
    ] = await Promise.all([
      connection.execute(invoiceSql, dates),
      connection.execute(dailySql, dates),
      connection.execute(sourceSql, dates),
      connection.execute(categorySql, dates),
      connection.execute(topItemsSql, dates),
      connection.execute(paymentsSql, paymentDates),
      connection.execute(refundSql, paymentDates),
      connection.execute(itemTypeSql, dates),
      connection.execute(cashDrawerSql, paymentDates),
      connection.execute(expensesSql, dates),
    ]);

    await connection.commit();
    connection.release();
    connection = null;

    if (invoiceRows.length > 10000) {
      return NextResponse.json(
        {
          error: "Over 10,000 invoices. Please narrow the date range.",
        },
        { status: 422 },
      );
    }

    // 11. FORMAT INVOICES

    const invoices = invoiceRows.map((r) => {
      const net = money(r.net);

      // Invoice payments + matching ORD/JOB advances.
      const { paid, balance, paymentState } = invoiceLedger(r.net, r.received);

      const paymentMethods = [
        ...new Set(
          String(r.paymentMethods ?? "")
            .split(",")
            .map((method) => method.trim())
            .filter(Boolean),
        ),
      ].join(", ");

      return {
        id: r.id,
        invoiceNo: r.invoiceNo,
        date: r.date,
        time: r.time,

        customer: r.customer || "Walk-in Customer",
        cashier: r.cashier || "—",

        source: r.source,
        originalSource: r.originalSource,
        referenceId: r.referenceId,
        jobNo: r.jobNo,
        ordNo: r.ordNo,

        settlement: r.settlement,
        dueDate: r.dueDate || null,

        gross: money(r.gross),
        discount: money(r.discount),
        net,
        costOfSale: money(r.costOfSale),

        paid,
        balance,

        paymentMethods: paymentMethods || "—",

        paymentState,
        storedPaymentState: r.storedPaymentState,
        paymentStateMismatch: paymentState !== r.storedPaymentState,
        originalCredit: money(r.originalCredit),
      };
    });

    // 12. SUMMARY TOTALS

    const totals = invoices.reduce(
      (a, r) => {
        a.grossSales += r.gross;
        a.discounts += r.discount;
        a.netInvoiced += r.net;
        a.costOfSale += r.costOfSale;
        a.outstanding += r.balance;
        a.receivedOnPeriodInvoices += r.paid;

        if (r.settlement === "CREDIT") {
          a.creditInvoices++;
          a.creditIssued += r.originalCredit;
        }

        return a;
      },
      {
        grossSales: 0,
        discounts: 0,
        netInvoiced: 0,
        costOfSale: 0,
        outstanding: 0,
        receivedOnPeriodInvoices: 0,
        creditInvoices: 0,
        creditIssued: 0,
      },
    );

    const costByDay = invoices.reduce((map, r) => {
      map[r.date] = (map[r.date] || 0) + r.costOfSale;
      return map;
    }, {});

    // 13. PROFIT CALCULATION
    // Preserves your existing refund/expense calculation.

    const refunds = amount(refundRows[0]?.refunds);

    // All expense methods affect profit, by expense date.
    const expenses = amount(expenseRows[0]?.expenses);

    const revenueRefunds = amount(refundRows[0]?.revenueRefunds);
    const revenue = totals.netInvoiced - revenueRefunds;
    const profit = revenue - totals.costOfSale - expenses;

    // Only physical cash movements affect this card, by payment date.
    const cashIn = amount(cashDrawerRows[0]?.cashIn);
    const cashOut = amount(cashDrawerRows[0]?.cashOut);
    const cashDrawerMovement = cashIn - cashOut;

    // 14. SOURCE BREAKDOWN
    // ORDER remains the frontend key; DB matching uses ORD.

    const bySource = {
      DIRECT: 0,
      JOB: 0,
      ORDER: 0,
    };

    for (const row of sourceRows) {
      bySource[row.source] = money(row.net);
    }

    // 15. PAYMENT BREAKDOWN

    const payments = {
      CASH: 0,
      CARD: 0,
      BANK: 0,
    };

    for (const row of paymentRows) {
      payments[row.method] = money(row.amount);
    }

    const totalCollected = Object.values(payments).reduce(
      (sum, value) => sum + value,
      0,
    );

    // 16. JSON RESPONSE

    return NextResponse.json(
      {
        range: {
          from,
          to,
        },

        summary: {
          invoiceCount: invoices.length,
          grossSales: money(totals.grossSales),
          discounts: money(totals.discounts),
          netInvoiced: money(totals.netInvoiced),

          refunds: money(refunds),
          revenueRefunds: money(revenueRefunds),
          revenue: money(revenue),
          costOfSale: money(totals.costOfSale),

          expenses: money(expenses),
          cashIn: money(cashIn),
          cashOut: money(cashOut),
          cashDrawerMovement: money(cashDrawerMovement),
          profit: money(profit),
          profitMargin: revenue ? money((profit / revenue) * 100) : 0,

          avgNetInvoice: invoices.length
            ? money(totals.netInvoiced / invoices.length)
            : 0,

          outstanding: money(totals.outstanding),
          paymentStateMismatches: invoices.filter(r => r.paymentStateMismatch).length,
          receivedOnPeriodInvoices: money(totals.receivedOnPeriodInvoices),

          creditInvoices: totals.creditInvoices,
          creditIssued: money(totals.creditIssued),
          totalCollected: money(totalCollected),

          productSalesBeforeDiscount: money(
            itemTypeRows.find((row) => row.type === "P")?.gross,
          ),
          productSales: money(
            itemTypeRows.find((row) => row.type === "P")?.net,
          ),
          serviceRevenueBeforeDiscount: money(
            itemTypeRows.find((row) => row.type === "S")?.gross,
          ),
          serviceRevenue: money(
            itemTypeRows.find((row) => row.type === "S")?.net,
          ),
        },

        bySource,
        payments,

        dailySales: dailyRows.map((r) => ({
          date: r.date,
          invoices: Number(r.invoices),

          gross: money(r.gross),
          discounts: money(r.discounts),
          net: money(r.net),

          costOfSale: money(costByDay[r.date] || 0),

          grossProfitBeforeRefunds: money(
            amount(r.net) - (costByDay[r.date] || 0),
          ),
        })),

        categories: categoryRows.map((r) => ({
          category: r.category,
          quantity: Number(r.quantity),
          gross: money(r.gross),
          net: money(r.net),
          costOfSale: money(r.costOfSale),
        })),

        topItems: topItemRows.map((r) => ({
          itemId: r.itemId,
          name: r.name,
          quantity: Number(r.quantity),
          net: money(r.net),
          costOfSale: money(r.costOfSale),
        })),

        invoices,

        notes: [
          "Revenue = issued invoice net sales minus refunds linked to active invoices during the selected period. Refunds of unbilled advances and void invoices are cash movements, not additional sales reductions.",
          "Profit = revenue minus invoice item costs and active business expenses.",
          "Refunds do not reverse item costs without a linked sales-return record.",
          "Invoice balances and payment status are current, including all active payments and matching advances, even after the selected report end.",
          "Source advances are matched using both inv_header.reference and inv_header.reference_id.",
          "Collections use payment dates and may include unbilled job or order advances. Credit issued is the original credit at invoice creation.",
          "Converted quotation invoices are included in Direct revenue.",
          "Orders are recognised as revenue when their invoices are issued.",
          "Category reports use current item categories and proportionally allocated invoice discounts.",
        ],
      },
      {
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  } catch (error) {
    if (connection) {
      try { await connection.rollback(); } catch (rollbackError) { console.error("Report rollback failed", rollbackError); }
    }
    console.error("GET /api/admin/reports/sales failed:", error);

    return NextResponse.json(
      {
        error: "Unable to load sales report. Check server logs.",
      },
      { status: 500 },
    );
  } finally {
    connection?.release();
  }
}
