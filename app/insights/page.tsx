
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
          <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
            <h1 className="flex items-center gap-3 text-3xl font-extrabold text-[#34302E] sm:text-4xl">
              <span
                aria-hidden="true"
                className="h-8 w-1.5 shrink-0 rounded-full bg-[#F29979] sm:h-9"
              />
              Insights
              <img
                src="/images/icons/insights.png"
                alt=""
                className="h-10 w-10 shrink-0 object-contain sm:h-12 sm:w-12"
              />
            </h1>

            {/* Month selector lives in the title row now */}
            <MonthSelector
              month={selectedMonth}
              currentMonth={currentMonth}
            />
          </div>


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
