"use client";

import { useEffect, useState } from "react";
import { PUBLIC_PRODUCT_IMAGE_PLACEHOLDER } from "@/lib/image-utils";

export type PublicProductImageProps = {
  src: string;
  /** Grid thumbnails: use "" when product name is visible next to/below the image. */
  alt?: string;
  className?: string;
  style?: React.CSSProperties;
  loading?: "lazy" | "eager";
};

/**
 * Product photo with runtime fallback: DB may store a path-like string that 404s.
 * Prevents broken-image alt text overlapping badges.
 */
export function PublicProductImage({
  src,
  alt = "",
  className,
  style,
  loading = "lazy",
}: PublicProductImageProps) {
  const [current, setCurrent] = useState(src);

  useEffect(() => {
    setCurrent(src);
  }, [src]);

  return (
    <img
      src={current}
      alt={alt}
      className={className}
      style={style}
      loading={loading}
      decoding="async"
      onError={() => {
        setCurrent((prev) =>
          prev === PUBLIC_PRODUCT_IMAGE_PLACEHOLDER ? prev : PUBLIC_PRODUCT_IMAGE_PLACEHOLDER
        );
      }}
    />
  );
}
