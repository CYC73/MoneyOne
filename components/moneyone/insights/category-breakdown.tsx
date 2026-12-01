
"use client";

import { useState } from "react";

type Transaction = {
  type: string;
  amount: number;
  date: string;
  category: string | null;
  merchant: string | null;
};

type CategoryBreakdownProps = {
  transactions: Transaction[];
};

const categoryStyles: Record<string, { color: string; icon: string }> = {
  "Food & Dining": { color: "#F29979", icon: "🍜" },
  Shopping: { color: "#BCA9DD", icon: "🛍️" },
  Transport: { color: "#A9C8AF", icon: "🚕" },
  Entertainment: { color: "#F2CF85", icon: "🎬" },
  Bills: { color: "#91B8D4", icon: "🧾" },
  Health: { color: "#E5A8B5", icon: "💊" },
  Education: { color: "#9AB6D9", icon: "📚" },
  Others: { color: "#B9B1AA", icon: "📦" },
};

const defaultStyle = {
  color: "#B9B1AA",
  icon: "📦",
};

// Normalize similar category names
function normalizeCategory(category: string | null): string {
  const value = category?.trim().toLowerCase() || "others";

  const categoryAliases: Record<string, string> = {
    food: "Food & Dining",
    "food & drink": "Food & Dining",
    "food and drink": "Food & Dining",
    "food & dining": "Food & Dining",
    "food dining": "Food & Dining",
    dining: "Food & Dining",
    restaurant: "Food & Dining",
    restaurants: "Food & Dining",

    transportation: "Transport",
    travel: "Transport",

    medical: "Health",
    healthcare: "Health",

    utility: "Bills",
    utilities: "Bills",
  };

  return categoryAliases[value] ?? (category?.trim() || "Others");
}

