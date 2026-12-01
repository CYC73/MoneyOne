
"use client";

import { useEffect, useState } from "react";

// One-time banner showing possible-duplicate warnings stashed by the
// capture flow. Reads and clears sessionStorage on mount.
export function DuplicateWarningsBanner() {
  const [warnings, setWarnings] = useState<string[]>([]);

  useEffect(() => {
    const stored = sessionStorage.getItem("moneyone_duplicate_warnings");
    if (stored) {
      try {
        setWarnings(JSON.parse(stored));
      } catch {
        // ignore malformed data
      }
      sessionStorage.removeItem("moneyone_duplicate_warnings");
    }
  }, []);

  if (warnings.length === 0) return null;

  return (
    <div className="mb-5 rounded-2xl border border-amber-200 bg-amber-50 p-4">
      <p className="text-sm font-extrabold text-amber-800">
        Possible duplicate transactions saved
      </p>
      <ul className="mt-2 space-y-1 text-xs leading-relaxed text-amber-700">
        {warnings.map((warning, index) => (
          <li key={index}>• {warning}</li>
        ))}
      </ul>
      <p className="mt-2 text-[11px] text-amber-600">
        They were saved as requested. Delete them here if they are actually duplicates.
      </p>
    </div>
  );
}