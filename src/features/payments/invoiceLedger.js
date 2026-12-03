// Single definition of a live invoice ledger. The invoice header's credit_amount
// is the original credit issued, not a mutable outstanding balance.
// Aliases are supplied only by repository code, never request data.
export function invoicePaymentPredicate(alias) {
  if (!/^[a-z][a-z0-9_]*$/i.test(alias)) throw new Error('Invalid SQL alias');
  return `p.state=1 AND ((p.reference='INV' AND p.reference_id=${alias}.id)
    OR (${alias}.reference IN ('JOB','ORD') AND p.reference=${alias}.reference AND p.reference_id=${alias}.reference_id))`;
}
export function invoicePaidSql(alias) {
  return `COALESCE((SELECT SUM(CASE WHEN p.type='IN' THEN p.amount ELSE -p.amount END)
    FROM trn_payments p WHERE ${invoicePaymentPredicate(alias)}),0)`;
}
export function invoiceBalanceSql(alias) {
  return `GREATEST(${alias}.net_total-${invoicePaidSql(alias)},0)`;
}
export function invoiceStatusSql(alias) {
  const paid=invoicePaidSql(alias);
  return `CASE WHEN ${alias}.state='VOID' THEN 'VOID' WHEN ${alias}.state='DRAFT' THEN 'DRAFT'
    WHEN ${alias}.doc_type<>'INVOICE' THEN 'QUOTATION'
    WHEN ${paid}>=${alias}.net_total THEN 'PAID' WHEN ${paid}>0 THEN 'PARTIAL' ELSE 'UNPAID' END`;
}
// DECIMAL(10,4) monetary precision, avoiding binary floating-point comparisons.
export const moneyUnits = value => Math.round(Number(value ?? 0)*10000);
export function invoiceLedger(total, paid) {
  const totalUnits=moneyUnits(total), paidUnits=moneyUnits(paid);
  if (!Number.isSafeInteger(totalUnits) || !Number.isSafeInteger(paidUnits) || totalUnits<0) throw new Error('Invalid invoice ledger');
  const balanceUnits=Math.max(0,totalUnits-paidUnits);
  return {paid:paidUnits/10000,balance:balanceUnits/10000,
    paymentState:balanceUnits===0?'PAID':paidUnits>0?'PARTIAL':'UNPAID'};
}
