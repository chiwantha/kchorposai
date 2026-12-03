"use client";

import { X } from "lucide-react";
import { useEffect, useState } from "react";

const Modal = ({
  trigger = false,
  open,
  setOpen,
  title,
  form,
  size = "md",
}) => {
  const [mounted, setMounted] = useState(open);

  const sizes = {
    sm: "max-w-sm",
    md: "max-w-lg",
    lg: "max-w-2xl",
    xl: "max-w-4xl",
    full: "max-w-[95vw]",
  };

  const isClosing = mounted && !open;

  // Keep modal mounted during closing animation
  useEffect(() => {
    if (open) {
      setMounted(true);
    }
  }, [open]);

  // Handle Escape key
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, setOpen]);

  const handleAnimationEnd = (e) => {
    if (e.target !== e.currentTarget) return;

    if (!open) {
      setMounted(false);
    }
  };

  return (
    <>
      {trigger && <div onClick={() => setOpen(true)}>{trigger}</div>}

      {(open || mounted) && (
        <div
          className={`fixed inset-0 z-100 flex items-center justify-center
            bg-black/40 backdrop-blur-sm p-4
            ${
              isClosing
                ? "animate-modal-backdrop-out"
                : "animate-modal-backdrop"
            }`}
          onClick={() => setOpen(false)}
          onAnimationEnd={handleAnimationEnd}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            onClick={(e) => e.stopPropagation()}
            className={`w-full ${sizes[size] || sizes.md}
              bg-white rounded-2xl shadow-xl flex flex-col
              max-h-[90dvh]
              ${isClosing ? "animate-modal-out" : "animate-modal-in"}`}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-gray-200 shrink-0">
              <h2 className="text-xl font-bold capitalize">{title}</h2>

              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setOpen(false)}
                className="p-2 rounded-lg hover:bg-red-500 bg-red-400 text-white active:scale-90 transition-all duration-150 cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-5 overflow-y-auto min-h-0">{form}</div>
          </div>
        </div>
      )}
    </>
  );
};

export default Modal;
