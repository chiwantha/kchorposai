"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

import Button from "../../button/Button";
import NextInput from "../nextinput/NextInput";

const DEFAULT_OPTIONS = {
  title: "Confirm action",
  description: "Are you sure you want to continue?",
  confirmText: "Confirm",
  cancelText: "Go back",
  confirmBg: "bg-blue-500 text-white hover:bg-blue-600",
  cancelBg: "bg-gray-200 text-gray-700 hover:bg-gray-300",
  showReason: false,
  requireReason: false,
  reasonPlaceholder: "Enter a reason...",
};

export default function ConfirmModal() {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [options, setOptions] = useState(DEFAULT_OPTIONS);

  const resolverRef = useRef(null);

  const confirm = useCallback((customOptions = {}) => {
    // Resolve any previous pending confirmation.
    resolverRef.current?.({ confirmed: false, reason: null });

    setOptions({ ...DEFAULT_OPTIONS, ...customOptions });
    setReason("");
    setOpen(true);

    return new Promise((resolve) => {
      resolverRef.current = resolve;
    });
  }, []);

  const finish = (confirmed) => {
    const resolve = resolverRef.current;
    resolverRef.current = null;

    setOpen(false);

    resolve?.({
      confirmed,
      reason: confirmed ? reason.trim() || null : null,
    });
  };

  const handleConfirm = () => {
    if (options.requireReason && !reason.trim()) return;

    finish(true);
  };

  // Prevent callers from waiting forever if the component unmounts.
  useEffect(() => {
    return () => {
      resolverRef.current?.({ confirmed: false, reason: null });
      resolverRef.current = null;
    };
  }, []);

  return {
    confirm,
    modal: (
      <Dialog
        open={open}
        onOpenChange={(isOpen) => {
          if (!isOpen) finish(false);
        }}
      >
        <DialogContent
          showCloseButton={false}
          className="bg-white border-none text-gray-600 text-[16px]"
        >
          <DialogHeader>
            <DialogTitle className="text-blue-500 uppercase font-bold">
              {options.title}
            </DialogTitle>

            <DialogDescription className="text-[16px] leading-5.5">
              {options.description}
            </DialogDescription>
          </DialogHeader>

          {(options.showReason || options.requireReason) && (
            <NextInput
              textarea
              textareaRows={2}
              placeholder={options.reasonPlaceholder}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          )}

          <DialogFooter>
            <Button
              type="button"
              click={() => finish(false)}
              name={options.cancelText}
              bg={options.cancelBg}
            />

            <Button
              type="button"
              click={handleConfirm}
              disabled={options.requireReason && !reason.trim()}
              name={options.confirmText}
              bg={options.confirmBg}
            />
          </DialogFooter>
        </DialogContent>
      </Dialog>
    ),
  };
}
