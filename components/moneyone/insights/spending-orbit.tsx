
"use client";

import { useState } from "react";

type Transaction = {
  type: string;
  amount: number;
  date: string;
  category: string | null;
  merchant: string | null;
};

type SpendingOrbitProps = {
  transactions: Transaction[];
};

type MerchantSpending = {
  merchant: string;
  key: string;
  total: number;
  count: number;
  transactions: Transaction[];
};

const formatRM = (amount: number) =>
  `RM ${amount.toLocaleString("en-MY", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const planetColors = [
  "#D9C9F0",
  "#F4C5B3",
  "#C6DDCA",
  "#F4DFA7",
  "#C8DCEB",
];

export function SpendingOrbit({ transactions }: SpendingOrbitProps) {
  const [selectedMerchant, setSelectedMerchant] = useState<string | null>(null);

  const merchantMap: Record<string, MerchantSpending> = {};

  transactions.forEach((transaction) => {
    const amount = Number(transaction.amount);
    const merchant = transaction.merchant?.trim();

    if (
      transaction.type !== "expense" ||
      !Number.isFinite(amount) ||
      amount <= 0 ||
      !merchant
    ) {
      return;
    }

    const key = merchant.toLowerCase();

    if (!merchantMap[key]) {
      merchantMap[key] = {
        merchant,
        key,
        total: 0,
        count: 0,
        transactions: [],
      };
    }

    merchantMap[key].total += amount;
    merchantMap[key].count += 1;
    merchantMap[key].transactions.push(transaction);
  });

  const repeatedMerchants = Object.values(merchantMap)
    .filter((item) => item.count >= 3)
    .sort((a, b) => b.total - a.total);

  const totalSpending = repeatedMerchants.reduce(
    (sum, item) => sum + item.total,
    0
  );

  const totalVisits = repeatedMerchants.reduce(
    (sum, item) => sum + item.count,
    0
  );

  const selected = repeatedMerchants.find(
    (item) => item.key === selectedMerchant
  );

  const maxTotal = repeatedMerchants[0]?.total ?? 0;
  const planets = repeatedMerchants.slice(0, 5);

  // Planets sit ON the orbit rings, by spending rank:
  // biggest spender closest to the center.
  const planetPositions = [
    { top: "50%", left: "50%", transform: "translate(-185%, -50%)" },
    { top: "50%", left: "50%", transform: "translate(72%, -50%)" },
    { top: "50%", left: "50%", transform: "translate(-50%, -195%)" },
    { top: "50%", left: "50%", transform: "translate(-50%, 92%)" },
    { top: "50%", left: "50%", transform: "translate(-275%, -50%)" },
  ];

  return (
    <div className="flex h-full min-w-0 flex-col">
      {/* Heading */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-black text-[#5E4C7B] sm:text-xl">
            Merchant Universe
          </h3>
        </div>
      </div>

      {/* Summary */}
      <div className="mt-4">
        <p className="text-[9px] font-semibold tracking-wide text-[#897BA0]">
          REPEATED MERCHANT SPENDING
        </p>

        <p className="mt-1 text-2xl font-black text-[#5E4C7B] sm:text-3xl">
          {formatRM(totalSpending)}
        </p>

        <p className="mt-1 text-[10px] text-[#897BA0]">
          {totalVisits} visits · {repeatedMerchants.length} merchants
        </p>
      </div>

      {repeatedMerchants.length === 0 ? (
        <p className="mt-5 rounded-xl bg-white/50 px-3 py-4 text-center text-[11px] text-[#897BA0]">
          No repeated merchants yet
        </p>
      ) : (
        <>
          {/* Orbit */}
          <div className="relative mx-auto mt-4 aspect-square w-full max-w-[260px]">
            <div className="absolute inset-0 rounded-full border border-dashed border-[#CBB9E3]" />
            <div className="absolute inset-[19%] rounded-full border border-dashed border-[#CBB9E3]" />
            <div className="absolute inset-[38%] rounded-full border border-[#CBB9E3]/70" />

            <div className="absolute left-1/2 top-1/2 z-10 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#B9A3D9] shadow-lg shadow-[#B9A3D9]/30 sm:h-[68px] sm:w-[68px]">
              <img src="/images/icons/planet.png" alt="" className="h-10 w-10 object-contain" />
            </div>

            {planets.map((planet, index) => {
              const size = maxTotal > 0
                ? 34 + (planet.total / maxTotal) * 18
                : 34;

              const position = planetPositions[index];

              return (
                <button
                  key={planet.key}
                  type="button"
                  title={`${planet.merchant}: ${formatRM(planet.total)}`}
                  onClick={() =>
                    setSelectedMerchant(
                      selectedMerchant === planet.key ? null : planet.key
                    )
                  }
                  className={`absolute z-20 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border-2 border-white/80 shadow-md transition-transform hover:scale-110 ${
                    selectedMerchant === planet.key
                      ? "ring-2 ring-[#806A9E] ring-offset-2"
                      : ""
                  }`}
                  style={{
                    ...position,
                    width: `${size}px`,
                    height: `${size}px`,
                    backgroundColor: planetColors[index % planetColors.length],
                  }}
                >
                  <span className="text-xs">✦</span>
                  <span className="max-w-full truncate px-1 text-[7px] font-bold text-[#51465F]">
                    {planet.merchant}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Merchant List */}
          <div className="mt-4 flex-1">
            <p className="mb-2 text-[10px] font-bold text-[#685783]">
              TOP MERCHANTS
            </p>

            <div className="space-y-2">
              {repeatedMerchants.slice(0, 4).map((item, index) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() =>
                    setSelectedMerchant(
                      selectedMerchant === item.key ? null : item.key
                    )
                  }
                  className={`flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left ${
                    selectedMerchant === item.key
                      ? "bg-white/80"
                      : "bg-white/35 hover:bg-white/60"
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{
                        backgroundColor: planetColors[index % planetColors.length],
                      }}
                    />
                    <div className="min-w-0">
                      <p className="truncate text-[11px] font-bold text-[#685783]">
                        {item.merchant}
                      </p>
                      <p className="text-[9px] text-[#897BA0]">
                        {item.count} visits
                      </p>
                    </div>
                  </div>

                  <p className="shrink-0 text-[11px] font-bold text-[#5E4C7B]">
                    {formatRM(item.total)}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* Selected Merchant */}
          {selected && (
            <div className="mt-3 rounded-xl bg-white/65 p-3">
              <div className="flex items-center justify-between gap-2">
                <p className="truncate text-xs font-bold text-[#5E4C7B]">
                  {selected.merchant}
                </p>
                <p className="shrink-0 text-xs font-black text-[#5E4C7B]">
                  {formatRM(selected.total)}
                </p>
              </div>

              <p className="mt-1 text-[10px] text-[#897BA0]">
                {selected.count} transactions · Average{" "}
                {formatRM(selected.total / selected.count)}
              </p>

              <div className="mt-2 max-h-28 space-y-2 overflow-y-auto">
                {[...selected.transactions]
                  .sort((a, b) => b.date.localeCompare(a.date))
                  .map((transaction, index) => (
                    <div
                      key={`${transaction.date}-${index}`}
                      className="flex items-center justify-between gap-2 border-t border-[#EAE2F2] pt-2"
                    >
                      <div>
                        <p className="text-[10px] text-[#897BA0]">
                          {transaction.date}
                        </p>
                        <p className="text-[10px] text-[#685783]">
                          {transaction.category || "Others"}
                        </p>
                      </div>
                      <p className="text-xs font-bold text-[#5E4C7B]">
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
