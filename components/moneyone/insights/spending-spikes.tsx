
"use client";

import { useState } from "react";

type Transaction = {
  type: string;
  amount: number;
  date: string;
  category: string | null;
  merchant: string | null;
};

type SpendingSpikesProps = {
  transactions: Transaction[];
};

type DailySpending = {
  date: string;
  amount: number;
  transactions: Transaction[];
  isSpike: boolean;
};

const formatRM = (amount: number) =>
  `RM ${amount.toLocaleString("en-MY", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const formatDate = (date: string) => {
  const [year, month, day] = date.split("-").map(Number);

  return new Date(year, month - 1, day).toLocaleDateString("en-MY", {
    day: "numeric",
    month: "short",
  });
};

const formatFullDate = (date: string) => {
  const [year, month, day] = date.split("-").map(Number);

  return new Date(year, month - 1, day).toLocaleDateString("en-MY", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

export function SpendingSpikes({ transactions }: SpendingSpikesProps) {
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const dailyMap: Record<string, DailySpending> = {};

  transactions.forEach((transaction) => {
    if (transaction.type !== "expense") return;

    const amount = Number(transaction.amount);

    if (!Number.isFinite(amount) || amount <= 0) return;

    if (!dailyMap[transaction.date]) {
      dailyMap[transaction.date] = {
        date: transaction.date,
        amount: 0,
        transactions: [],
        isSpike: false,
      };
    }

    dailyMap[transaction.date].amount += amount;
    dailyMap[transaction.date].transactions.push(transaction);
  });

  const dailyData = Object.values(dailyMap).sort((a, b) =>
    a.date.localeCompare(b.date)
  );

  const totalSpending = dailyData.reduce(
    (sum, day) => sum + day.amount,
    0
  );

  const averageSpending =
    dailyData.length > 0 ? totalSpending / dailyData.length : 0;

  dailyData.forEach((day) => {
    day.isSpike =
      averageSpending > 0 && day.amount >= averageSpending * 2;
  });

  const spikeDays = dailyData.filter((day) => day.isSpike);

  const highestDay = [...dailyData].sort(
    (a, b) => b.amount - a.amount
  )[0];

  const maxAmount = Math.max(0, ...dailyData.map((day) => day.amount));

  const selected = dailyData.find((day) => day.date === selectedDate);

  const getBarHeight = (amount: number) => {
    if (maxAmount === 0) return 0;
    return Math.max((amount / maxAmount) * 100, 5);
  };

  return (
    <div className="flex h-full min-w-0 flex-col">
      {/* Heading */}
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-[9px] font-bold tracking-[0.14em] text-[#688571]">
            03 · SPENDING SPIKES
          </p>
          <h3 className="mt-1 text-base font-black text-[#42664D] sm:text-xl">
            Daily spending
          </h3>
        </div>

        <div className="rounded-xl bg-white/55 px-3 py-2 text-center">
          <p className="text-[9px] text-[#7F9B85]">SPIKES</p>
          <p className="text-xl font-black text-[#42664D]">
            {spikeDays.length}
          </p>
        </div>
      </div>

      {dailyData.length === 0 ? (
        <p className="mt-4 rounded-xl bg-white/45 px-3 py-5 text-center text-[11px] text-[#7F9B85]">
          No spending data yet
        </p>
      ) : (
        <>
          {/* Chart */}
          <div className="mt-4 rounded-xl bg-white/45 p-3">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-[10px] font-bold text-[#56765F]">
                DAILY TREND
              </p>
              <p className="text-[9px] text-[#7F9B85]">
                Tap a bar
              </p>
            </div>

            <div className="flex h-28 items-end gap-1 overflow-x-auto pb-1 sm:h-36 sm:gap-1.5">
              {dailyData.map((day) => {
                const isSelected = selectedDate === day.date;

                return (
                  <button
                    key={day.date}
                    type="button"
                    title={`${day.date}: ${formatRM(day.amount)}`}
                    onClick={() =>
                      setSelectedDate(isSelected ? null : day.date)
                    }
                    className="group flex h-full min-w-[24px] flex-1 flex-col items-center justify-end gap-1.5"
                  >
                    <div className="flex h-full w-full items-end justify-center">
                      <div
                        className={`w-full max-w-8 rounded-t-md transition-all ${
                          day.isSpike ? "bg-[#E88B70]" : "bg-[#A9C8AF]"
                        } ${
                          isSelected
                            ? "ring-2 ring-[#42664D] ring-offset-1"
                            : "group-hover:opacity-75"
                        }`}
                        style={{
                          height: `${getBarHeight(day.amount)}%`,
                        }}
                      />
                    </div>

                    <span
                      className={`whitespace-nowrap text-[8px] ${
                        isSelected
                          ? "font-black text-[#42664D]"
                          : "text-[#7F9B85]"
                      }`}
                    >
                      {formatDate(day.date)}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-3 flex items-center justify-between border-t border-[#D5E4D8] pt-2">
              <span className="flex items-center gap-1.5 text-[9px] text-[#688571]">
                <span className="h-2 w-2 rounded-sm bg-[#A9C8AF]" />
                Normal
              </span>
              <span className="flex items-center gap-1.5 text-[9px] text-[#688571]">
                <span className="h-2 w-2 rounded-sm bg-[#E88B70]" />
                2× average or more
              </span>
            </div>
          </div>

          {/* Summary */}
          <div className="mt-3 grid grid-cols-2 gap-2">
            <div className="rounded-xl bg-white/55 p-3">
              <p className="text-[9px] font-semibold text-[#7F9B85]">
                HIGHEST DAY
              </p>
              <p className="mt-1 break-words text-base font-black text-[#42664D]">
                {formatRM(highestDay.amount)}
              </p>
              <p className="mt-1 text-[9px] text-[#7F9B85]">
                {formatDate(highestDay.date)}
              </p>
            </div>

            <div className="rounded-xl bg-white/55 p-3">
              <p className="text-[9px] font-semibold text-[#7F9B85]">
                DAILY AVERAGE
              </p>
              <p className="mt-1 break-words text-base font-black text-[#42664D]">
                {formatRM(averageSpending)}
              </p>
              <p className="mt-1 text-[9px] text-[#7F9B85]">
                {dailyData.length} active days
              </p>
            </div>
          </div>

          {/* Selected Day */}
          {selected && (
            <div className="mt-3 rounded-xl bg-white/65 p-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold text-[#42664D]">
                  {formatFullDate(selected.date)}
                </p>
                <p className="shrink-0 text-xs font-black text-[#42664D]">
                  {formatRM(selected.amount)}
                </p>
              </div>

              <div className="mt-2 max-h-32 space-y-2 overflow-y-auto">
                {selected.transactions.map((transaction, index) => (
                  <div
                    key={`${transaction.date}-${transaction.merchant}-${index}`}
                    className="flex items-center justify-between gap-2 border-t border-[#E5EEE7] pt-2"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-[10px] font-bold text-[#514943]">
                        {transaction.merchant || "Unknown Merchant"}
                      </p>
                      <p className="text-[9px] text-[#938983]">
                        {transaction.category || "Others"}
                      </p>
                    </div>

                    <p className="shrink-0 text-[10px] font-bold text-[#514943]">
                      {formatRM(Number(transaction.amount))}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
