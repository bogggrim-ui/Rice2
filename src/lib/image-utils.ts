/**
 * Default when DB has no image, broken paths, or non-URL text in `images`.
 * Served from `public/images/placeholder-product.svg`.
 */
export const PUBLIC_PRODUCT_IMAGE_PLACEHOLDER = "/images/placeholder-product.svg";

function isUsableImageSrc(src: string): boolean {
  const s = src.trim();
  if (!s) return false;
  const lower = s.toLowerCase();
  if (lower.startsWith("data:image/")) return true;
  if (s.startsWith("/")) return true;
  if (/^https?:\/\//i.test(s)) return true;
  // Relative keys like "uploads/foo.jpg" (no leading slash)
  if (/\.(png|jpe?g|webp|gif|svg|avif)(\?|#|$)/i.test(s)) return true;
  return false;
}

function effectiveFallback(fallback: string): string {
  return isUsableImageSrc(fallback) ? fallback.trim() : PUBLIC_PRODUCT_IMAGE_PLACEHOLDER;
}

/**
 * Safely extracts the first image URL from a variety of potential formats:
 * - A simple string URL: "/images/product.png"
 * - A JSON-stringified array: '["/images/product.png"]'
 * - A native array: ["/images/product.png"]
 * - Null or undefined
 *
 * Non-URL strings (e.g. mistaken caption text) fall back to the placeholder.
 *
 * @param imagesData The images data from the database
 * @param fallback The fallback image URL if no valid image is found
 * @returns A single string URL
 */
export function getFirstImage(
  imagesData: any,
  fallback: string = PUBLIC_PRODUCT_IMAGE_PLACEHOLDER
): string {
  const fb = effectiveFallback(fallback);

  if (!imagesData) return fb;

  if (Array.isArray(imagesData)) {
    for (const item of imagesData) {
      if (item == null) continue;
      const s = String(item).trim();
      if (isUsableImageSrc(s)) return s;
    }
    return fb;
  }

  if (typeof imagesData === "string") {
    const trimmed = imagesData.trim();

    if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          for (const item of parsed) {
            if (item == null) continue;
            const s = String(item).trim();
            if (isUsableImageSrc(s)) return s;
          }
        }
      } catch {
        // Not valid JSON, treat as regular string below
      }
    }

    if (trimmed.includes(",")) {
      const split = trimmed
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean);
      for (const s of split) {
        if (isUsableImageSrc(s)) return s;
      }
    }

    return isUsableImageSrc(trimmed) ? trimmed : fb;
  }

  return fb;
}
