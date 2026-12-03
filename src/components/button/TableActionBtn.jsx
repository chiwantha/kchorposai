"use client";

import React from "react";
import { Aperture } from "lucide-react";
import Button from "../button/Button";

const TableActionBtn = ({ icon, push_link = false, bg, click, disabled }) => {
  const iconElement = React.isValidElement(icon) ? icon : <Aperture />;

  const sizedIcon = React.cloneElement(iconElement, {
    size: 15,
    style: {
      ...iconElement.props.style,
      width: 15,
      height: 15,
      minWidth: 15,
      flexShrink: 0,
    },
  });

  return (
    <Button
      name={sizedIcon}
      pd="px-2 py-2"
      disabled={disabled}
      bg={bg || "bg-green-500 hover:bg-green-600 text-white"}
      link={push_link}
      prefetch={true}
      click={click}
    />
  );
};

export default TableActionBtn;
