"use client";
import { cn } from "@/lib/utils";
import { Image } from "lucide-react";
import Link from "next/link";
import React from "react";

const DashCard = ({
  title,
  value,
  period,
  bgClassName,
  titleClassName,
  valueClassName,
  periodClassName,
  iconClassName,
  icon,
  index,
  link,
}) => {
  return (
    <div
      className={cn(
        "relative rounded-xl bg-white hover:bg-gray-50 border border-gray-300 hover:border-blue-400 group min-h-36 p-4 transition-colors duration-300 animate-fade-up opacity-0",
        bgClassName,
      )}
      style={{
        animationDelay: `${index * 100}ms`,
      }}
    >
      <div
        className={cn(
          "absolute p-2 top-4 right-4 rounded-lg bg-blue-500 border text-white",
          iconClassName,
        )}
      >
        {icon || <Image color="white" />}
      </div>
      <div className="flex flex-col justify-between h-full">
        <span
          className={cn(
            "uppercase text-sm line-clamp-1 text-ellipsis text-gray-400",
            titleClassName,
          )}
        >
          {title || `Card Title`}
        </span>
        <h2 className={cn("text-gray-600 text-4xl font-bold", valueClassName)}>
          {value || 0}
        </h2>
        <div className="w-full flex items-center justify-between flex-nowrap">
          <span
            className={cn(
              "capitalize text-sm line-clamp-1 text-ellipsis tracking-wider hover:text-blue-600 text-blue-500",
              periodClassName,
            )}
          >
            {period || `---`}
          </span>
          <Link
            href={link || `#`}
            className={`capitalize text-sm line-clamp-1 text-ellipsis tracking-wider hover:text-blue-700 text-gray-400 ${!link ? `cursor-default` : `cursor-pointer`}`}
          >
            {link ? `See More` : `---`}
          </Link>
        </div>
      </div>
    </div>
  );
};

export default DashCard;
