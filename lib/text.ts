
// Cleans up a transaction description by removing parts that merely
// repeat the merchant name, e.g. merchant "Israh Cafe" with description
// "Lunch at Israh Cafe" becomes "Lunch".
export function dedupeDescription(
  merchant: string | null | undefined,
  description: string | null | undefined
): string {
  const desc = (description ?? "").trim();
  const name = (merchant ?? "").trim();

  if (!desc) return desc;
  if (!name) return desc;

  // Build a regex that matches the merchant name with flexible spacing
  // between words (e.g. "Israh  Cafe" still matches "Israh Cafe").
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const flexible = escaped.replace(/\s+/g, "\\s+");

  // Remove "merchant", with optional leading connector words
  // (at / in / from / @), optionally ending with trailing punctuation.
  const patterns = [
    new RegExp(`\\b(at|in|from|@)\\s+${flexible}\\b\\s*`, "gi"),
    new RegExp(`\\b${flexible}\\b\\s*`, "gi"),
  ];

  let cleaned = desc;
  for (const pattern of patterns) {
    cleaned = cleaned.replace(pattern, " ");
  }

  // Tidy up: collapse spaces, trim, strip dangling separators.
  cleaned = cleaned
    .replace(/\s{2,}/g, " ")
    .replace(/^[\s,.\-–—]+|[\s,.\-–—]+$/g, "")
    .trim();

  // If nothing meaningful is left, fall back to the merchant name.
  if (!cleaned) return name;

  // Capitalize first letter for consistency.
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}
