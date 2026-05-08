/**
 * Safely extracts the first image URL from a variety of potential formats:
 * - A simple string URL: "/images/product.png"
 * - A JSON-stringified array: '["/images/product.png"]'
 * - A native array: ["/images/product.png"]
 * - Null or undefined
 * 
 * @param imagesData The images data from the database
 * @param fallback The fallback image URL if no valid image is found
 * @returns A single string URL
 */
export function getFirstImage(imagesData: any, fallback: string = "/images/rice-premium.png"): string {
  if (!imagesData) return fallback;

  // If it's already an array, return the first element or fallback
  if (Array.isArray(imagesData)) {
    return imagesData.length > 0 ? imagesData[0] : fallback;
  }

  // If it's a string, it might be a single URL or a JSON array
  if (typeof imagesData === 'string') {
    const trimmed = imagesData.trim();
    
    // Check if it looks like a JSON array
    if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed[0];
        }
      } catch (e) {
        // Not valid JSON, treat as regular string
      }
    }
    
    // If it's not a JSON array, check if it's a comma-separated list
    if (trimmed.includes(',')) {
      const split = trimmed.split(',').map(s => s.trim()).filter(Boolean);
      if (split.length > 0) return split[0];
    }

    // Otherwise, return the string itself if it's not empty
    return trimmed || fallback;
  }

  return fallback;
}
