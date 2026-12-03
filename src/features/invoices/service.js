import { AppError } from "@/lib/error-handling";
import { generateDocNo } from "@/lib/utils";
import { validateInvItems } from "./validation";
import { invoiceTempaltes } from "./constant";
import { sendSms } from "../sms/service";
import pool from "@/lib/db";
import { insertCustomer } from "../customer/repository";
import {
  PAYMENT_METHOD,
  PAYMENT_STATUS,
  PAYMENT_TYPE,
  SETTLEMENT_STATUS,
} from "../payments/constant";
import {
  getRptInvoiceList,
  insertInvoiceHeader,
  insertInvoiceItems,
} from "./repository";
import { resolveSaleItem, consumeSaleItem } from "../inventory/stock/bom";
import { updateSerial } from "../inventory/serial/repository";
import { updatejobHeaderInvoiceData } from "../jobs/repository";
import { updateOrderHeaderInvoiceData } from "../orders/repository";
import { insertPayment } from "../payments/repository";

export const loadRptInvoiceList = async (body) => {
  try {
    const { RptInvList } = await getRptInvoiceList(body);

    return RptInvList;
  } catch (err) {
    console.error(err);
    throw err;
  }
};

export const createInvoice = async (body) => {
  const connection = await pool.getConnection();
  try {
    const invNo = generateDocNo("INV");
    const { customerData, header, paymentData, items: invItems = [] } = body;
    if (header.reference === "QUOTATION") header.reference = "QUT";

    if (!["INVOICE","QUOTATION"].includes(header.docType) || !["DIRECT","JOB","ORD","QUT"].includes(header.reference) || (header.docType==="QUOTATION" && header.reference!=="DIRECT")) throw new AppError("Invalid invoice document type or reference",400);
    let linkedCustomerId=null;
    let balance = Number(header.balance);
    const netTotal = Number(header.netTotal);

    // make payment state
    let paymentState;
    // get cash received for inv header
    const cashReceived =
      paymentData.paymentMethod === PAYMENT_METHOD.CASH
        ? (paymentData.payments?.[0]?.cashReceived ?? null)
        : null;
    // get cash change due for inv header
    const cashChangeDue =
      paymentData.paymentMethod === PAYMENT_METHOD.CASH
        ? (paymentData.payments?.[0]?.changeDue ?? null)
        : null;
    // formalt settlement
    const settlemtFormat =
      paymentData.settlement === SETTLEMENT_STATUS.FULL
        ? "IMMEDIATE"
        : "CREDIT";
    // check can deduct stock
    // CHECK CAN DEDUCT STOCK
    const shouldDeductStock =
      header.docType === "INVOICE" && ["DIRECT", "QUT"].includes(header.reference);

    if (invItems.length > 0) {
      validateInvItems(invItems, header.docType);
    }

    await connection.beginTransaction();
    if (header.reference === "QUT") {
      const [[quote]] = await connection.execute("SELECT id,customer_id FROM inv_header WHERE id=? AND doc_type='QUOTATION' AND state='ACTIVE' FOR UPDATE",[header.referenceId]);
      if (!quote) throw new AppError("Quotation unavailable",404);
      linkedCustomerId=quote.customer_id;
      const [[converted]] = await connection.execute("SELECT id FROM inv_header WHERE reference='QUT' AND reference_id=? AND doc_type='INVOICE' AND state='ACTIVE' LIMIT 1",[header.referenceId]);
      if (converted) throw new AppError("Quotation already invoiced",409);
    }
    if (!Number.isFinite(netTotal) || netTotal<0) throw new AppError("Invalid invoice total",400);
    let linkedItems = null;
    let advance = 0;
    if (["JOB", "ORD"].includes(header.reference)) {
      const table = header.reference === "JOB" ? "job" : "ord";
      const [[source]] = await connection.execute(`SELECT * FROM ${table}_header WHERE id=? FOR UPDATE`, [header.referenceId]);
      if (!source || source.invoice_id || [3,4].includes(Number(source.state)) || (header.reference === "JOB" && Number(source.state)!==2)) throw new AppError("Source document is unavailable or already invoiced", 409);
      linkedCustomerId=source.customer_id;
      [linkedItems] = await connection.execute(`SELECT item_id, quantity, unit_cost FROM ${table}_items WHERE header_id=? AND state=1`, [header.referenceId]);
      const totals = rows => rows.reduce((m,r) => { const id=Number(r.itemId ?? r.item_id); m[id]=(m[id]||0)+Number(r.quantity); return m; },{});
      if (JSON.stringify(totals(linkedItems)) !== JSON.stringify(totals(invItems))) throw new AppError("Invoice items must match the reserved document", 400);
      const [[paid]] = await connection.execute("SELECT COALESCE(SUM(CASE WHEN type='IN' THEN amount ELSE -amount END),0) AS amount FROM trn_payments WHERE reference=? AND reference_id=? AND state=1", [header.reference,header.referenceId]);
      advance = Number(paid.amount);
    }
    const money = value => Math.round(Number(value)*10000);
    const paymentRows = paymentData.payments ?? [];
    const received = paymentRows.reduce((sum,p) => { if (!Number.isFinite(Number(p.amount)) || Number(p.amount)<=0 || !["CASH","CARD","BANK"].includes(p.method)) throw new AppError("Invalid payment",400); return sum+money(p.amount); },0);
    const outstanding = money(netTotal)-money(advance)-received;
    if (!Number.isFinite(netTotal) || netTotal<0 || (header.docType === "INVOICE" && (outstanding<0 || (settlemtFormat === "IMMEDIATE" && outstanding!==0)))) throw new AppError("Payment does not match invoice total",400);
    balance = header.docType === "INVOICE" ? outstanding/10000 : 0;
    paymentState = header.docType !== "INVOICE" ? PAYMENT_STATUS.UNPAID : outstanding===0 ? PAYMENT_STATUS.PAID : outstanding===money(netTotal) ? PAYMENT_STATUS.UNPAID : PAYMENT_STATUS.PARTIAL;

    // HANDLE CUSTOMER
    if (linkedCustomerId!==null && (Number(customerData.customerState)!==0 || Number(customerData.customerId)!==Number(linkedCustomerId))) throw new AppError("Customer must match the linked document",400);
    let customerIdUse;
    if (customerData.customerState == `1`) {
      const { customerId } = await insertCustomer(
        {
          firstName: customerData.firstName,
          lastName: customerData.lastName,
          phone: customerData.phone,
          phoneAlt: customerData.phoneAlt,
          email: customerData.email,
          city: customerData.city,
          province: customerData.province,
          address: customerData.address,
        },
        connection,
      );
      customerIdUse = customerId;
    } else {
      customerIdUse = customerData.customerId;
    }

    // INSERT HEADER
    const { headerId } = await insertInvoiceHeader(
      {
        invNo: invNo,
        docType: header.docType,
        customerId: customerIdUse,
        reference: header.reference,
        referenceId: header.referenceId || null,
        grossTotal: header.grossTotal,
        deliveryCharges: header.deliveryCharges,
        discount: header.discount,
        netTotal: header.netTotal,
        settlement: settlemtFormat,
        creditAmount: balance,
        dueDate: paymentData.dueDate || null,
        paymentState: paymentState,
        quoteExpiryDate: header.quoteExpiryDate || null,
        received: cashReceived,
        changeDue: cashChangeDue,
        note: header.note || null,
        userId: header.userId,
      },
      connection,
    );

    // INSERT PAYMENTS
    if (header.docType === "INVOICE") {
      const payments = paymentData?.payments ?? [];

      for (const payment of payments) {
        await insertPayment(
          {
            reference: "INV",
            referenceId: headerId,
            type: PAYMENT_TYPE.IN,
            paymentMethod: payment.method,
            amount: payment.amount,
            cardType: payment.cardType || null,
            cardDigits: payment.cardDigits || null,
            receiptNo: payment.receiptNo || null,
            note: `Payment For ${invNo}`,
          },
          connection,
        );
      }
    }

    // HANDLE INVOICE ITEMS
    if (invItems.length > 0) {
      for (const item of invItems) {
          const resolved = linkedItems ? null : await resolveSaleItem(item, connection);
        // INSERT INVOICE ITEMS
        await insertInvoiceItems(
          {
            headerId,
            itemId: item.itemId,
            itemName: item.itemName,
            unitCost: linkedItems ? linkedItems.find(r => Number(r.item_id) === Number(item.itemId)).unit_cost : resolved.cost,
            unitSelling: item.selling,
            quantity: item.quantity,
            lineTotal: item.lineTotal,
            warrantyId: item.warrantyId,
            warrantyName: item.warrantyName,
            warrantyEndDate: item.warrantyEndDate,
            note: item.note || null,
          },
          connection,
        );
        // RECORD DATA
        if (shouldDeductStock) {
          // UPDATE STOCK
          await consumeSaleItem(resolved, "INV", headerId, connection);
          // HANDLE SERIAL
          if (resolved?.serial) {
          if (!Array.isArray(item.serials) || item.serials.length !== Number(item.quantity) || new Set(item.serials).size !== item.serials.length) throw new AppError("Invalid serial selection", 400);
            const serials = item.serials;
            for (const serial of serials) {
              await updateSerial(
                {
                  type: 0,
                  reference: "INV",
                  referenceId: headerId,
                  serialNo: serial,
                  itemId: item.itemId,
                },
                connection,
              );
            }
          }
          // LOG STOCK MOVEMENTS

        }
      }
    } else {
      throw new AppError(`Failed to Find Items !`, 404);
    }

    if (header.docType === "INVOICE" && header.reference == "JOB") {
      if (!header.referenceId) {
        throw new AppError(`Job Id Not Found !`, 404);
      }
      await updatejobHeaderInvoiceData(
        {
          discount: header.discount,
          paymentState,
          invHeaderId: headerId,
          jobState: 3,
          jobId: header.referenceId,
        },
        connection,
      );
    } else if (header.docType === "INVOICE" && header.reference == "ORD") {
      if (!header.referenceId) {
        throw new AppError(`Order Id Not Found !`, 404);
      }
      await updateOrderHeaderInvoiceData(
        {
          discount: header.discount,
          paymentState,
          invHeaderId: headerId,
          ordId: header.referenceId,
        },
        connection,
      );
    }

    await connection.commit();

    // SEND SMS
    try {
      const result = await sendSms(
        customerData.phone,
        invoiceTempaltes.THANKYOU({
          customerName: customerData.firstName + " " + customerData.lastName,
          docType: header.docType,
          paymentMethod: paymentData.paymentMethod,
          creditAmount: paymentData.creditAmount,
        }),
      );

      if (!result.success) {
        console.error(result.message);
      }
    } catch (smsError) {
      console.error("SMS Failed:", smsError);
    }

    return { success: true, invoice_no: headerId, status: 200 };
  } catch (err) {
    await connection.rollback();
    console.error(err);
    throw err;
  } finally {
    connection.release();
  }
};
