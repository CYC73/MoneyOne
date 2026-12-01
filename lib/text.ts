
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

type DuplicateCheckRecord = {
  type: string;
  amount: number;
  merchant: string;
  date: string;
};

/**
 * Semantic duplicate detection: flags new records that closely match an
 * existing confirmed transaction (same type, merchant, amount within a
 * 30-day window). Returns human-readable warnings; does NOT block saving.
 */
export async function findDuplicateWarnings(
  supabase: any,
  userId: string,
  records: DuplicateCheckRecord[]
): Promise<string[]> {
  const warnings: string[] = [];
  if (records.length === 0) return warnings;

  // Widen the date window by 30 days on both ends for one range query.
  const dates = records.map((r) => r.date).sort();
  const from = new Date(dates[0]);
  from.setDate(from.getDate() - 30);
  const to = new Date(dates[dates.length - 1]);
  to.setDate(to.getDate() + 30);

  const { data: existing, error } = await supabase
    .from("transactions")
    .select("type, amount, merchant, date")
    .eq("user_id", userId)
    .gte("date", from.toISOString().slice(0, 10))
    .lte("date", to.toISOString().slice(0, 10));

  if (error || !existing) return warnings;

  for (const record of records) {
    const match = existing.find((item: any) =>
      item.type === record.type &&
      Number(item.amount) === Number(record.amount) &&
      (item.merchant ?? "").toLowerCase() ===
        record.merchant.toLowerCase()
    );
    if (match) {
      warnings.push(
        `Possible duplicate: ${record.merchant} — ${record.type} ${record.amount} on ${record.date} (already recorded on ${match.date})`
    );
    }
  }
  return warnings;
}