import { query } from "@/lib/db";
import { invoiceLedger } from "@/features/payments/invoiceLedger";

export const load_per_invoice = async (invoiceId) => {
  if (!invoiceId) {
    return {
      success: false,
      message: `Invalid Invoice Id !`,
    };
  }
  try {
    const invHeaderSql = `SELECT it.* , CONCAT(ct.first_name, " ", ct.last_name) AS customerName , ct.phone, ct.phone_alt, CONCAT_WS(' ',em.first_name,em.last_name) AS cashierName FROM inv_header it 
    INNER JOIN customers ct ON ct.id = it.customer_id LEFT JOIN emp_master em ON em.id=it.user_id WHERE it.id=?`;
    const invHeaderRes = await query(invHeaderSql, [invoiceId]);
    if (!invHeaderRes || invHeaderRes.length === 0) {
      return {
        success: false,
        message: `No Invoice Found !`,
      };
    }
    const header_id = invHeaderRes[0]?.id;
    const source = invHeaderRes[0];
    const linked = ["JOB","ORD"].includes(source.reference) && source.reference_id;

    const invItemsSql = `SELECT item_id, item_name, unit_selling, quantity, line_total, warranty_id, warranty_name, note FROM inv_details WHERE header_id = ? AND state=1`;
    const invDetailsRes = await query(invItemsSql, [header_id]);
    if (!invDetailsRes || invDetailsRes.length === 0) {
      return {
        success: false,
        message: `No Invoice Details Found !`,
      };
    }

    const invItemSerials = `SELECT item_id,serial FROM stock_items_serials WHERE reference=? AND reference_id=?`;
    const invItemSerialsRes = await query(invItemSerials, [linked ? source.reference : `INV`, linked ? source.reference_id : header_id]);

    const details = invDetailsRes.map((item) => {
      const serials = invItemSerialsRes
        .filter((s) => s.item_id === item.item_id)
        .map((s) => s.serial);

      return {
        ...item,
        serial: serials.length > 0,
        serials,
      };
    });

    const paymentConditions = linked ? `OR (reference=? AND reference_id=?)` : ``;
    const paymentValues = linked ? ['INV',header_id,source.reference,source.reference_id] : ['INV',header_id];
    const invPaymentsSql = `SELECT reference AS doc, payment_method, type, CASE WHEN type='IN' THEN amount ELSE -amount END AS amount FROM trn_payments WHERE ((reference=? AND reference_id=?) ${paymentConditions}) AND state=1 ORDER BY created_at,id`;
    const resInvPayments = await query(invPaymentsSql, paymentValues);

    const ledger = source.doc_type==='INVOICE' && source.state==='ACTIVE'
      ? invoiceLedger(source.net_total, resInvPayments.reduce((sum,p)=>sum+Number(p.amount),0))
      : null;

    return {
      success: true,
      data: {
        header: invHeaderRes[0],
        details: details,
        payments: resInvPayments,
        ledger,
      },
    };
  } catch (err) {
    console.log(`Error Loading Invoice ${invoiceId} !`, err);
    return [];
  }
};
