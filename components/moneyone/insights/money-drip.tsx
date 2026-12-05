
"use client";

type Transaction = {
  type: string;
  amount: number;
  date: string;
  category: string | null;
  merchant: string | null;
};

type MoneyDripProps = {
  transactions: Transaction[];
};

type MerchantSpending = {
  merchant: string;
  total: number;
  count: number;
};

const formatRM = (amount: number) =>
  `RM ${amount.toLocaleString("en-MY", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

// Calculate the 30th percentile of transaction amounts — the bottom
// tier of the user's spending counts as "small" regardless of what
// the median is. This avoids the self-defeating case where frequent
// small purchases define the median and then fail their own threshold.
const getPercentile30 = (numbers: number[]) => {
  const sorted = [...numbers].sort((a, b) => a - b);

  const index = Math.floor(sorted.length * 0.3);

  return sorted[Math.min(index, sorted.length - 1)];
};

export function MoneyDrip({ transactions }: MoneyDripProps) {
  // 1. Collect all valid expense transactions
  const validExpenses = transactions
    .filter((transaction) => {
      const amount = Number(transaction.amount);

      return (
        transaction.type === "expense" &&
        Number.isFinite(amount) &&
        amount > 0
      );
    })
    .map((transaction) => Number(transaction.amount));

  // 2. Build personal spending baseline
  const hasEnoughData = validExpenses.length >= 5;

  const spendingBaseline = hasEnoughData
    ? getPercentile30(validExpenses)
    : 0;

  // 3. Small spending = 40% of personal median
  const smallSpendingLimit = spendingBaseline;

  // 4. Group qualifying small purchases by merchant
  const merchantMap: Record<string, MerchantSpending> = {};

  transactions.forEach((transaction) => {
    const amount = Number(transaction.amount);
    const merchant = transaction.merchant?.trim();

    if (
      !hasEnoughData ||
      transaction.type !== "expense" ||
      !Number.isFinite(amount) ||
      amount <= 0 ||
      amount > smallSpendingLimit ||
      !merchant
    ) {
      return;
    }

    const key = merchant.toLowerCase().replace(/[s'.,-]/g, "");

    if (!merchantMap[key]) {
      merchantMap[key] = {
        merchant,
        total: 0,
        count: 0,
      };
    }

    merchantMap[key].total += amount;
    merchantMap[key].count += 1;
  });

  // 5. Only merchants with at least 3 small purchases qualify
  const repeatedMerchants = Object.values(merchantMap)
    .filter((item) => item.count >= 3)
    .sort((a, b) => b.total - a.total);

  const totalDrip = repeatedMerchants.reduce(
    (sum, item) => sum + item.total,
    0
  );

  const totalPurchases = repeatedMerchants.reduce(
    (sum, item) => sum + item.count,
    0
  );

  const maxTotal = repeatedMerchants[0]?.total ?? 0;

  return (
    <div className="flex h-full min-w-0 flex-col">
      {/* Heading */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-black text-[#704A3E] sm:text-xl">
            Repeated Small Purchases
          </h3>
        </div>
      </div>

      {/* Main Amount */}
      <div className="mt-4">

        {hasEnoughData ? (
          <>
            <p className="mt-1 break-words text-2xl font-black tracking-tight text-[#704A3E] sm:text-3xl">
              {formatRM(totalDrip)}
            </p>

            <div className="mt-2 flex gap-4 text-[10px] text-[#A47768]">
              <span>
                <strong className="text-[#805747]">
                  {totalPurchases}
                </strong>{" "}
                purchases
              </span>
              <span>
                <strong className="text-[#805747]">
                  {repeatedMerchants.length}
                </strong>{" "}
                merchants
              </span>
            </div>
          </>
        ) : (
          <div className="mt-2">
            <p className="text-sm font-bold text-[#805747]">
              Building your spending baseline
            </p>
            <p className="mt-1 text-[10px] text-[#A47768]">
              {validExpenses.length}/5 expense transactions recorded
            </p>
          </div>
        )}
      </div>

      {/* Merchant Ranking */}
      <div className="mt-5 flex-1">
        <p className="mb-3 text-[10px] font-bold text-[#805747]">
          TOP MERCHANTS
        </p>

        {!hasEnoughData ? (
          <p className="rounded-xl bg-white/45 px-3 py-4 text-center text-[11px] text-[#A47768]">
            More transactions needed to identify your small spending habits
          </p>
        ) : repeatedMerchants.length === 0 ? (
          <p className="rounded-xl bg-white/45 px-3 py-4 text-center text-[11px] text-[#A47768]">
            No repeated small purchases yet
          </p>
        ) : (
          <div className="space-y-3">
            {repeatedMerchants.slice(0, 4).map((item) => (
              <div key={item.merchant.toLowerCase()}>
                <div className="mb-1 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-[11px] font-bold text-[#805747]">
                      {item.merchant}
                    </p>
                    <p className="text-[9px] text-[#A47768]">
                      {item.count} visits
                    </p>
                  </div>

                  <p className="shrink-0 text-[11px] font-bold text-[#704A3E]">
                    {formatRM(item.total)}
                  </p>
                </div>

                <div className="h-1.5 overflow-hidden rounded-full bg-white/60">
                  <div
                    className="h-full rounded-full bg-[#D9957D]"
                    style={{
                      width: `${(item.total / maxTotal) * 100}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
