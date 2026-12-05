
"use client";

import { useEffect, useState } from "react";
import { CaptureNav } from "@/components/moneyone/layout/capture-nav";
import { CATEGORIES_BY_TYPE } from "@/lib/categories";
import { useRouter } from "next/navigation";
import type { Transaction } from "@/components/moneyone/types/transaction";

export default function ReviewPage() {
  const router = useRouter();

  const [transcript, setTranscript] = useState("");
  const [transaction, setTransaction] = useState<Transaction | null>(null);
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractionError, setExtractionError] = useState("");
  // Snapshot of the transcript the last extraction ran on. When the
  // user edits the transcript afterwards, Re-run becomes available.
  const [extractedFrom, setExtractedFrom] = useState("");

  // true once the user edits the transcript after the last extraction
  const transcriptEdited =
    transcript.trim() !== extractedFrom && !isExtracting;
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

  // Auto-start extraction as soon as the transcript is loaded,
  // so the user never has to press an extra button.
  useEffect(() => {
    if (transcript.trim() && !transaction && !isExtracting && !extractionError) {
      handleExtraction();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [transcript]);

    const handleExtraction = async () => {
  if (!transcript.trim()) return;
  setExtractedFrom(transcript);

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

    // Stash duplicate warnings so the transactions page can show them
    if (data.duplicateWarnings) {
      sessionStorage.setItem(
        "moneyone_duplicate_warnings",
        JSON.stringify(data.duplicateWarnings)
      );
    }

    // Confirm-time: mark any source images processed (voice flow has
    // no image hashes, so this is a safe no-op there).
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

    // Go to Transactions page
    await router.refresh();
    await new Promise((resolve) => setTimeout(resolve, 400));
    router.push("/transactions?t=" + Date.now());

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
    <main className="min-h-screen bg-[var(--mo-cream)] px-5 py-8 text-[#34302E] md:px-10 pb-28">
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
          <h1 className="flex items-center gap-3 pl-2 text-3xl font-extrabold md:text-4xl">
            Review Entry
            <img
              src="/images/icons/review.png"
              alt=""
              className="h-10 w-10 shrink-0 object-contain sm:h-12 sm:w-12"
            />
          </h1>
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


        </section>

        {/* AI Extraction Placeholder */}
         

        {/* AI Extraction / Transaction Details */}
        {transaction ? (
        <section className="mt-6 rounded-[28px] border border-[#F1EAE5] bg-white p-6 shadow-[0_8px_30px_rgba(70,50,40,0.05)] md:p-8">
            <div className="mb-6">
            <h2 className="text-xl font-extrabold">
                Extracted Details
            </h2>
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
            <select
            value={transaction.category}
            onChange={(event) =>
                setTransaction({
                ...transaction,
                category: event.target.value,
                })
            }
            className="mb-5 w-full rounded-xl border border-[#F1EAE5] bg-[#FFFDFC] p-3 text-sm outline-none focus:border-[#F29979]"
            >
            {(CATEGORIES_BY_TYPE[transaction.type] ??
                CATEGORIES_BY_TYPE.expense
            ).map((option) => (
                <option key={option} value={option}>
                {option}
                </option>
            ))}
            </select>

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

        </section>
        ) : null}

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


    {!transaction ? (
        <button
        type="button"
        disabled={!transcript.trim() || isExtracting}
        onClick={handleExtraction}
        className="flex-1 rounded-full bg-gradient-to-r from-[#F29979] to-[#ED896C] py-4 text-sm font-extrabold text-white shadow-[0_8px_20px_rgba(242,153,121,0.25)] transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-40"
        >
        {isExtracting ? "✨ AI is analyzing..." : "Re-run Extraction"}
        </button>
    ) : (
        <>
        {transcriptEdited && !isExtracting && (
            <button
            type="button"
            onClick={handleExtraction}
            className="flex-1 rounded-full border border-[#F29979]/60 bg-white py-4 text-sm font-extrabold text-[#C77C62] transition hover:bg-[#FDF0EA] disabled:cursor-not-allowed disabled:opacity-40"
            >
            Re-run Extraction
            </button>
        )}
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
        </>
    )}

    </div>


      </div>
          <CaptureNav />
    </main>
  );
}
