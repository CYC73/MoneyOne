
"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

type MonthSelectorProps = {
  month: string;
  currentMonth: string;
};

export function MonthSelector({
  month,
  currentMonth,
}: MonthSelectorProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [year, monthNumber] = month.split("-").map(Number);

  const selectedDate = new Date(year, monthNumber - 1, 1);

  // Short month format: Nov 2026
  const monthLabel = selectedDate.toLocaleDateString("en-MY", {
    month: "short",
    year: "numeric",
  });

  const changeMonth = (direction: number) => {
    const nextDate = new Date(
      year,
      monthNumber - 1 + direction,
      1
    );

    const nextMonth = [
      nextDate.getFullYear(),
      String(nextDate.getMonth() + 1).padStart(2, "0"),
    ].join("-");

    if (nextMonth > currentMonth) return;

    const params = new URLSearchParams(searchParams.toString());
    params.set("month", nextMonth);

    router.push(`${pathname}?${params.toString()}`, {
      scroll: false,
    });
  };

  const isCurrentMonth = month >= currentMonth;

  return (
    <div className="flex shrink-0 items-center gap-0.5 rounded-full border border-[#F1EAE5] bg-white px-1.5 py-1 shadow-sm">

      {/* Previous Month */}
      <button
        type="button"
        onClick={() => changeMonth(-1)}
        aria-label="Previous month"
        className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs text-[#938983] transition hover:bg-[#FDF0EA] hover:text-[#B8755F]"
      >
        ‹
      </button>

      {/* Selected Month */}
      <span className="min-w-[65px] whitespace-nowrap text-center text-[10px] font-bold text-[#887E77]">
        {monthLabel}
      </span>

      {/* Next Month */}
      <button
        type="button"
        onClick={() => changeMonth(1)}
        disabled={isCurrentMonth}
        aria-label="Next month"
        className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs text-[#938983] transition hover:bg-[#FDF0EA] hover:text-[#B8755F] disabled:cursor-not-allowed disabled:opacity-30"
      >
        ›
      </button>

    </div>
  );
}
