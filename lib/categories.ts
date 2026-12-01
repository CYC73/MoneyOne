
// Single source of truth for transaction categories.
// Every place that shows or validates categories (manual entry,
// bulk review, transactions edit, insights, AI prompts) must use
// these lists so names never drift apart (e.g. "Food" vs "Food & Dining").

export const EXPENSE_CATEGORIES = [
  "Food & Dining",
  "Transport",
  "Shopping",
  "Entertainment",
  "Education",
  "Bills & Utilities",
  "Health",
  "Others",
] as const;

export const INCOME_CATEGORIES = [
  "Salary",
  "Part-time Income",
  "Allowance",
  "Scholarship",
  "Business",
  "Others",
] as const;

export const TRANSFER_CATEGORIES = [
  "Bank Transfer",
  "E-Wallet Top-up",
  "Between Own Accounts",
  "Others",
] as const;

export const REFUND_CATEGORIES = [
  "Shopping Refund",
  "Food Refund",
  "Service Refund",
  "Others",
] as const;

export const CATEGORIES_BY_TYPE = {
  expense: EXPENSE_CATEGORIES,
  income: INCOME_CATEGORIES,
  transfer: TRANSFER_CATEGORIES,
  refund: REFUND_CATEGORIES,
} as const;

// Common aliases the AI may return, mapped onto the canonical names.
// Used to clean extracted data before saving.
const CATEGORY_ALIASES: Record<string, string> = {
  food: "Food & Dining",
  "food & drink": "Food & Dining",
  "food and drink": "Food & Dining",
  "food dining": "Food & Dining",
  dining: "Food & Dining",
  restaurant: "Food & Dining",
  restaurants: "Food & Dining",
  groceries: "Food & Dining",

  transportation: "Transport",
  travel: "Transport",
  grab: "Transport",

  medical: "Health",
  healthcare: "Health",

  utility: "Bills & Utilities",
  utilities: "Bills & Utilities",
  bills: "Bills & Utilities",

  fun: "Entertainment",
  games: "Entertainment",

  school: "Education",
  tuition: "Education",

  shopping: "Shopping",
};

// Normalize an AI/user-supplied category onto the canonical list.
// Unknown values fall back to "Others" instead of creating new names.
export function normalizeCategory(raw: string | null | undefined): string {
  const value = raw?.trim().toLowerCase() ?? "";
  if (!value) return "Others";
  const canonical = CATEGORY_ALIASES[value];
  if (canonical) return canonical;
  // Already canonical (exact match on any list)?
  const all = [
    ...EXPENSE_CATEGORIES,
    ...INCOME_CATEGORIES,
    ...TRANSFER_CATEGORIES,
    ...REFUND_CATEGORIES,
  ];
  const exact = all.find((c) => c.toLowerCase() === value);
  return exact ?? "Others";
}
