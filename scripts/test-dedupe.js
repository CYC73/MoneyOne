// Quick unit test for dedupeDescription — mirrors lib/text.ts
function dedupeDescription(merchant, description) {
  const desc = (description ?? "").trim();
  const name = (merchant ?? "").trim();
  if (!desc) return desc;
  if (!name) return desc;
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const flexible = escaped.replace(/\s+/g, "\\s+");
  const patterns = [
    new RegExp(`\\b(at|in|from|@)\\s+${flexible}\\b\\s*`, "gi"),
    new RegExp(`\\b${flexible}\\b\\s*`, "gi"),
  ];
  let cleaned = desc;
  for (const pattern of patterns) cleaned = cleaned.replace(pattern, " ");
  cleaned = cleaned
    .replace(/\s{2,}/g, " ")
    .replace(/^[\s,.\-–—]+|[\s,.\-–—]+$/g, "")
    .trim();
  // empty result stays empty (description optional)
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

const cases = [
  ["Israh Cafe", "Lunch at Israh Cafe", "Lunch"],
  ["Mr Dark Restaurant", "Dinner at Mr Dark Restaurant", "Dinner"],
  ["Shopee", "Refund from Shopee", "Refund"],
  ["7-Eleven", "Snack run", "Snack run"],
  ["Israh Cafe", "Israh Cafe", ""],
  ["TNG", "", ""],
  ["Mr DIY", "bought stuff at mr diy yesterday", "Bought stuff yesterday"],
];

for (const [m, d, expected] of cases) {
  const got = dedupeDescription(m, d);
  console.log(
    got === expected ? "PASS" : "FAIL",
    JSON.stringify([m, d]),
    "->",
    JSON.stringify(got)
  );
}
