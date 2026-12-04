"use client";
import { useEffect } from "react";
import { toast } from "react-toastify";
import { AlertTriangle } from "lucide-react";
import Button from "@/components/button/Button";
export default function PageError({error,reset}) {
  useEffect(()=>{ console.error("Page error:",error); toast.error("Unable to load this page. Please try again.",{toastId:"page-error"}); },[error]);
  return <section className="bg-white rounded-xl border border-gray-200 p-4 flex flex-col gap-3" role="alert">
    <h2 className="font-bold flex items-center gap-2"><AlertTriangle size={20}/> Unable to load this page</h2>
    <p className="text-sm text-gray-600">Check your connection and try again.</p>
    <Button name="Try Again" click={()=>reset()}/>
  </section>;
}
