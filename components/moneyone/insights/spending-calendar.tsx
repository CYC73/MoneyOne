
"use client";

import { useEffect, useState } from "react";

type Transaction = {
  type: string;
  amount: number;
  date: string;
  category: string | null;
  merchant: string | null;
};

type SpendingCalendarProps = {
  transactions: Transaction[];
  month: string;
};

const formatRM = (amount: number) =>
  `RM ${amount.toLocaleString("en-MY", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

// Calculate median
const getMedian = (numbers: number[]) => {
  const sorted = [...numbers].sort((a, b) => a - b);

  const middle = Math.floor(sorted.length / 2);

  if (sorted.length % 2 === 0) {
    return (sorted[middle - 1] + sorted[middle]) / 2;
  }

  return sorted[middle];
};

const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function SpendingCalendar({
  transactions,
  month,
}: SpendingCalendarProps) {
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  // Reset selected date when switching months
  useEffect(() => {
    setSelectedDate(null);
  }, [month]);

  // Get today's date in Malaysia timezone
  const today = new Date();

  const todayParts = new Intl.DateTimeFormat("en-MY", {
    timeZone: "Asia/Kuala_Lumpur",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(today);

  const todayYear = todayParts.find(
    (part) => part.type === "year"
  )?.value;

  const todayMonth = todayParts.find(
    (part) => part.type === "month"
  )?.value;

  const todayDay = todayParts.find(
    (part) => part.type === "day"
  )?.value;

  const todayKey = `${todayYear}-${todayMonth}-${todayDay}`;

  // Get the selected calendar month from props
  const [calendarYear, calendarMonth] = month.split("-").map(Number);

  const displayDate = new Date(
    calendarYear,
    calendarMonth - 1,
    1
  );

  // Get the number of days in the selected month
  const daysInMonth = new Date(
    calendarYear,
    calendarMonth,
    0
  ).getDate();

  // Get the weekday of the first day
  // JavaScript: Sunday = 0, Monday = 1, ..., Saturday = 6
  // Convert it so Monday = 0
  const firstDay = new Date(
    calendarYear,
    calendarMonth - 1,
    1
  ).getDay();

  const startingDay = (firstDay + 6) % 7;

  // Group daily expenses and refunds
  const dailySpending: Record<string, number> = {};

  transactions.forEach((transaction) => {
    if (
      transaction.type !== "expense" &&
      transaction.type !== "refund"
    ) {
      return;
    }

    const amount = Number(transaction.amount);

    if (!Number.isFinite(amount) || amount <= 0) {
      return;
    }

    if (!dailySpending[transaction.date]) {
      dailySpending[transaction.date] = 0;
    }

    if (transaction.type === "expense") {
      dailySpending[transaction.date] += amount;
    } else {
      dailySpending[transaction.date] -= amount;
    }
  });

  // Get positive daily net spending values
  const spendingValues = Object.values(dailySpending).filter(
    (amount) => amount > 0
  );

  // Build personal daily spending baseline
  const hasEnoughData = spendingValues.length >= 5;

  const medianDailySpending = hasEnoughData
    ? getMedian(spendingValues)
    : 0;

  // Get heatmap color based on personal spending baseline
  const getHeatmapStyle = (amount: number) => {
    if (amount <= 0) {
      return "bg-[#FAF8F6] text-[#B5AAA3]";
    }

    // Not enough data to establish a personal baseline
    if (!hasEnoughData) {
      return "bg-[#FDF0EA] text-[#A47768]";
    }

    const intensity = amount / medianDailySpending;

    if (intensity >= 2) {
      return "bg-[#E88B70] text-white";
    }

    if (intensity >= 1.5) {
      return "bg-[#F3B29D] text-[#704638]";
    }

    if (intensity >= 1) {
      return "bg-[#F9D7CB] text-[#805E52]";
    }

    if (intensity >= 0.5) {
      return "bg-[#FDF0EA] text-[#A47768]";
    }

    return "bg-[#FAF8F6] text-[#B5AAA3]";
  };

  // Build calendar cells
  const calendarCells: (number | null)[] = [];

  for (let i = 0; i < startingDay; i++) {
    calendarCells.push(null);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    calendarCells.push(day);
  }

  // Format selected month label
  const monthLabel = new Intl.DateTimeFormat("en-MY", {
    month: "long",
    year: "numeric",
  }).format(displayDate);

  // Get selected day's transactions
  const selectedTransactions = selectedDate
    ? transactions.filter(
        (transaction) =>
          transaction.date === selectedDate &&
          (transaction.type === "expense" ||
            transaction.type === "refund")
      )
    : [];

  // Calculate selected day's net spending
  const selectedSpending = selectedTransactions.reduce(
    (sum, transaction) => {
      const amount = Number(transaction.amount);

      if (transaction.type === "expense") {
        return sum + amount;
      }

      if (transaction.type === "refund") {
        return sum - amount;
      }

      return sum;
    },
    0
  );

  // Format selected date
  const selectedDateLabel = selectedDate
    ? new Date(`${selectedDate}T00:00:00`).toLocaleDateString(
        "en-MY",
        {
          day: "numeric",
          month: "long",
          year: "numeric",
        }
      )
    : "";

  // Count spending days
  const spendingDays = Object.keys(dailySpending).filter(
    (date) => dailySpending[date] > 0
  ).length;

  return (
    <section className="mt-10">
      {/* Section Header */}
      <div className="mb-5">
        <p className="text-xs font-bold tracking-widest text-[#F29979]">
          DAILY SPENDING
        </p>

        <h2 className="mt-2 text-xl font-extrabold text-[#34302E]">
          Spending Calendar
        </h2>

        <p className="mt-1 text-sm text-[#938983]">
          Explore how your spending changes throughout the month.
        </p>
      </div>

      <div className="rounded-[28px] border border-[#F1EAE5] bg-white p-5 sm:p-7">
        {/* Calendar Header */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-extrabold text-[#34302E]">
              {monthLabel}
            </h3>

            <p className="mt-1 text-xs text-[#A49A94]">
              {hasEnoughData
                ? `Compared with your typical daily spending (${formatRM(
                    medianDailySpending
                  )})`
                : `Building your personal baseline · ${spendingValues.length}/5 spending days`}
            </p>
          </div>

          <div className="rounded-full bg-[#FDF0EA] px-4 py-2 text-xs font-bold text-[#B8755F]">
            {spendingDays} spending days
          </div>
        </div>

        {/* Weekday Labels */}
        <div className="mb-3 grid grid-cols-7 gap-2">
          {weekdays.map((day) => (
            <div
              key={day}
              className="py-2 text-center text-xs font-bold text-[#A49A94]"
            >
              {day}
            </div>
          ))}
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-2">
          {calendarCells.map((day, index) => {
            if (day === null) {
              return <div key={`empty-${index}`} />;
            }

            const dateKey = `${calendarYear}-${String(
              calendarMonth
            ).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

            const amount = dailySpending[dateKey] ?? 0;

            const isSelected = selectedDate === dateKey;
            const isToday = dateKey === todayKey;

            return (
              <button
                key={dateKey}
                type="button"
                onClick={() =>
                  setSelectedDate(
                    selectedDate === dateKey ? null : dateKey
                  )
                }
                className={`relative flex aspect-square min-w-0 flex-col items-center justify-center rounded-xl transition hover:scale-105 ${getHeatmapStyle(
                  amount
                )} ${
                  isSelected
                    ? "ring-2 ring-[#34302E] ring-offset-2"
                    : ""
                }`}
              >
                <span
                  className={`text-sm ${
                    isToday
                      ? "font-black underline underline-offset-2"
                      : "font-bold"
                  }`}
                >
                  {day}
                </span>

                {amount > 0 && (
                  <span className="mt-1 hidden text-[9px] font-bold sm:block">
                    {amount >= 100
                      ? `${Math.round(amount)}`
                      : amount.toFixed(0)}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Heatmap Legend */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-[#A49A94]">
            Lower spending
          </span>

          <div className="flex items-center gap-2">
            <span className="h-4 w-4 rounded bg-[#FAF8F6]" />
            <span className="h-4 w-4 rounded bg-[#FDF0EA]" />
            <span className="h-4 w-4 rounded bg-[#F9D7CB]" />
            <span className="h-4 w-4 rounded bg-[#F3B29D]" />
            <span className="h-4 w-4 rounded bg-[#E88B70]" />
          </div>

          <span className="text-xs text-[#A49A94]">
            Higher spending
          </span>
        </div>

        {/* Selected Date Details */}
        {selectedDate && (
          <div className="mt-8 border-t border-[#F1EAE5] pt-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold tracking-wider text-[#F29979]">
                  DAILY TRANSACTIONS
                </p>

                <h3 className="mt-2 text-lg font-extrabold text-[#34302E]">
                  {selectedDateLabel}
                </h3>
              </div>

              <div className="text-right">
                <p className="text-xs text-[#A49A94]">
                  Actual spending
                </p>

                <p className="mt-1 text-lg font-black text-[#34302E]">
                  {formatRM(selectedSpending)}
                </p>
              </div>
            </div>

            {selectedTransactions.length === 0 ? (
              <div className="mt-5 rounded-2xl bg-[#FAF8F6] p-6 text-center">
                <p className="text-2xl">🌿</p>

                <p className="mt-2 text-sm font-bold text-[#514943]">
                  No spending on this day
                </p>

                <p className="mt-1 text-xs text-[#A49A94]">
                  Try selecting another date.
                </p>
              </div>
            ) : (
              <div className="mt-5 space-y-3">
                {selectedTransactions.map((transaction, index) => (
                  <div
                    key={`${transaction.date}-${transaction.merchant}-${index}`}
                    className="flex items-center justify-between gap-3 rounded-2xl bg-[#FAF8F6] p-4"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-[#514943]">
                        {transaction.merchant || "Unknown Merchant"}
                      </p>

                      <p className="mt-1 text-xs text-[#A49A94]">
                        {transaction.category || "Others"}
                      </p>
                    </div>

                    <p
                      className={`shrink-0 text-sm font-extrabold ${
                        transaction.type === "refund"
                          ? "text-[#688571]"
                          : "text-[#514943]"
                      }`}
                    >
                      {transaction.type === "refund" ? "+" : "-"}
                      {formatRM(Number(transaction.amount))}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
