
import { CategoryBreakdown } from "@/components/moneyone/insights/category-breakdown";
import { createClient } from "@/lib/supabase/server";
import { SpendingCalendar } from "@/components/moneyone/insights/spending-calendar";
import { SpendingUniverse } from "@/components/moneyone/insights/spending-universe";
import { MonthSelector } from "@/components/moneyone/month-selector";
import { AppShell } from "@/components/moneyone/layout/app-shell";

export const instant = false;

export default async function InsightsPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string }>;
}) {
  const supabase = await createClient();

  // 1. Fetch transactions from Supabase
  const { data: transactions, error } = await supabase
    .from("transactions")
    .select("type, amount, date, category, merchant")
    .order("date", { ascending: false });

  if (error) {
    throw new Error("Failed to load insights transactions");
  }

  // 2. Get current month in Malaysia timezone
  const dateParts = new Intl.DateTimeFormat("en-MY", {
    timeZone: "Asia/Kuala_Lumpur",
    year: "numeric",
    month: "2-digit",
  }).formatToParts(new Date());

  const year = dateParts.find((part) => part.type === "year")?.value;
  const month = dateParts.find((part) => part.type === "month")?.value;

  const currentMonth = `${year}-${month}`;

  // Read selected month from URL
  const params = await searchParams;
  const requestedMonth = params.month;

  // Validate selected month
  const isValidMonth =
    typeof requestedMonth === "string" &&
    /^\d{4}-(0[1-9]|1[0-2])$/.test(requestedMonth) &&
    requestedMonth <= currentMonth;

  const selectedMonth = isValidMonth
    ? requestedMonth
    : currentMonth;

  // Format selected month label
  const [selectedYear, selectedMonthNumber] = selectedMonth
    .split("-")
    .map(Number);

  const selectedDate = new Date(
    selectedYear,
    selectedMonthNumber - 1,
    1
  );

  const selectedMonthLabel = new Intl.DateTimeFormat("en-MY", {
    timeZone: "Asia/Kuala_Lumpur",
    month: "long",
    year: "numeric",
  }).format(selectedDate);

  // 3. Filter selected month's transactions
  const monthlyTransactions = (transactions ?? []).filter(
    (transaction) => transaction.date.startsWith(selectedMonth)
  );

  // 4. Calculate total income
  const totalIncome = monthlyTransactions
    .filter((transaction) => transaction.type === "income")
    .reduce((sum, transaction) => sum + Number(transaction.amount), 0);

  // 5. Calculate actual expenses
  const monthlyExpenses = monthlyTransactions
    .filter((transaction) => transaction.type === "expense")
    .reduce((sum, transaction) => sum + Number(transaction.amount), 0);

  const monthlyRefunds = monthlyTransactions
    .filter((transaction) => transaction.type === "refund")
    .reduce((sum, transaction) => sum + Number(transaction.amount), 0);

  const actualExpenses = monthlyExpenses - monthlyRefunds;

  // 6. Calculate net cash flow
  const netCashFlow = totalIncome - actualExpenses;

  // 7. Format Malaysian Ringgit
  const formatRM = (amount: number) =>
    `RM ${amount.toLocaleString("en-MY", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  return (
    <AppShell>
      <main className="min-h-screen bg-[var(--mo-cream)] px-7 pt-12 pb-6 transition-all duration-300 sm:px-8 sm:pt-12 sm:pb-8 lg:px-12">
        <div
          className="
            mx-auto max-w-[1040px]
            transition-all duration-300
            group-data-[sidebar-collapsed=true]:max-w-[1320px]
          "
        >

          {/* Page Header */}
          <div className="mb-7">
            <p className="text-[10px] font-bold tracking-[0.18em] text-[#F29979] sm:text-xs">
              MONEYONE · INSIGHTS
            </p>

            <h1 className="mt-2 text-2xl font-extrabold text-[#34302E] sm:text-3xl">
              Insights Observatory 🔭
            </h1>

            <p className="mt-2 max-w-lg text-xs leading-5 text-[#938983] sm:text-sm">
              Discover where your money goes and uncover hidden spending habits.
            </p>
          </div>

          {/* Financial Overview */}
          <section>
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-extrabold text-[#34302E] sm:text-lg">
                  Financial Overview
                </h2>

                <p className="mt-1 text-[10px] text-[#938983] sm:text-xs">
                  Your financial snapshot
                </p>
              </div>

              <MonthSelector
                month={selectedMonth}
                currentMonth={currentMonth}
              />
            </div>

            {/* Mobile: 2 columns | Desktop: 3 columns */}
            <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-3">

              {/* Net Cash Flow - Main Tile */}
              <div className="col-span-2 flex flex-col justify-between rounded-[22px] border border-white/80 bg-[#F0EAF9] p-4 sm:rounded-[26px] sm:p-5 lg:col-span-1">
                <div className="flex items-center justify-between">
                  <p className="text-[10px] font-bold tracking-wide text-[#806B9B] sm:text-xs">
                    NET CASH FLOW
                  </p>

                  <span className="text-lg sm:text-xl">💜</span>
                </div>

                <div className="mt-3">
                  <p className="text-2xl font-black tracking-tight text-[#62517D] sm:text-3xl">
                    {netCashFlow >= 0 ? "+" : "-"}{" "}
                    {formatRM(Math.abs(netCashFlow))}
                  </p>

                  <p className="mt-1 text-[10px] text-[#827694] sm:text-xs">
                    Income minus actual expenses
                  </p>
                </div>
              </div>

              {/* Total Income */}
              <div className="flex flex-col justify-between rounded-[22px] border border-white/80 bg-[#E9F2EB] p-4 sm:rounded-[26px] sm:p-5">
                <div className="flex items-center justify-between gap-1">
                  <p className="text-[10px] font-bold tracking-wide text-[#688571] sm:text-xs">
                    INCOME
                  </p>

                  <span className="text-base sm:text-xl">🌱</span>
                </div>

                <div className="mt-3">
                  <p className="break-words text-lg font-black tracking-tight text-[#42664D] sm:text-2xl">
                    {formatRM(totalIncome)}
                  </p>

                  <p className="mt-1 text-[10px] text-[#7F9B85]">
                    Money received
                  </p>
                </div>
              </div>

              {/* Actual Expenses */}
              <div className="flex flex-col justify-between rounded-[22px] border border-white/80 bg-[#FCE9E2] p-4 sm:rounded-[26px] sm:p-5">
                <div className="flex items-center justify-between gap-1">
                  <p className="text-[10px] font-bold tracking-wide text-[#AD7561] sm:text-xs">
                    EXPENSES
                  </p>

                  <span className="text-base sm:text-xl">🛍️</span>
                </div>

                <div className="mt-3">
                  <p className="break-words text-lg font-black tracking-tight text-[#A45E49] sm:text-2xl">
                    {formatRM(actualExpenses)}
                  </p>

                  <p className="mt-1 text-[10px] text-[#BD8B79]">
                    After refunds
                  </p>
                </div>
              </div>

            </div>
          </section>

          {/* Category Breakdown */}
          <CategoryBreakdown transactions={monthlyTransactions} />

          {/* Spending Calendar */}
          <SpendingCalendar
            transactions={monthlyTransactions}
            month={selectedMonth}
          />

          {/* Spending Universe */}
          <SpendingUniverse transactions={monthlyTransactions} />

          {/* Footer */}
          <p className="mt-10 text-center text-[10px] text-[#B5AAA3]">
            MoneyOne · Understand your money, one insight at a time ♡
          </p>

        </div>
      </main>
    </AppShell>
  );
}
