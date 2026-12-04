"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { AlertTriangle } from "lucide-react";
import Button from "@/components/button/Button";

export default function SettingsError({message}) {
  const router = useRouter();
  useEffect(() => { toast.error(message,{toastId:"settings-load-error"}); },[message]);
  return <section className="bg-white rounded-xl border border-gray-200 p-4 flex flex-col gap-3">
    <h2 className="font-bold flex items-center gap-2"><AlertTriangle size={20}/> Settings</h2>
    <p className="text-sm text-red-600" role="alert">{message}</p>
    <Button name="Try Again" click={()=>router.refresh()}/>
  </section>;
}
