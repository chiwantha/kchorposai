"use client";

import React, { useState, useEffect, useId } from "react";
import { cn } from "@/lib/utils";
import { XIcon } from "lucide-react";
import { LabelStyle } from "@/constant/Forms";

const NextImageInput = ({
  label,
  className,
  imageClassName,
  onChange,
  size = 120,
  accept = "image/*",
  value,
  folder = "",
  disabled = false,
}) => {
  const inputId = useId();
  const [filePreview, setFilePreview] = useState(null);
  const [failedSrc, setFailedSrc] = useState(null);

  useEffect(() => {
    if (!(value instanceof File)) {
      setFilePreview(null);
      return;
    }

    const url = URL.createObjectURL(value);
    setFilePreview({ file: value, url });

    return () => URL.revokeObjectURL(url);
  }, [value]);

  let preview = "";

  if (typeof File !== "undefined" && value instanceof File) {
    preview = filePreview?.file === value ? filePreview.url : "";
  } else if (typeof value === "string" && value.trim()) {
    const image = value.trim();
    const baseFolder = folder.replace(/\/+$/, "");
    const relativeFolder = baseFolder.replace(/^\/+/, "");

    if (/^(blob:|data:|https?:\/\/|\/)/i.test(image)) {
      // Full URL, absolute path, or browser preview.
      preview = image;
    } else if (relativeFolder && image.startsWith(`${relativeFolder}/`)) {
      // The value already includes the folder.
      preview = `/${image}`;
    } else {
      // The value contains only a filename.
      preview = `${baseFolder}/${image}`;
    }
  }

  const showPreview = Boolean(preview) && failedSrc !== preview;

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];

    if (file) {
      setFailedSrc(null);
      onChange?.(file);
    }

    e.target.value = "";
  };

  const handleRemove = () => {
    setFailedSrc(null);
    onChange?.(null);
  };

  return (
    <div className={cn("flex flex-col gap-1", className)}>
      {label && (
        <label htmlFor={inputId} className={LabelStyle}>
          {label}
        </label>
      )}

      <div className="relative">
        {!showPreview && (
          <label
            htmlFor={inputId}
            className={cn(
              "cursor-pointer flex items-center justify-center border border-gray-300 rounded-xl bg-gray-50 hover:bg-gray-100 py-2",
            )}
            style={{ width: size, height: size }}
          >
            <span className="text-gray-400">Click to upload Image</span>
          </label>
        )}

        <input
          disabled={disabled}
          type="file"
          id={inputId}
          accept={accept}
          onChange={handleFileChange}
          className="hidden"
        />

        {showPreview && (
          <div
            className={cn(
              "relative rounded-xl overflow-hidden border border-gray-300 max-w-50 aspect-square",
            )}
            style={{ width: size, height: size }}
          >
            <img
              key={preview}
              src={preview}
              alt="preview"
              onError={() => setFailedSrc(preview)}
              className={cn("object-cover w-full h-full", imageClassName)}
            />

            <button
              type="button"
              disabled={disabled}
              onClick={handleRemove}
              aria-label="Remove image"
              className="absolute top-1 right-1 bg-red-500 bg-opacity-50 text-white rounded-lg p-1 hover:bg-opacity-70"
            >
              <XIcon className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default NextImageInput;
