
"use client";

import { useState } from "react";
import { CATEGORIES_BY_TYPE, normalizeCategory } from "@/lib/categories";

// Sticker icons for the four transaction types.
const TYPE_ICONS: Record<string, string> = {
  income: "/images/icons/income.png",
  expense: "/images/icons/expenses.png",
  transfer: "/images/icons/type-transfer.png",
  refund: "/images/icons/type-refund.png",
};
import type { Transaction } from "@/components/moneyone/types/transaction";

type TransactionItem = Transaction & {
  id: string;
};

type TransactionsListProps = {
  transactions: TransactionItem[];
};

export function TransactionsList({
  transactions,
}: TransactionsListProps) {
  const [transactionList, setTransactionList] =
    useState<TransactionItem[]>(transactions);
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedType, setSelectedType] = useState("all");
    const [selectedCategory, setSelectedCategory] = useState("all");
    const [selectedMonth, setSelectedMonth] = useState("all");
    const [sortBy, setSortBy] = useState("latest");
  const [selectedTransaction, setSelectedTransaction] =
    useState<TransactionItem | null>(null);

  const [formData, setFormData] = useState<TransactionItem | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const openEditor = (transaction: TransactionItem) => {
    setSelectedTransaction(transaction);
    setFormData({ ...transaction });
    setSaveError("");
  };

  const closeEditor = () => {
    setSelectedTransaction(null);
    setFormData(null);
    setSaveError("");
    setShowDeleteConfirm(false);
    setDeleteError("");
  };

  const updateField = (
    field: keyof TransactionItem,
    value: string | number
  ) => {
    if (!formData) return;

    setFormData({
      ...formData,
      [field]: value,
    });
  };

    const handleSave = async () => {
    if (!formData) return;

    setIsSaving(true);
    setSaveError("");

    try {
        const response = await fetch("/api/transactions", {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
        });

        const data = await response.json();

        if (!response.ok) {
        throw new Error(
            data.error || "Failed to update transaction."
        );
        }

        // Update the transaction shown on the page
        setTransactionList((current) =>
        current.map((item) =>
            item.id === data.transaction.id
            ? data.transaction
            : item
        )
        );

        closeEditor();
    } catch (error) {
        setSaveError(
        error instanceof Error
            ? error.message
            : "Failed to save changes."
        );
    } finally {
        setIsSaving(false);
    }
    };

    const handleDelete = async () => {
    if (!selectedTransaction) return;

    setIsDeleting(true);
    setDeleteError("");

    try {
        const response = await fetch("/api/transactions", {
        method: "DELETE",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            id: selectedTransaction.id,
        }),
        });

        const data = await response.json();

        if (!response.ok) {
        throw new Error(data.error || "Failed to delete transaction.");
        }

        setTransactionList((current) =>
        current.filter((item) => item.id !== data.deletedId)
        );

        setShowDeleteConfirm(false);
        closeEditor();
    } catch (error) {
        setDeleteError(
        error instanceof Error
            ? error.message
            : "Failed to delete transaction."
        );
    } finally {
        setIsDeleting(false);
    }
    };

    const filteredTransactions = transactionList.filter((transaction) => {
    const search = searchTerm.toLowerCase().trim();

    const matchesSearch =
        transaction.merchant.toLowerCase().includes(search) ||
        transaction.description.toLowerCase().includes(search) ||
        transaction.category.toLowerCase().includes(search);

    const matchesType =
        selectedType === "all" ||
        transaction.type === selectedType;

    const matchesCategory =
        selectedCategory === "all" ||
        normalizeCategory(transaction.category) === selectedCategory;

    const matchesMonth =
        selectedMonth === "all" ||
        transaction.date.startsWith(selectedMonth);

  return (
    matchesSearch &&
    matchesType &&
    matchesCategory &&
    matchesMonth
  );
});

