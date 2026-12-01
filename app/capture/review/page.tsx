
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { Transaction } from "@/components/moneyone/types/transaction";

export default function ReviewPage() {
  const router = useRouter();

  const [transcript, setTranscript] = useState("");
  const [transaction, setTransaction] = useState<Transaction | null>(null);
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractionError, setExtractionError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    const savedTranscript = sessionStorage.getItem(
      "moneyone_voice_transcript"
    );

    if (savedTranscript) {
      setTranscript(savedTranscript);
    }
  }, []);

    const handleExtraction = async () => {
  if (!transcript.trim()) return;

  setIsExtracting(true);
  setExtractionError("");
  setTransaction(null);

  try {
    const response = await fetch("/api/extract-transaction", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        transcript: transcript.trim(),
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Extraction failed.");
    }

    setTransaction(data.transaction);

  } catch (error) {
    console.error("Extraction error:", error);

    setExtractionError(
      error instanceof Error
        ? error.message
        : "Something went wrong."
    );

  } finally {
    setIsExtracting(false);
  }
};


const handleSave = async () => {
  if (!transaction) return;

  setIsSaving(true);
  setSaveError("");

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

    // Remove the temporary voice transcript
    sessionStorage.removeItem("moneyone_voice_transcript");

    // Go to Transactions page
    router.push("/transactions");
    router.refresh();

  } catch (error) {
    console.error("Save transaction error:", error);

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
          onClick={() => router.push("/capture/voice")}
          className="mb-8 text-sm font-bold text-[#938983] transition hover:text-[#F29979]"
        >
          ← Back to Voice Capture
        </button>

        <div className="mb-8">
          <p className="text-xs font-extrabold tracking-[0.2em] text-[#F29979]">
            SMART CAPTURE
          </p>

          <h1 className="mt-2 text-3xl font-extrabold md:text-4xl">
            Let's review your entry. ✨
          </h1>

          <p className="mt-3 max-w-[580px] text-sm leading-6 text-[#938983]">
            Here's what MoneyOne received from your voice.
            Check your transcript before we extract the transaction details.
          </p>
        </div>

        {/* Original Transcript */}
        <section className="rounded-[28px] border border-[#F1EAE5] bg-white p-6 shadow-[0_8px_30px_rgba(70,50,40,0.05)] md:p-8">

          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-extrabold">
              Original Transcript
            </h2>

            <span className="rounded-full bg-[#FDF0EA] px-3 py-1 text-xs font-bold text-[#C77C62]">
              Voice Input
            </span>
          </div>

          <textarea
            value={transcript}
            onChange={(event) => setTranscript(event.target.value)}
            placeholder="Your transcript will appear here..."
            rows={5}
            className="w-full resize-none rounded-2xl border border-[#F1EAE5] bg-[#FFFDFC] p-4 text-sm leading-7 outline-none transition focus:border-[#F29979]"
          />

          <p className="mt-2 text-xs text-[#AAA09A]">
            You can correct any mistakes before continuing.
          </p>

        </section>

        {/* AI Extraction Placeholder */}
         

        {/* AI Extraction / Transaction Details */}
        {transaction ? (
        <section className="mt-6 rounded-[28px] border border-[#F1EAE5] bg-white p-6 shadow-[0_8px_30px_rgba(70,50,40,0.05)] md:p-8">
            <div className="mb-6">
            <p className="text-xs font-extrabold tracking-[0.2em] text-[#F29979]">
                EXTRACTION RESULT
            </p>

            <h2 className="mt-2 text-xl font-extrabold">
                Transaction Details ✨
            </h2>

            <p className="mt-2 text-sm text-[#938983]">
                Review and correct the extracted information.
            </p>
            </div>

            {/* Transaction Type */}
            <label className="mb-2 block text-sm font-bold">
            Transaction Type
            </label>
            <select
            value={transaction.type}
            onChange={(event) =>
                setTransaction({
                ...transaction,
                type: event.target.value as Transaction["type"],
                })
            }
            className="mb-5 w-full rounded-xl border border-[#F1EAE5] bg-[#FFFDFC] p-3 text-sm outline-none focus:border-[#F29979]"
            >
            <option value="expense">Expense</option>
            <option value="income">Income</option>
            <option value="transfer">Transfer</option>
            <option value="refund">Refund</option>
            </select>

            {/* Amount */}
            <label className="mb-2 block text-sm font-bold">
            Amount (RM)
            </label>
            <input
            type="number"
            step="0.01"
            value={transaction.amount}
            onChange={(event) =>
                setTransaction({
                ...transaction,
                amount: Number(event.target.value),
                })
            }
            className="mb-5 w-full rounded-xl border border-[#F1EAE5] bg-[#FFFDFC] p-3 text-sm outline-none focus:border-[#F29979]"
            />

            {/* Merchant */}
            <label className="mb-2 block text-sm font-bold">
            Merchant
            </label>
            <input
            value={transaction.merchant}
            onChange={(event) =>
                setTransaction({
                ...transaction,
                merchant: event.target.value,
                })
            }
            className="mb-5 w-full rounded-xl border border-[#F1EAE5] bg-[#FFFDFC] p-3 text-sm outline-none focus:border-[#F29979]"
            />

            {/* Description */}
            <label className="mb-2 block text-sm font-bold">
            Description
            </label>
            <input
            value={transaction.description}
            onChange={(event) =>
                setTransaction({
                ...transaction,
                description: event.target.value,
                })
            }
            className="mb-5 w-full rounded-xl border border-[#F1EAE5] bg-[#FFFDFC] p-3 text-sm outline-none focus:border-[#F29979]"
            />

            {/* Category */}
            <label className="mb-2 block text-sm font-bold">
            Category
            </label>
            <input
            value={transaction.category}
            onChange={(event) =>
                setTransaction({
                ...transaction,
                category: event.target.value,
                })
            }
            className="mb-5 w-full rounded-xl border border-[#F1EAE5] bg-[#FFFDFC] p-3 text-sm outline-none focus:border-[#F29979]"
            />

            {/* Date */}
            <label className="mb-2 block text-sm font-bold">
            Date
            </label>
            <input
            type="date"
            value={transaction.date}
            onChange={(event) =>
                setTransaction({
                ...transaction,
                date: event.target.value,
                })
            }
            className="w-full rounded-xl border border-[#F1EAE5] bg-[#FFFDFC] p-3 text-sm outline-none focus:border-[#F29979]"
            />

            <p className="mt-5 text-xs text-[#AAA09A]">
            All extracted fields can be edited before saving.
            </p>
        </section>
        ) : (
        <section className="mt-6 rounded-[28px] border border-dashed border-[#E8DCD4] bg-[#FFFDFC] p-6 md:p-8">
            <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#F0EAF9] text-xl">
                ✨
            </span>

            <div>
                <h2 className="font-extrabold">
                AI Transaction Extraction
                </h2>
                <p className="mt-1 text-xs text-[#938983]">
                Waiting for extraction
                </p>
            </div>
            </div>

            <p className="mt-5 text-sm leading-6 text-[#938983]">
            MoneyOne will identify the amount, merchant,
            date, category and transaction type from your transcript.
            </p>
        </section>
        )}

        {extractionError && (
            <div className="mt-5 rounded-2xl border border-red-200 bg-red-50 p-4">
                <p className="text-sm font-bold text-red-600">
                Extraction Failed
                </p>

                <p className="mt-1 text-sm text-red-500">
                {extractionError}
                </p>
            </div>
        )}
 
         {saveError && (
            <div className="mt-5 rounded-2xl border border-red-200 bg-red-50 p-4">
                <p className="text-sm font-bold text-red-600">
                Save Failed
                </p>
                <p className="mt-1 text-sm text-red-500">
                {saveError}
                </p>
            </div>
        )}

        
        
    {/* Actions */}
    <div className="mt-7 flex flex-col gap-3 sm:flex-row">

    <button
        type="button"
        onClick={() => router.push("/capture/voice")}
        className="flex-1 rounded-full border border-[#F1EAE5] bg-white py-4 text-sm font-extrabold text-[#746B65] transition hover:bg-[#FFFDFC]"
    >
        Back to Voice
    </button>

    {!transaction ? (
        <button
        type="button"
        disabled={!transcript.trim() || isExtracting}
        onClick={handleExtraction}
        className="flex-1 rounded-full bg-gradient-to-r from-[#F29979] to-[#ED896C] py-4 text-sm font-extrabold text-white shadow-[0_8px_20px_rgba(242,153,121,0.25)] transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-40"
        >
        {isExtracting
            ? "✨ AI is analyzing..."
            : "Continue to Extraction →"}
        </button>
    ) : (
        <button
        type="button"
        onClick={handleSave}
        disabled={isSaving || isExtracting}
        className="flex-1 rounded-full bg-[#34302E] py-4 text-sm font-extrabold text-white shadow-lg transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-40"
        >
        {isSaving
            ? "Saving Transaction..."
            : "✓ Confirm Transaction"}
        </button>
    )}

    </div>


      </div>
    </main>
  );
}
