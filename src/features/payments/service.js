import pool from "@/lib/db";
import { AppError } from "@/lib/error-handling";
import { getOutstandingInvoices, getInvoicePaymentTotal } from "./repository";
import { moneyUnits as units, invoiceLedger } from "./invoiceLedger";

export const loadOutstandingInvoices = () => getOutstandingInvoices();

// Four decimal places match the database. All comparisons use integer units.
export async function createCreditPayment(data) {
  const { invoiceId, amount, paymentMethod, cardType, cardDigits, receiptNo, note, requestId } = data;
  if (!Number.isSafeInteger(Number(invoiceId)) || Number(invoiceId)<=0 || !/^\d{1,6}(\.\d{1,4})?$/.test(String(amount)) || units(amount)<=0 || !["CASH","CARD","BANK"].includes(paymentMethod) || !/^[\w-]{16,64}$/.test(String(requestId))) throw new AppError("Invalid payment details",400);
  if (paymentMethod === "CARD" && (!['VISA','MASTER'].includes(cardType) || !/^\d{4}$/.test(String(cardDigits)))) throw new AppError("Enter card type and last four digits",400);
  if (paymentMethod === "BANK" && (!String(receiptNo ?? '').trim() || String(receiptNo).length>100)) throw new AppError("Enter bank reference",400);
  const db = await pool.getConnection();
  try {
    await db.beginTransaction();
    const [[h]] = await db.execute("SELECT * FROM inv_header WHERE id=? FOR UPDATE",[invoiceId]);
    if (!h || h.doc_type!=="INVOICE" || h.state!=="ACTIVE" || h.settlement!=="CREDIT") throw new AppError("Credit invoice not found",404);
    const [[existing]] = await db.execute("SELECT id,reference,reference_id AS reference_id,amount,payment_method FROM trn_payments WHERE request_key=?",[requestId]);
    const paid = units(await getInvoicePaymentTotal(invoiceId,db));
    const balance = units(h.net_total)-paid;
    if (existing) {
      if (existing.reference!=="INV" || Number(existing.reference_id)!==Number(invoiceId) || units(existing.amount)!==units(amount) || existing.payment_method!==paymentMethod) throw new AppError("Payment request already used",409);
      await db.commit();
      return { success:true, paymentId:existing.id, balance:Math.max(0,balance)/10000, paymentState:invoiceLedger(h.net_total,paid/10000).paymentState };
    }
    if (!['UNPAID','PARTIAL'].includes(h.payment_state) || balance<=0 || units(amount)>balance) throw new AppError("Payment exceeds current outstanding balance or invoice is already paid",409);
    const remaining = balance-units(amount);
    const paymentState = remaining===0?'PAID':'PARTIAL';
    const [result] = await db.execute(`INSERT INTO trn_payments (reference,reference_id,type,payment_method,amount,card_type,card_digits,receipt_no,note,request_key) VALUES ('INV',?,'IN',?,?,?,?,?,?,?)`,[invoiceId,paymentMethod,amount,paymentMethod==='CARD'?cardType:null,paymentMethod==='CARD'?cardDigits:null,paymentMethod==='BANK'?receiptNo:null,String(note||`Credit payment for ${h.inv_no}`).slice(0,2000),requestId]);
    await db.execute("UPDATE inv_header SET payment_state=? WHERE id=?",[paymentState,invoiceId]);
    await db.commit();
    return { success:true,paymentId:result.insertId,balance:remaining/10000,paymentState };
  } catch(error) { await db.rollback(); throw error; } finally { db.release(); }
}
