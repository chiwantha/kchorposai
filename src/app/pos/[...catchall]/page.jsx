import React from "react";
import Link from "next/link";
import { ArrowLeft, LayoutDashboard, FileQuestion } from "lucide-react";

const CatchAllPage = () => {
  return (
    <div className="flex min-h-[80vh] items-center justify-center p-6">
      <div className="w-full max-w-lg text-center">
        {/* Icon */}
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
          <FileQuestion size={36} strokeWidth={1.5} />
        </div>

        {/* Error Code */}
        <h1 className="text-8xl font-bold tracking-tight text-slate-800">
          404
        </h1>

        {/* Error Message */}
        <h2 className="mt-4 text-2xl font-semibold text-slate-800">
          Page not found
        </h2>

        <p className="mt-3 text-sm leading-relaxed text-slate-500">
          The page you are looking for might have been removed, renamed, or is
          temporarily unavailable. Please return to the dashboard to continue
          your work.
        </p>

        {/* Actions */}
        <div className="mt-8 flex items-center justify-center gap-3">
          <Link
            href="/pos/terminal"
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            <ArrowLeft size={16} />
            Return to Terminal
          </Link>

          <Link
            href="/pos/dashboard"
            className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-medium text-white transition hover:bg-blue-700"
          >
            <LayoutDashboard size={16} />
            Dashboard
          </Link>
        </div>

        <div className="mt-10 text-xs text-slate-400">
          Error Code: 404 — Page Not Found
        </div>
      </div>
    </div>
  );
};

export default CatchAllPage;
