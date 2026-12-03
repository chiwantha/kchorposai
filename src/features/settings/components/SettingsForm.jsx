"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { Settings, Trash2, Building2, Truck, AlertTriangle } from "lucide-react";
import Button from "@/components/button/Button";
import NextInput from "@/components/form/nextinput/NextInput";
import Modal from "@/components/modal/Modal";
import { COMPANY_FIELDS } from "@/constant/Company";

export default function SettingsForm({company,canReset}) {
  const [form,setForm] = useState(company);
  const [open,setOpen] = useState(false);
  const [confirmation,setConfirmation] = useState('');
  const [password,setPassword] = useState('');
  const [pending,setPending] = useState(false);
  const saving = useRef(false);
  const router = useRouter();
  const change = (key,value)=>setForm(previous=>({...previous,[key]:value}));
  const close = ()=>{ if(saving.current)return; setOpen(false);setConfirmation('');setPassword(''); };
  const request = async (url,method,body)=>{
    if(saving.current)return false;
    saving.current=true;setPending(true);
    try {
      const response = await fetch(url,{method,headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
      const data=await response.json();
      if(!response.ok)throw new Error(data.error||'Operation failed');
      return data;
    } catch(error) { toast.error(error.message);return false; }
    finally { saving.current=false;setPending(false); }
  };
  const save = async e=>{
    e.preventDefault();
    const result=await request('/api/admin/settings','PUT',form);
    if(result){toast.success('Company settings saved !');router.refresh();}
  };
  const reset = async e=>{
    e.preventDefault();
    if(confirmation!=='RESET'||!password)return;
    const result=await request('/api/admin/settings/reset','POST',{confirmation,password});
    if(result){close();toast.success('Database cleared !');router.refresh();}
  };
  const fields = list=>list.map(([key,,label,max,multiline])=><NextInput key={key} id={key} label={label} value={form[key]??''} max={max} textarea={!!multiline} textareaRows={2} required={key==='name'} disabled={pending} onChange={e=>change(key,e.target.value)} className={multiline?'sm:col-span-2':''}/>);
  return <div className="flex flex-col gap-4">
    <div className="flex items-center gap-2 text-xl font-bold"><Settings size={22}/> Settings</div>
    <form onSubmit={save} className="flex flex-col gap-4">
      <section className="bg-white rounded-xl border border-gray-200 p-4 flex flex-col gap-4">
        <h2 className="font-bold flex items-center gap-2"><Building2 size={20}/> Company Details</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">{fields(COMPANY_FIELDS.filter(([key])=>!key.startsWith('waybill')&&!key.startsWith('warrantyPolicy')))}</div>
        <p className="text-xs text-gray-500">Logo: use a file path such as /app/kchord.png. Put the image in the public folder.</p>
        <h3 className="font-semibold">Warranty Policies</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">{fields(COMPANY_FIELDS.filter(([key])=>key.startsWith('warrantyPolicy')))}</div>
      </section>
      <section className="bg-white rounded-xl border border-gray-200 p-4 flex flex-col gap-4">
        <h2 className="font-bold flex items-center gap-2"><Truck size={20}/> Waybill Details</h2>
        <p className="text-sm text-gray-500">Separate sender details for printed waybills and courier submissions. Leave an override blank to use the company details.</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">{fields(COMPANY_FIELDS.filter(([key])=>key.startsWith('waybill')))}</div>
        <div className="flex justify-end"><Button name={pending?'Saving ...':'Save Settings'} type="submit" disabled={pending}/></div>
      </section>
    </form>
    <section className="bg-white rounded-xl border border-red-200 p-4 flex flex-col gap-3">
      <h2 className="font-bold text-red-600 flex items-center gap-2"><Trash2 size={20}/> Reset Database</h2>
      <p className="text-sm text-gray-600">Permanently clear all business records, stock, master data, transactions and other staff accounts. Company/waybill settings and the current Root login are retained. Back up the database and close other POS sessions before resetting. External courier records and files are not deleted.</p>
      {!canReset&&<p className="text-sm text-gray-500">Only the Root administrator can perform this operation.</p>}
      <Button name="Clear Entire Database" bg="bg-red-500 hover:bg-red-600 text-white" click={()=>setOpen(true)} disabled={!canReset||pending}/>
    </section>
    <Modal open={open} setOpen={value=>{if(!value)close();}} title="Confirm Database Reset" form={<form className="flex flex-col gap-4" onSubmit={reset}>
      <div className="flex gap-2 rounded-xl bg-red-50 text-red-700 p-3"><AlertTriangle className="shrink-0"/> This cannot be undone. Make a backup before continuing.</div>
      <NextInput label="Type RESET to confirm" value={confirmation} onChange={e=>setConfirmation(e.target.value)} required disabled={pending}/>
      <NextInput label="Root Password" type="password" value={password} onChange={e=>setPassword(e.target.value)} required disabled={pending}/>
      <div className="flex justify-end gap-2"><Button name="Cancel" click={close} disabled={pending} bg="bg-gray-200 hover:bg-gray-300 text-gray-700"/><Button name={pending?'Clearing ...':'Clear Database'} type="submit" disabled={pending||confirmation!=='RESET'||!password} bg="bg-red-500 hover:bg-red-600 text-white"/></div>
    </form>}/>
  </div>;
}
