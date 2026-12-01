
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type TransactionType = "expense" | "income" | "transfer" | "refund";

export default function ManualPage() {
  const router = useRouter();

  const [type, setType] = useState<TransactionType>("expense");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Food & Dining");
  const [date, setDate] = useState("");

    useEffect(() => {
    const today = new Date();

    const localDate = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, "0"),
        String(today.getDate()).padStart(2, "0"),
    ].join("-");

    setDate(localDate);
    }, []);
  const [notes, setNotes] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  const categories = {
    expense: [
      "Food & Dining",
      "Transport",
      "Shopping",
      "Entertainment",
      "Education",
      "Bills & Utilities",
      "Health",
      "Others",
    ],
    income: [
      "Salary",
      "Part-time Income",
      "Allowance",
      "Scholarship",
      "Business",
      "Others",
    ],
    transfer: [
      "Bank Transfer",
      "E-Wallet Top-up",
      "Between Own Accounts",
      "Others",
    ],
    refund: [
      "Shopping Refund",
      "Food Refund",
      "Service Refund",
      "Others",
    ],
  };

  const handleTypeChange = (newType: TransactionType) => {
    setType(newType);
    setCategory(categories[newType][0]);
  };

 const handleSubmit = async (
  event: React.FormEvent<HTMLFormElement>
) => {
  event.preventDefault();

  setIsSaving(true);
  setSaveError("");

  const transaction = {
    type,
    amount: Number(amount),
    merchant: description.trim(),
    description: description.trim(),
    category,
    date,
  };

  try {
    const response = await fetch("/api/transactions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(transaction),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Failed to save transaction.");
    }

    router.push("/transactions");
    router.refresh();
  } catch (error) {
    console.error("Manual transaction error:", error);

    setSaveError(
      error instanceof Error
        ? error.message
        : "Something went wrong while saving."
    );
  } finally {
    setIsSaving(false);
  }
};

  return (
    <main className="min-h-screen bg-[var(--mo-cream)] px-5 py-8 text-[#34302E] md:px-10">
      <div className="mx-auto max-w-[760px]">

        {/* Header */}
        <button
          type="button"
          onClick={() => router.push("/")}
          className="mb-8 text-sm font-bold text-[#938983] transition hover:text-[#F29979]"
        >
          ← Back to Money Island
        </button>

        <div className="mb-8">
          <p className="text-xs font-extrabold tracking-[0.2em] text-[#F29979]">
            SMART CAPTURE
          </p>

          <h1 className="mt-2 text-3xl font-extrabold md:text-4xl">
            Add a transaction ✨
          </h1>

          <p className="mt-3 text-sm leading-6 text-[#938983]">
            Keep track of every money movement, one entry at a time.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-[28px] border border-[#F1EAE5] bg-white p-6 shadow-[0_8px_30px_rgba(70,50,40,0.05)] md:p-8"
        >
          {/* Transaction Type */}
          <section>
            <label className="mb-3 block text-sm font-extrabold">
              Transaction Type
            </label>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { id: "expense", label: "Expense", emoji: "🛍️" },
                { id: "income", label: "Income", emoji: "💰" },
                { id: "transfer", label: "Transfer", emoji: "🔄" },
                { id: "refund", label: "Refund", emoji: "↩️" },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleTypeChange(item.id as TransactionType)}
                  className={`rounded-2xl border p-3 text-center transition-all duration-200 ${
                    type === item.id
                      ? "border-[#F29979] bg-[#FDF0EA] shadow-sm"
                      : "border-[#F1EAE5] bg-white hover:bg-[#FFF9F6]"
                  }`}
                >
                  <span className="block text-2xl">{item.emoji}</span>
                  <span className="mt-1 block text-xs font-extrabold">
                    {item.label}
                  </span>
                </button>
              ))}
            </div>
          </section>

          {/* Amount */}
          <section>
            <label className="mb-3 block text-sm font-extrabold">
              Amount (RM)
            </label>

            <div className="flex items-center rounded-2xl border border-[#F1EAE5] bg-[#FFFDFC] px-4 py-3 focus-within:border-[#F29979]">
              <span className="mr-3 text-lg font-extrabold text-[#938983]">
                RM
              </span>

              <input
                type="number"
                min="0.01"
                step="0.01"
                required
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                placeholder="0.00"
                className="w-full bg-transparent text-2xl font-extrabold outline-none placeholder:text-[#D5CCC6]"
              />
            </div>
          </section>

          {/* Description */}
          <section>
            <label className="mb-2 block text-sm font-extrabold">
              Merchant / Description
            </label>

            <input
              type="text"
              required
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="e.g. Lunch at McDonald's"
              className="w-full rounded-2xl border border-[#F1EAE5] bg-[#FFFDFC] px-4 py-3 text-sm outline-none transition focus:border-[#F29979]"
            />
          </section>

          {/* Category & Date */}
          <div className="grid gap-5 sm:grid-cols-2">
            <section>
              <label className="mb-2 block text-sm font-extrabold">
                Category
              </label>

              <select
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className="w-full rounded-2xl border border-[#F1EAE5] bg-[#FFFDFC] px-4 py-3 text-sm outline-none focus:border-[#F29979]"
              >
                {categories[type].map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </section>

            <section>
              <label className="mb-2 block text-sm font-extrabold">
                Date
              </label>

              <input
                type="date"
                required
                value={date}
                onChange={(event) => setDate(event.target.value)}
                className="w-full rounded-2xl border border-[#F1EAE5] bg-[#FFFDFC] px-4 py-3 text-sm outline-none focus:border-[#F29979]"
              />
            </section>
          </div>

          {/* Notes */}
          <section>
            <label className="mb-2 block text-sm font-extrabold">
              Notes <span className="font-normal text-[#AAA09A]">(Optional)</span>
            </label>

            <textarea
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="Add extra details..."
              rows={3}
              className="w-full resize-none rounded-2xl border border-[#F1EAE5] bg-[#FFFDFC] px-4 py-3 text-sm outline-none transition focus:border-[#F29979]"
            />
          </section>

          {/* Submit */}
          {saveError && (
            <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
                {saveError}
            </p>
         )}
          <button
            type="submit"
            disabled={
                isSaving ||
                !amount ||
                Number(amount) <= 0 ||
                !description.trim()
            }
            className="w-full rounded-full bg-gradient-to-r from-[#F29979] to-[#ED896C] py-4 text-sm font-extrabold text-white shadow-[0_8px_20px_rgba(242,153,121,0.25)] transition hover:-translate-y-0.5 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0"
          >
            {isSaving ? "Saving Transaction..." : "Save Transaction ✓"}
          </button>

        </form>
      </div>
    </main>
  );
}
