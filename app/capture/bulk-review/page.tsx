
"use client";

import { useEffect, useState } from "react";
import { CaptureNav } from "@/components/moneyone/layout/capture-nav";
import { useRouter } from "next/navigation";
import { CATEGORIES_BY_TYPE } from "@/lib/categories";
import type { Transaction } from "@/components/moneyone/types/transaction";

export default function BulkReviewPage() {
  useEffect(() => {
    setBackHref(sessionStorage.getItem("moneyone_bulk_review_origin") ?? "/capture/upload");
  }, []);
  const router = useRouter();

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  // Where the user came from (upload or scan) — used by the back button.
  const [backHref, setBackHref] = useState("/capture/upload");
  const [isLoading, setIsLoading] = useState(true);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<Transaction | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  // Semantic duplicate warnings fetched BEFORE the user confirms,
  // so they can decide what to keep or delete first.
  const [preConfirmWarnings, setPreConfirmWarnings] = useState<string[]>(
    []
  );

  useEffect(() => {
    const savedData = sessionStorage.getItem(
      "moneyone_bulk_transactions"
    );

    if (savedData) {
      try {
        const parsedData = JSON.parse(savedData);

        if (Array.isArray(parsedData)) {
          setTransactions(parsedData);
        }
      } catch (error) {
        console.error("Failed to read bulk transactions:", error);
      }
    }

    setIsLoading(false);
  }, []);

  // Pre-confirm duplicate check: re-runs whenever the record list
  // changes (initial load, edits, deletions).
  useEffect(() => {
    if (isLoading || transactions.length === 0) {
      setPreConfirmWarnings([]);
      return;
    }
    let cancelled = false;
    fetch("/api/check-duplicates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ records: transactions }),
    })
      .then((response) => response.json())
      .then((data) => {
        if (!cancelled && Array.isArray(data.warnings)) {
          setPreConfirmWarnings(data.warnings);
        }
      })
      .catch((error) =>
        console.error("Duplicate check failed:", error)
      );
    return () => {
      cancelled = true;
    };
  }, [isLoading, transactions]);

  // Open the edit form for one transaction
    const handleEdit = (index: number) => {
    setEditingIndex(index);
    setEditForm({ ...transactions[index] });
    };

    // Update a field in the edit form
    const handleEditChange = (
    field: keyof Transaction,
    value: string | number
    ) => {
    setEditForm((current) => {
        if (!current) return null;

        return {
        ...current,
        [field]: value,
        };
    });
    };

    // Save the edited transaction
    const handleSaveEdit = () => {
    if (!editForm || editingIndex === null) return;

    if (
        !editForm.merchant.trim() ||
        !editForm.description.trim() ||
        !editForm.category.trim() ||
        !editForm.date ||
        !Number.isFinite(Number(editForm.amount)) ||
        Number(editForm.amount) <= 0
    ) {
        alert("Please check all transaction details.");
        return;
    }

    const updatedTransactions = [...transactions];

    updatedTransactions[editingIndex] = {
        ...editForm,
        amount: Number(editForm.amount),
    };

    setTransactions(updatedTransactions);

    sessionStorage.setItem(
        "moneyone_bulk_transactions",
        JSON.stringify(updatedTransactions)
    );

    setEditingIndex(null);
    setEditForm(null);
    };

    // Cancel editing
    const handleCancelEdit = () => {
    setEditingIndex(null);
    setEditForm(null);
    };

    // Delete one transaction
    const handleDelete = (index: number) => {
    const confirmed = window.confirm(
        "Are you sure you want to delete this transaction?"
    );

    if (!confirmed) return;

    const updatedTransactions = transactions.filter(
        (_, i) => i !== index
    );

    setTransactions(updatedTransactions);

    sessionStorage.setItem(
        "moneyone_bulk_transactions",
        JSON.stringify(updatedTransactions)
    );
    };


    const handleConfirmAll = async () => {
    if (transactions.length === 0) {
        setSaveError("There are no transactions to save.");
        return;
    }

    setIsSaving(true);
    setSaveError("");

    try {
        const response = await fetch("/api/transactions", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            transactions: transactions,
        }),
        });

        const data = await response.json();

        if (!response.ok) {
        throw new Error(
            data.error || "Failed to save transactions."
        );
        }

        // Stash duplicate warnings so the transactions page can show them
        if (data.duplicateWarnings) {
          sessionStorage.setItem(
            "moneyone_duplicate_warnings",
            JSON.stringify(data.duplicateWarnings)
          );
        }

        // Confirm-time: mark the source images as processed so they
        // become duplicates only AFTER being confirmed into the ledger.
        const hashes = sessionStorage.getItem("moneyone_bulk_hashes");
        if (hashes) {
          fetch("/api/mark-processed", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ hashes: JSON.parse(hashes) }),
          }).catch((error) =>
            console.error("Failed to mark processed:", error)
          );
          sessionStorage.removeItem("moneyone_bulk_hashes");
        }

        // Clear temporary data after successful saving
        sessionStorage.removeItem("moneyone_bulk_transactions");

        // Refresh server data BEFORE navigating so the Transactions
        // page renders with the latest records.
        await router.refresh();
        router.push("/transactions");

    } catch (error) {
        console.error("Bulk save error:", error);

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
    <main className="min-h-screen bg-[var(--mo-cream)] px-5 py-8 pb-28">
      <div className="mx-auto max-w-[760px]">

        <button
          type="button"
          onClick={() => router.push(backHref)}
          className="mb-6 text-sm font-bold text-[#938983]"
        >
          ← Back
        </button>

        <h1 className="flex items-center gap-3 text-2xl font-extrabold text-[#34302E]">
          Review Your Records
          <img
            src="/images/icons/review.png"
            alt=""
            className="h-10 w-10 shrink-0 object-contain"
          />
        </h1>


        {isLoading ? (
          <p className="mt-8 text-center text-sm text-[#938983]">
            Loading transactions...
          </p>
        ) : transactions.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-[#F1EAE5] bg-white p-8 text-center">
            <p className="text-3xl">📭</p>
            <p className="mt-3 font-bold text-[#34302E]">
              No transactions found
            </p>
            <p className="mt-2 text-sm text-[#938983]">
              Please return to Upload and extract your records first.
            </p>
          </div>
        ) : (
          <div className="mt-8 space-y-3">
            <p className="mb-4 text-sm font-bold text-[#938983]">
              {transactions.length} transactions extracted
            </p>

            {transactions.map((transaction, index) => (
              
<div
  key={index}
  className="rounded-2xl border border-[#F1EAE5] bg-white p-4"
>
  {editingIndex === index && editForm ? (
    /* Editing Mode */
    <div className="space-y-4">
      <h3 className="font-extrabold text-[#34302E]">
        Edit Transaction
      </h3>

      {/* Transaction Type */}
      <div>
        <label className="text-xs font-bold text-[#938983]">
          Transaction Type
        </label>
        <select
          value={editForm.type}
          onChange={(e) => {
            const nextType = e.target.value as Transaction["type"];
            handleEditChange("type", nextType);
            handleEditChange(
              "category",
              CATEGORIES_BY_TYPE[nextType][0]
            );
          }}
          className="mt-1 w-full rounded-xl border border-[#F1EAE5] bg-white p-3 text-sm"
        >
          <option value="expense">Expense</option>
          <option value="income">Income</option>
          <option value="transfer">Transfer</option>
          <option value="refund">Refund</option>
        </select>
      </div>

      {/* Merchant */}
      <div>
        <label className="text-xs font-bold text-[#938983]">
          Merchant
        </label>
        <input
          value={editForm.merchant}
          onChange={(e) =>
            handleEditChange("merchant", e.target.value)
          }
          className="mt-1 w-full rounded-xl border border-[#F1EAE5] p-3 text-sm"
          placeholder="Merchant name"
        />
      </div>

      {/* Amount */}
      <div>
        <label className="text-xs font-bold text-[#938983]">
          Amount (RM)
        </label>
        <input
          type="number"
          min="0.01"
          step="0.01"
          value={editForm.amount}
          onChange={(e) =>
            handleEditChange("amount", Number(e.target.value))
          }
          className="mt-1 w-full rounded-xl border border-[#F1EAE5] p-3 text-sm"
        />
      </div>

      {/* Category */}
      <div>
        <label className="text-xs font-bold text-[#938983]">
          Category
        </label>
        <select
          value={editForm.category}
          onChange={(e) =>
            handleEditChange("category", e.target.value)
          }
          className="mt-1 w-full rounded-xl border border-[#F1EAE5] bg-white p-3 text-sm"
        >
          {(CATEGORIES_BY_TYPE[editForm.type] ?? CATEGORIES_BY_TYPE.expense).map(
            (option) => (
              <option key={option} value={option}>
                {option}
              </option>
            )
          )}
        </select>
      </div>

      {/* Description */}
      <div>
        <label className="text-xs font-bold text-[#938983]">
          Description
        </label>
        <input
          value={editForm.description}
          onChange={(e) =>
            handleEditChange("description", e.target.value)
          }
          className="mt-1 w-full rounded-xl border border-[#F1EAE5] p-3 text-sm"
        />
      </div>

      {/* Date */}
      <div>
        <label className="text-xs font-bold text-[#938983]">
          Date
        </label>
        <input
          type="date"
          value={editForm.date}
          onChange={(e) =>
            handleEditChange("date", e.target.value)
          }
          className="mt-1 w-full rounded-xl border border-[#F1EAE5] p-3 text-sm"
        />
      </div>

      {/* Actions */}
      <div className="flex gap-3 pt-2">
        <button
          type="button"
          onClick={handleCancelEdit}
          className="flex-1 rounded-xl border border-[#F1EAE5] py-3 text-sm font-bold text-[#938983]"
        >
          Cancel
        </button>

        <button
          type="button"
          onClick={handleSaveEdit}
          className="flex-1 rounded-xl bg-[#F29979] py-3 text-sm font-bold text-white"
        >
          Save Changes
        </button>
      </div>
    </div>
  ) : (
    /* Normal Display Mode */
    <>
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate font-bold text-[#34302E]">
            {transaction.merchant || "Unknown Merchant"}
          </p>

          <p className="mt-1 text-xs text-[#938983]">
            {transaction.category} · {transaction.date}
          </p>
        </div>

        <p className="shrink-0 font-extrabold text-[#34302E]">
          RM {Number(transaction.amount).toFixed(2)}
        </p>
      </div>

      <div className="mt-3 flex items-center justify-between">
        <p className="text-xs capitalize text-[#938983]">
          {transaction.type}
        </p>

        <div className="flex gap-2">
        <button
            type="button"
            onClick={() => handleEdit(index)}
            className="rounded-lg bg-[#FDF0EA] px-4 py-2 text-xs font-bold text-[#A95F46]"
        >
            Edit
        </button>

        <button
            type="button"
            onClick={() => handleDelete(index)}
            className="rounded-lg bg-red-50 px-4 py-2 text-xs font-bold text-red-500"
        >
            Delete
        </button>
        </div>
      </div>
    </>
  )}
</div>

        ))}
            {/* Save All Transactions */}
            {preConfirmWarnings.length > 0 && (
              <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-4">
                <p className="text-sm font-extrabold text-amber-800">
                  {preConfirmWarnings.length} record(s) look like
                  duplicates of ones you already have
                </p>
                <ul className="mt-2 space-y-1 text-xs leading-relaxed text-amber-700">
                  {preConfirmWarnings.map((warning, index) => (
                    <li key={index}>• {warning}</li>
                  ))}
                </ul>
                <p className="mt-2 text-[11px] text-amber-600">
                  You can still confirm them if they are genuinely
                  different — or delete the ones above first.
                </p>
              </div>
            )}

            {saveError && (
              <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-500">
                {saveError}
              </p>
            )}

            <button
              type="button"
              onClick={handleConfirmAll}
              disabled={isSaving || transactions.length === 0}
              className="mt-6 w-full rounded-2xl bg-[#F29979] px-5 py-4 text-sm font-extrabold text-white shadow-md transition hover:bg-[#E88767] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSaving
                ? "Saving Transactions..."
                : `Confirm All (${transactions.length})`}
            </button>

          </div>        
          )}
        </div>
          <CaptureNav />
    </main>
  );
}