const formatRM = (amount: number) =>
  `RM ${amount.toLocaleString("en-MY", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export function CategoryBreakdown({
  transactions,
}: CategoryBreakdownProps) {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(
    null
  );

  // 1. Group expenses and refunds by normalized category
  const categoryMap: Record<
    string,
    {
      expenses: number;
      refunds: number;
      transactions: Transaction[];
    }
  > = {};

  transactions.forEach((transaction) => {
    if (
      transaction.type !== "expense" &&
      transaction.type !== "refund"
    ) {
      return;
    }

    const category = normalizeCategory(transaction.category);

    if (!categoryMap[category]) {
      categoryMap[category] = {
        expenses: 0,
        refunds: 0,
        transactions: [],
      };
    }

    const amount = Number(transaction.amount);

    if (transaction.type === "expense") {
      categoryMap[category].expenses += amount;
    } else {
      categoryMap[category].refunds += amount;
    }

    categoryMap[category].transactions.push(transaction);
  });

  // 2. Calculate actual spending for each category
  const categories = Object.entries(categoryMap)
    .map(([name, data]) => ({
      name,
      amount: data.expenses - data.refunds,
      transactions: data.transactions,
      transactionCount: data.transactions.filter(
        (transaction) => transaction.type === "expense"
      ).length,
    }))
    .filter((category) => category.amount > 0)
    .sort((a, b) => b.amount - a.amount);

  // 3. Calculate total spending
  const totalSpending = categories.reduce(
    (sum, category) => sum + category.amount,
    0
  );

  // 4. Calculate percentage and donut chart segments
  let currentAngle = 0;

  const chartCategories = categories.map((category) => {
    const percent =
      totalSpending > 0
        ? (category.amount / totalSpending) * 100
        : 0;

    const startAngle = currentAngle;
    currentAngle += percent * 3.6;

    return {
      ...category,
      percent,
      startAngle,
      endAngle: currentAngle,
      style: categoryStyles[category.name] ?? defaultStyle,
    };
  });

  // 5. Get selected category details
  const selected = chartCategories.find(
    (category) => category.name === selectedCategory
  );

  return (
    <section className="mt-10">
      {/* Section Header */}
      <div className="mb-5">
        <p className="text-xs font-bold tracking-widest text-[#F29979]">
          SPENDING ANALYSIS
        </p>

        <h2 className="mt-2 text-xl font-extrabold text-[#34302E]">
          Category Breakdown
        </h2>

        <p className="mt-1 text-sm text-[#938983]">
          See where your money goes this month.
        </p>
      </div>

      <div className="rounded-[28px] border border-[#F1EAE5] bg-white p-5 sm:p-7">
        {categories.length === 0 ? (
          <div className="py-12 text-center">
            <div className="text-4xl">🪴</div>

            <p className="mt-4 font-bold text-[#34302E]">
              No spending records yet
            </p>

            <p className="mt-2 text-sm text-[#938983]">
              Your category breakdown will appear once you record expenses.
            </p>
          </div>
        ) : (
          <>
            {/* Donut Chart + Category List */}
            <div className="grid items-center gap-8 md:grid-cols-[0.9fr_1.1fr]">

              {/* Donut Chart */}
              <div className="flex justify-center">
                <div
                  className="relative flex h-56 w-56 items-center justify-center rounded-full"
                  style={{
                    background: `conic-gradient(${chartCategories
                      .map(
                        (category) =>
                          `${category.style.color} ${category.startAngle}deg ${category.endAngle}deg`
                      )
                      .join(", ")})`,
                  }}
                >
                  <div className="flex h-36 w-36 flex-col items-center justify-center rounded-full bg-white">
                    <p className="text-[10px] font-bold tracking-wider text-[#A49A94]">
                      TOTAL SPENDING
                    </p>

                    <p className="mt-2 text-xl font-black text-[#34302E]">
                      {formatRM(totalSpending)}
                    </p>

                    <p className="mt-1 text-[10px] text-[#A49A94]">
                      This month
                    </p>
                  </div>
                </div>
              </div>

              {/* Category List */}
              <div className="space-y-2">
                {chartCategories.map((category) => (
                  <button
                    key={category.name}
                    type="button"
                    onClick={() =>
                      setSelectedCategory(
                        selectedCategory === category.name
                          ? null
                          : category.name
                      )
                    }
                    className={`w-full rounded-2xl border p-4 text-left transition ${
                      selectedCategory === category.name
                        ? "border-[#F29979] bg-[#FDF5F1]"
                        : "border-transparent bg-[#FAF8F6] hover:border-[#F1EAE5]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span
                          className="h-3 w-3 rounded-full"
                          style={{
                            backgroundColor: category.style.color,
                          }}
                        />

                        <span className="text-sm">
                          {category.style.icon}
                        </span>

                        <span className="text-sm font-bold text-[#514943]">
                          {category.name}
                        </span>
                      </div>

                      <span className="text-sm font-extrabold text-[#34302E]">
                        {formatRM(category.amount)}
                      </span>
                    </div>

                    <div className="mt-2 flex justify-between pl-6">
                      <span className="text-xs text-[#A49A94]">
                        {category.transactionCount} transactions
                      </span>

                      <span className="text-xs font-bold text-[#938983]">
                        {category.percent.toFixed(1)}%
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Selected Category Details */}
            {selected && (
              <div className="mt-8 border-t border-[#F1EAE5] pt-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold tracking-wider text-[#F29979]">
                      CATEGORY DETAILS
                    </p>

                    <h3 className="mt-2 text-lg font-extrabold text-[#34302E]">
                      {selected.style.icon} {selected.name}
                    </h3>
                  </div>

                  <div className="text-right">
                    <p className="text-xs text-[#A49A94]">
                      Actual spending
                    </p>

                    <p className="mt-1 text-lg font-black text-[#34302E]">
                      {formatRM(selected.amount)}
                    </p>
                  </div>
                </div>

                <div className="mt-5 space-y-3">
                  {[...selected.transactions]
                    .sort((a, b) => b.date.localeCompare(a.date))
                    .map((transaction, index) => (
                      <div
                        key={`${transaction.date}-${transaction.merchant}-${index}`}
                        className="flex items-center justify-between gap-3 rounded-2xl bg-[#FAF8F6] p-4"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-[#514943]">
                            {transaction.merchant || "Unknown Merchant"}
                          </p>

                          <p className="mt-1 text-xs text-[#A49A94]">
                            {transaction.date}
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
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