const sortedTransactions = [...filteredTransactions].sort((a, b) => {
  if (sortBy === "latest") {
    return b.date.localeCompare(a.date);
  }

  if (sortBy === "oldest") {
    return a.date.localeCompare(b.date);
  }

  if (sortBy === "highest") {
    return Number(b.amount) - Number(a.amount);
  }

  if (sortBy === "lowest") {
    return Number(a.amount) - Number(b.amount);
  }

  return 0;
});

// Normalize categories so legacy dirty names merge into canonical ones.
const categories = Array.from(
  new Set(transactionList.map((item) => normalizeCategory(item.category)))
).sort();

const months = Array.from(
  new Set(transactionList.map((item) => item.date.slice(0, 7)))
).sort((a, b) => b.localeCompare(a));

  return (
    <>
    {/* Search Bar */}
    <div className="mb-4">
    <div className="flex items-center gap-2.5 rounded-xl border border-[#F1EAE5] bg-white px-3 py-2.3 shadow-sm">
        <img src="/images/icons/search.png" alt="" className="h-5 w-5 shrink-0 object-contain" />

        <input
        type="text"
        value={searchTerm}
        onChange={(event) => setSearchTerm(event.target.value)}
        placeholder="Search transactions..."
        className="w-full bg-transparent text-xs font-medium text-[#34302E] outline-none placeholder:text-[#B5AAA3]"
        />

        {searchTerm && (
        <button
            type="button"
            onClick={() => setSearchTerm("")}
            className="shrink-0 text-xs font-bold text-[#D18A70]"
        >
            Clear
        </button>
        )}
    </div>
    </div>

    {/* Transaction Type Filter */}
    <div className="mb-4 flex gap-1.5 overflow-x-auto whitespace-nowrap pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
    {[
        { value: "all", label: "All" },
        { value: "expense", label: "Expense" },
        { value: "income", label: "Income" },
        { value: "transfer", label: "Transfer" },
        { value: "refund", label: "Refund" },
    ].map((option) => (
        <button
        key={option.value}
        type="button"
        onClick={() => setSelectedType(option.value)}
        className={`shrink-0 rounded-full border px-3 py-1.5 text-[10px] font-bold transition ${
            selectedType === option.value
            ? "border-[#F29979] bg-[#FDF0EA] text-[#A95F46]"
            : "border-[#F1EAE5] bg-white text-[#938983] hover:bg-[#FFF9F5]"
        }`}
        >
        {option.label}
        </button>
    ))}
    </div>

    {/* Category + Month Filters */}
    <div className="mb-4 grid grid-cols-2 gap-3">

    {/* Category Filter */}
    <div className="min-w-0">
        <label className="mb-2 block text-[10px] font-extrabold text-[#938983]">
        CATEGORY
        </label>

        <select
        value={selectedCategory}
        onChange={(event) => setSelectedCategory(event.target.value)}
        className="w-full rounded-xl border border-[#F1EAE5] bg-white px-3 py-2.5 text-xs font-semibold text-[#34302E] outline-none focus:border-[#F29979]"
        >
        <option value="all">All Categories</option>

        {categories.map((category) => (
            <option key={category} value={category}>
            {category}
            </option>
        ))}
        </select>
    </div>

    {/* Month Filter */}
    <div className="min-w-0">
        <label className="mb-2 block text-[10px] font-extrabold text-[#938983]">
        MONTH
        </label>

        <select
        value={selectedMonth}
        onChange={(event) => setSelectedMonth(event.target.value)}
        className="w-full rounded-xl border border-[#F1EAE5] bg-white px-3 py-2.5 text-xs font-semibold text-[#34302E] outline-none focus:border-[#F29979]"
        >
        <option value="all">All Months</option>

        {months.map((month) => (
            <option key={month} value={month}>
            {new Date(`${month}-01T00:00:00`).toLocaleDateString(
                "en-MY",
                {
                month: "short",
                year: "numeric",
                }
            )}
            </option>
        ))}
        </select>
    </div>

    </div>
    
    {/* Transaction Count */}
    <div className="mb-5 space-y-3">

    {/* Title + Record Count */}
    <div className="flex items-center justify-between gap-3">
        <h3 className="text-base font-extrabold text-[#34302E] sm:text-lg">
        Your Money Trail
        </h3>

        <div className="shrink-0 rounded-xl bg-[#FDF0EA] px-3 py-1.5 text-center">
        <p className="text-xl font-extrabold leading-tight text-[#A95F46]">
            {filteredTransactions.length}
        </p>

        <p className="text-[9px] font-bold text-[#A95F46]">
            RECORDS
        </p>
        </div>
    </div>

    {/* Result Count + Sort By */}
    <div className="flex items-center justify-between gap-2">
        <p className="min-w-0 text-xs text-[#A49A94]">
        Showing {filteredTransactions.length} matching records
        </p>

        <select
        value={sortBy}
        onChange={(e) => setSortBy(e.target.value)}
        aria-label="Sort transactions"
        className="max-w-[145px] shrink-0 rounded-xl border border-[#F1EAE5] bg-white px-2.5 py-2 text-xs font-bold text-[#62574F] outline-none focus:border-[#F29979]"
        >
        <option value="latest">Latest First</option>
        <option value="oldest">Oldest First</option>
        <option value="highest">Highest Amount</option>
        <option value="lowest">Lowest Amount</option>
        </select>
    </div>

    </div>

      <div className="space-y-4">
        {filteredTransactions.length === 0 ? (
    <div className="rounded-2xl border border-dashed border-[#F1EAE5] bg-white px-5 py-12 text-center">
      <div className="text-4xl">🔎</div>

      <h3 className="mt-4 text-base font-extrabold text-[#34302E]">
        No transactions found
      </h3>

      <p className="mt-2 text-sm text-[#A49A94]">
        Try changing your search or filter settings.
      </p>

      <button
        type="button"
        onClick={() => {
          setSearchTerm("");
          setSelectedType("all");
          setSelectedCategory("all");
          setSelectedMonth("all");
        }}
        className="mt-5 rounded-full bg-[#FDF0EA] px-5 py-2.5 text-xs font-extrabold text-[#A95F46] transition hover:bg-[#F8E1D8]"
      >
        Clear All Filters
      </button>
    </div>
  ) : (
        sortedTransactions.map((transaction) => {
          const isPositive =
            transaction.type === "income" ||
            transaction.type === "refund";

          const icon = TYPE_ICONS[transaction.type] ?? TYPE_ICONS.expense;

          const color =
            transaction.type === "income"
              ? "bg-[#E9F2EB]"
              : transaction.type === "expense"
              ? "bg-[#FDF0EA]"
              : transaction.type === "transfer"
              ? "bg-[#FFF0C9]"
              : "bg-[#F0EAF9]";

          const amount = new Intl.NumberFormat("en-MY", {
            style: "currency",
            currency: "MYR",
          }).format(Number(transaction.amount));

          const displayAmount =
            transaction.type === "expense"
              ? `- ${amount}`
              : transaction.type === "transfer"
              ? `↔ ${amount}`
              : `+ ${amount}`;

          const displayDate = new Date(
            `${transaction.date}T00:00:00`
          ).toLocaleDateString("en-MY", {
            day: "numeric",
            month: "short",
            year: "numeric",
          });

          return (
            <button
              type="button"
              key={transaction.id}
              onClick={() => openEditor(transaction)}
              className="flex w-full items-center justify-between gap-3 rounded-2xl p-2 text-left transition-all hover:bg-[#FFF9F5] active:scale-[0.99]"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${color}`}
                >
                  <img src={icon} alt="" className="h-8 w-8 object-contain" />
                </div>

                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-[#34302E]">
                    {transaction.merchant}
                  </p>
                  <p className="mt-1 text-xs text-[#A49A94]">
                    {transaction.category} · {displayDate}
                  </p>
                </div>
              </div>

              <p
                className={`shrink-0 text-sm font-extrabold ${
                  isPositive
                    ? "text-[#5C8A68]"
                    : "text-[#4D4540]"
                }`}
              >
                {displayAmount}
              </p>
            </button>
           );
        })
  )}
</div>

      {selectedTransaction && formData && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#34302E]/35 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !isSaving) {
              closeEditor();
            }
          }}
        >
          <div className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-[32px] border border-white/70 bg-[#FFF9F5] p-5 shadow-[0_24px_80px_rgba(52,48,46,0.2)] sm:p-7">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="mt-1 text-2xl font-extrabold text-[#34302E]">
                  Edit your record
                </h2>
              </div>

              <button
                type="button"
                onClick={closeEditor}
                disabled={isSaving}
                aria-label="Close editor"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-xl text-[#938983] shadow-sm transition hover:rotate-90 hover:bg-[#FDF0EA]"
              >
                ×
              </button>
            </div>

            <div className="mb-5 flex items-center gap-3 rounded-2xl border border-[#F1EAE5] bg-white p-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FDF0EA]">
                <img
                  src={TYPE_ICONS[formData.type] ?? TYPE_ICONS.expense}
                  alt=""
                  className="h-9 w-9 object-contain"
                />
              </div>
              <div>
                <p className="text-xs text-[#A49A94]">
                  Editing transaction
                </p>
                <p className="font-bold text-[#34302E]">
                  {formData.merchant || "New transaction"}
                </p>
              </div>
            </div>


            <div className="space-y-4">
              <div>
                <label className="mb-2 block text-xs font-extrabold tracking-wide text-[#938983]">
                  TRANSACTION TYPE
                </label>

                <div className="grid grid-cols-2 gap-2">
                  {(
                    ["expense", "income", "transfer", "refund"] as const
                  ).map((type) => (
                    <button
                      type="button"
                      key={type}
                      onClick={() => {
                        updateField("type", type);
                        updateField(
                          "category",
                          CATEGORIES_BY_TYPE[type][0]
                        );
                      }}
                      className={`rounded-xl border px-3 py-3 text-sm font-bold capitalize transition ${
                        formData.type === type
                          ? "border-[#F29979] bg-[#FDF0EA] text-[#A95F46] shadow-sm"
                          : "border-[#F1EAE5] bg-white text-[#938983] hover:bg-[#FFFDFC]"
                      }`}
                    >
                      {type === "expense"
                        ? "Expense"
                        : type === "income"
                        ? "Income"
                        : type === "transfer"
                        ? "Transfer"
                        : "Refund"}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-2 block text-xs font-extrabold tracking-wide text-[#938983]">
                  AMOUNT (RM)
                </label>
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={formData.amount}
                  onChange={(event) =>
                    updateField("amount", Number(event.target.value))
                  }
                  className="w-full rounded-2xl border border-[#F1EAE5] bg-white px-4 py-3 text-xl font-extrabold text-[#34302E] outline-none transition focus:border-[#F29979] focus:ring-4 focus:ring-[#F29979]/10"
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-extrabold tracking-wide text-[#938983]">
                  MERCHANT
                </label>
                <input
                  type="text"
                  value={formData.merchant}
                  onChange={(event) =>
                    updateField("merchant", event.target.value)
                  }
                  className="w-full rounded-2xl border border-[#F1EAE5] bg-white px-4 py-3 text-sm font-semibold text-[#34302E] outline-none focus:border-[#F29979] focus:ring-4 focus:ring-[#F29979]/10"
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-extrabold tracking-wide text-[#938983]">
                  DESCRIPTION
                </label>
                <input
                  type="text"
                  value={formData.description}
                  onChange={(event) =>
                    updateField("description", event.target.value)
                  }
                  className="w-full rounded-2xl border border-[#F1EAE5] bg-white px-4 py-3 text-sm font-semibold text-[#34302E] outline-none focus:border-[#F29979] focus:ring-4 focus:ring-[#F29979]/10"
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-extrabold tracking-wide text-[#938983]">
                  CATEGORY
                </label>
                <select
                  value={formData.category}
                  onChange={(event) =>
                    updateField("category", event.target.value)
                  }
                  className="w-full rounded-2xl border border-[#F1EAE5] bg-white px-4 py-3 text-sm font-semibold text-[#34302E] outline-none focus:border-[#F29979] focus:ring-4 focus:ring-[#F29979]/10"
                >
                  {(CATEGORIES_BY_TYPE[formData.type] ??
                    CATEGORIES_BY_TYPE.expense
                  ).map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-xs font-extrabold tracking-wide text-[#938983]">
                  DATE
                </label>
                <input
                  type="date"
                  value={formData.date}
                  onChange={(event) =>
                    updateField("date", event.target.value)
                  }
                  className="w-full rounded-2xl border border-[#F1EAE5] bg-white px-4 py-3 text-sm font-semibold text-[#34302E] outline-none focus:border-[#F29979] focus:ring-4 focus:ring-[#F29979]/10"
                />
              </div>
            </div>

            {saveError && (
              <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-600">
                {saveError}
              </p>
            )}

            <button
              type="button"
              onClick={handleSave}
              disabled={
                isSaving ||
                !formData.amount ||
                formData.amount <= 0 ||
                !formData.merchant.trim() ||
                !formData.category.trim() ||
                !formData.date
              }
              className="mt-6 w-full rounded-2xl bg-gradient-to-r from-[#F5A98B] to-[#ED896C] px-4 py-4 font-extrabold text-white shadow-[0_8px_20px_rgba(242,153,121,0.3)] transition hover:-translate-y-0.5 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSaving ? "Saving Changes..." : "Save Changes"}
            </button>
            <button
                type="button"
                onClick={() => {
                    setDeleteError("");
                    setShowDeleteConfirm(true);
                }}
                disabled={isSaving || isDeleting}
                className="mt-3 w-full rounded-2xl border border-[#F2D5CC] bg-[#FFF8F5] px-5 py-3 text-sm font-bold text-[#D97961] transition hover:bg-[#FDEBE5] disabled:opacity-50"
                >
                Move to Bin
            </button>

          </div>
        </div>
      )}

          {showDeleteConfirm && selectedTransaction && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-[#34302E]/45 p-4 backdrop-blur-md">
          <div className="w-full max-w-sm rounded-[32px] border border-white/70 bg-[#FFF9F5] p-6 shadow-[0_24px_80px_rgba(52,48,46,0.25)]">

            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#FDF0EA] text-4xl">
              🗑️
            </div>

            <h3 className="mt-5 text-center text-xl font-extrabold text-[#34302E]">
              Move to Bin?
            </h3>

            <p className="mt-2 text-center text-sm leading-6 text-[#938983]">
              Are you sure you want to delete this transaction?
              <br />
              This action cannot be undone.
            </p>

            <div className="mt-4 rounded-2xl border border-[#F1EAE5] bg-white p-4">
              <p className="text-xs text-[#A49A94]">
                Transaction
              </p>

              <p className="mt-1 font-bold text-[#34302E]">
                {selectedTransaction.merchant}
              </p>

              <p className="mt-1 text-sm text-[#D97961]">
                RM {Number(selectedTransaction.amount).toFixed(2)}
              </p>
            </div>

            {deleteError && (
              <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-600">
                {deleteError}
              </p>
            )}

            <div className="mt-5 flex gap-3">
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(false)}
                disabled={isDeleting}
                className="flex-1 rounded-2xl border border-[#F1EAE5] bg-white px-4 py-3 text-sm font-bold text-[#938983] transition hover:bg-[#FFFDFC] disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleDelete}
                disabled={isDeleting}
                className="flex-1 rounded-2xl bg-[#D97961] px-4 py-3 text-sm font-extrabold text-white shadow-md transition hover:bg-[#C96951] disabled:opacity-50"
              >
                {isDeleting ? "Deleting..." : "Yes, Delete"}
              </button>
            </div>

          </div>
        </div>
      )}
    </>
  );
}
