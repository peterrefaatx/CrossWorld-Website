import React from "react";

export default function Image({
  src,
  alt = "",
  fill,
  className = "",
  sizes,
  priority,
  loading,
  width,
  height,
  ...props
}) {
  return (
    <img
      src={src}
      alt={alt}
      width={!fill ? width : undefined}
      height={!fill ? height : undefined}
      loading={priority ? "eager" : loading || "lazy"}
      className={`${fill ? "absolute inset-0 w-full h-full object-cover" : ""} ${className}`}
      {...props}
    />
  );
}
