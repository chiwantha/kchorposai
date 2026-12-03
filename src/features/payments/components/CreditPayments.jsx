"use client";
import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { Banknote } from "lucide-react";
import FlexTable from "@/components/table/FlexTable";
import Modal from "@/components/modal/Modal";
import TableActionBtn from "@/components/button/TableActionBtn";
import Button from "@/components/button/Button";
import NextInput from "@/components/form/nextinput/NextInput";
import NextDropdown from "@/components/form/nextinput/NextDropdown";

const money = n => Number(n).toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:4});
const methods = ["CASH","CARD","BANK"].map(value=>({value,label:value}));
const columns = [
  {header:"Invoice No.",data_name:"inv_no",data_className:"font-medium"},
  {header:"Date",data_name:"date",className:"md:table-cell hidden"},
  {header:"Customer",data_name:"customer"},
  {header:"Phone",data_name:"phone",className:"lg:table-cell hidden"},
  {header:"Due Date",data_name:"due_date",className:"md:table-cell hidden"},
  {header:"Total",data_name:"net_total",type:"money"},
  {header:"Paid",data_name:"paid",type:"money",data_className:"text-green-600"},
  {header:"Balance",data_name:"balance",type:"money",data_className:"text-red-500 font-semibold"},
  {header:"State",data_name:"payment_state"},
  {header:"Action",data_name:"action"},
];
function PaymentForm({row,onClose,onBusy}) {
  const router=useRouter();
  const [form,setForm]=useState({amount:"",paymentMethod:"CASH",cardType:"",cardDigits:"",receiptNo:"",note:""});
  const [pending,setPending]=useState(false);
  const saving=useRef(false), requestId=useRef(null);
  const field=(key,value)=>{setForm(prev=>({...prev,[key]:value})); requestId.current=null;};
  const save=async()=>{
    if(saving.current)return;
    if(!/^\d{1,6}(\.\d{1,4})?$/.test(form.amount)||Number(form.amount)<=0||Number(form.amount)>Number(row.balance)){toast.error("Enter a valid amount within the balance");return;}
    if(!['CASH','CARD','BANK'].includes(form.paymentMethod)){toast.error('Select a payment method');return;}
    if(form.paymentMethod==='CARD'&&(!form.cardType||!/^\d{4}$/.test(form.cardDigits))){toast.error("Enter card details");return;}
    if(form.paymentMethod==='BANK'&&!String(form.receiptNo??'').trim()){toast.error("Enter bank reference");return;}
    saving.current=true;setPending(true);onBusy(true);
    try {
      requestId.current ||= globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;
      const res=await fetch('/api/pos/payments',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...form,invoiceId:row.id,requestId:requestId.current})});
      const data=await res.json();if(!res.ok)throw new Error(data.error||'Payment failed');
      toast.success(`Payment saved. Balance Rs. ${money(data.balance)}`);onClose();router.refresh();
    }catch(e){toast.error(e.message);router.refresh();}finally{saving.current=false;setPending(false);onBusy(false);}
  };
  return <div className="flex flex-col gap-4">
    <div className="grid grid-cols-2 gap-3 bg-gray-100 p-4 rounded-xl">
      <div>Invoice <div className="font-semibold">{row.inv_no}</div></div><div>Customer <div className="font-semibold">{row.customer}</div></div>
      <div>Total <div className="font-semibold">Rs. {money(row.net_total)}</div></div><div>Paid <div className="font-semibold text-green-600">Rs. {money(row.paid)}</div></div>
      <div>Balance <div className="font-semibold text-red-500">Rs. {money(row.balance)}</div></div><div>After payment <div className="font-semibold">Rs. {money(Math.max(0,Number(row.balance)-(Number(form.amount)||0)))}</div></div>
    </div>
    <NextInput label="Amount" name="amount" value={form.amount} onChange={e=>field('amount',e.target.value)} disabled={pending} required/>
    <Button name="Pay full balance" bg="bg-gray-200 hover:bg-gray-300 text-gray-700" click={()=>field('amount',String(row.balance))} disabled={pending}/>
    <NextDropdown label="Payment Method" items={methods} defaultValue={form.paymentMethod} onChange={v=>field('paymentMethod',v)} disabled={pending} required/>
    {form.paymentMethod==='CARD'&&<div className="grid grid-cols-2 gap-3"><NextDropdown label="Card Type" items={[{value:'VISA',label:'VISA'},{value:'MASTER',label:'MASTER'}]} defaultValue={form.cardType} onChange={v=>field('cardType',v)} disabled={pending}/><NextInput label="Last Four Digits" max={4} value={form.cardDigits} onChange={e=>field('cardDigits',e.target.value)} disabled={pending}/></div>}
    {form.paymentMethod==='BANK'&&<NextInput label="Bank Reference" max={100} value={form.receiptNo} onChange={e=>field('receiptNo',e.target.value)} disabled={pending}/>}
    <NextInput label="Note" textarea value={form.note} onChange={e=>field('note',e.target.value)} disabled={pending}/>
    <div className="flex justify-end gap-2"><Button name="Cancel" bg="bg-gray-200 hover:bg-gray-300 text-gray-700" click={onClose} disabled={pending}/><Button name={pending?'Saving ...':'Save Payment'} click={save} disabled={pending}/></div>
  </div>;
}
export default function CreditPayments({rows,initialInvoiceId}) {
  const initialRow=rows.find(row=>String(row.id)===String(initialInvoiceId));
  const [selectedId,setSelectedId]=useState(initialRow?.id ?? null),[open,setOpen]=useState(Boolean(initialRow)),[busy,setBusy]=useState(false);
  const selected=rows.find(row=>row.id===selectedId);
  const cells=Object.fromEntries(rows.map(row=>[row.id,{payment_state:<span className={`py-2 px-4 text-xs font-bold rounded-xl border ${row.payment_state==='PARTIAL'?'border-amber-300 bg-amber-100 text-amber-700':'border-red-300 bg-red-100 text-red-600'}`}>{row.payment_state}</span>,action:<TableActionBtn icon={<Banknote/>} bg="bg-green-500 text-white hover:bg-green-600" disabled={Number(row.balance)<=0} click={()=>{setSelectedId(row.id);setOpen(true);}}/>}]));
  return <div className="flex flex-col gap-4"><Modal open={open && Boolean(selected)} setOpen={v=>{if(!busy)setOpen(v);}} title="Receive Credit Payment" size="lg" form={selected&&<PaymentForm key={`${selected.id}-${open}`} row={selected} onClose={()=>setOpen(false)} onBusy={setBusy}/>}/><FlexTable colunms={columns} rows={rows} cells={cells} searchkeys={['inv_no','customer','phone','payment_state']} tablename="Outstanding Credit Invoices" report={true} emptyMessage="No outstanding credit invoices" sum={[{column:'balance',className:'bg-red-400 text-white'}]}/></div>;
}
