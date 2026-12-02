
import { createClient } from "@/lib/supabase/server";
import { MonthSelector } from "@/components/moneyone/month-selector";
import { AppShell } from "@/components/moneyone/layout/app-shell";
import { MascotBuddy } from "@/components/moneyone/dashboard/mascot-buddy";
import { AccountManager } from "@/components/moneyone/wallet/account-manager";

export const instant = false;

export default async function WalletPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string }>;
}) {
  const supabase = await createClient();

  // 1. Fetch all transactions from Supabase
  const { data: transactions, error } = await supabase
    .from("transactions")
    .select("type, amount, date");

  if (error) {
    throw new Error("Failed to load wallet transactions");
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

  // Create selected month's date
  const [selectedYear, selectedMonthNumber] = selectedMonth
    .split("-")
    .map(Number);

  const selectedDate = new Date(
    selectedYear,
    selectedMonthNumber - 1,
    1
  );

  // Format selected month label
  const selectedMonthLabel = new Intl.DateTimeFormat("en-MY", {
    timeZone: "Asia/Kuala_Lumpur",
    month: "long",
    year: "numeric",
  }).format(selectedDate);

  // 3. Calculate all-time tracked balance
  const allTimeIncome = transactions
    .filter((transaction) => transaction.type === "income")
    .reduce((sum, transaction) => sum + Number(transaction.amount), 0);

  const allTimeExpenses = transactions
    .filter((transaction) => transaction.type === "expense")
    .reduce((sum, transaction) => sum + Number(transaction.amount), 0);

  const allTimeRefunds = transactions
    .filter((transaction) => transaction.type === "refund")
    .reduce((sum, transaction) => sum + Number(transaction.amount), 0);

  const trackedBalance =
    allTimeIncome - (allTimeExpenses - allTimeRefunds);

  // 4. Filter selected month's transactions
  const monthlyTransactions = transactions.filter((transaction) =>
    transaction.date.startsWith(selectedMonth)
  );

  // 5. Calculate monthly income
  const totalIncome = monthlyTransactions
    .filter((transaction) => transaction.type === "income")
    .reduce((sum, transaction) => sum + Number(transaction.amount), 0);

  // 6. Calculate monthly actual expenses
  const monthlyExpenses = monthlyTransactions
    .filter((transaction) => transaction.type === "expense")
    .reduce((sum, transaction) => sum + Number(transaction.amount), 0);

  const monthlyRefunds = monthlyTransactions
    .filter((transaction) => transaction.type === "refund")
    .reduce((sum, transaction) => sum + Number(transaction.amount), 0);

  const actualExpenses = monthlyExpenses - monthlyRefunds;

  // 7. Calculate monthly net cash flow
  const netCashFlow = totalIncome - actualExpenses;

  // 8. Format Malaysian Ringgit
  const formatRM = (amount: number) =>
    `RM ${amount.toLocaleString("en-MY", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  return (
    <AppShell>
      <main className="min-h-screen bg-[var(--mo-cream)] px-7 pt-12 pb-8 sm:px-8 sm:pt-12 sm:pb-8 lg:px-12 transition-all duration-300">
        <div
          className="
            mx-auto max-w-6xl
            transition-all duration-300
            group-data-[sidebar-collapsed=true]:max-w-[1320px]
          "
        >

          {/* Page Header */}
          <div className="mb-10 flex items-center gap-3">
            <h1 className="flex items-center gap-3 text-3xl font-extrabold text-[#34302E] sm:text-4xl">
              <span
                aria-hidden="true"
                className="h-8 w-1.5 shrink-0 rounded-full bg-[#F29979] sm:h-9"
              />
              Wallet
            </h1>
            {/* Mascot right beside the title on mobile (corner version on desktop) */}
            <span className="ml-6"><MascotBuddy variant="inline" /></span>
          </div>

          {/* Wallet + Financial Overview */}
          <section className="grid gap-5 xl:grid-cols-[1.15fr_0.85fr]">

            {/* Wallet Hero */}
            <div className="relative min-h-[430px] overflow-hidden rounded-[30px] border border-white/80 bg-gradient-to-br from-[#FCE8DE] via-[#FDF0EA] to-[#F5DED4] p-6 shadow-[0_18px_45px_rgba(155,91,67,0.10)] sm:p-8">

              {/* Background Glow */}
              <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/60 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-20 left-1/4 h-64 w-64 rounded-full bg-[#E9A58D]/30 blur-3xl" />

              {/* Wallet Header */}
              <div className="relative z-10 flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <p className="whitespace-nowrap text-[clamp(11px,3.2vw,14px)] font-bold text-[#956E60]">
                    YOUR MONEY WALLET
                  </p>

                  <p className="mt-1 text-xs text-[#AC897C]">
                    A little home for your finances
                  </p>
                </div>

                <span className="shrink-0 whitespace-nowrap rounded-full border border-white/80 bg-white/60 px-3 py-1.5 text-[10px] font-bold text-[#B87961] backdrop-blur-xl">
                  ✦ MY WALLET
                </span>
              </div>

              {/* 3D Animated Wallet */}
              <div className="relative mx-auto mt-8 flex h-[290px] w-full max-w-[460px] items-center justify-center">

                {/* Wallet Shadow */}
                <div className="mo-wallet-shadow" />

                {/* Main Wallet */}
                <div className="mo-wallet-3d">

                  {/* Thick Bottom and Side Layer */}
                  <div className="mo-wallet-depth" />

                  {/* Wallet Front */}
                  <div className="mo-wallet-face">

                    {/* Stitching */}
                    <div className="mo-wallet-stitch" />

                    {/* Card content: flow layout so text can never
                        drift outside the card regardless of transforms */}
                    <div className="mo-wallet-content">
                      <p className="mo-wallet-brand">
                        MONEYONE WALLET
                      </p>

                      <div className="mo-wallet-balance">
                        <p>TRACKED BALANCE</p>
                        <h2>{formatRM(trackedBalance)}</h2>
                      </div>
                    </div>

                    {/* Front Pocket */}
                    <div className="mo-wallet-pocket" />

                    {/* Wallet Clasp */}
                    <div className="mo-wallet-clasp">
                      <div />
                    </div>

                  </div>
                </div>

                {/* Floating Coins */}
                <div className="mo-wallet-coin mo-wallet-coin-one">
                  $
                </div>

                <div className="mo-wallet-coin mo-wallet-coin-two">
                  $
                </div>

                {/* Sparkles */}
                <div className="mo-wallet-sparkle mo-wallet-sparkle-one">
                  ✦
                </div>

                <div className="mo-wallet-sparkle mo-wallet-sparkle-two">
                  ✧
                </div>
              </div>
            </div>

            {/* Financial Overview */}
            <div>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-base font-extrabold text-[#34302E]">
                  Financial Overview
                </h2>

                <MonthSelector
                  month={selectedMonth}
                  currentMonth={currentMonth}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">

                {/* Total Income */}
                <div className="flex flex-col gap-4 rounded-[26px] border border-white/70 bg-[#E9F2EB]/80 p-5 shadow-[0_8px_25px_rgba(70,100,75,0.05)] backdrop-blur-xl">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/70">
                    {/* Income: sticker icon (AI-generated set) */}
                    <img
                      src="/images/icons/income.png"
                      alt=""
                      className="h-8 w-8 object-contain"
                    />
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-[#688571]">
                      TOTAL INCOME
                    </p>

                    <p className="mt-1 text-xl font-black text-[#42664D] sm:text-2xl">
                      {formatRM(totalIncome)}
                    </p>
                  </div>
                </div>

                {/* Actual Expenses */}
                <div className="flex flex-col gap-4 rounded-[26px] border border-white/70 bg-[#FCE9E2]/80 p-5 shadow-[0_8px_25px_rgba(155,91,67,0.05)] backdrop-blur-xl">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/70">
                    {/* Spending: sticker icon (AI-generated set) */}
                    <img
                      src="/images/icons/expenses.png"
                      alt=""
                      className="h-8 w-8 object-contain"
                    />
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-[#AD7561]">
                      ACTUAL EXPENSES
                    </p>

                    <p className="mt-1 text-xl font-black text-[#A45E49] sm:text-2xl">
                      {formatRM(actualExpenses)}
                    </p>
                  </div>
                </div>

                {/* Net Cash Flow */}
                <div className="col-span-2 flex items-center justify-between rounded-[26px] border border-white/70 bg-white/65 p-5 shadow-[0_8px_25px_rgba(70,50,40,0.05)] backdrop-blur-xl">
                  <div>
                    <p className="text-xs font-semibold text-[#9383AA]">
                      NET CASH FLOW
                    </p>

                    <p className="mt-1 text-2xl font-black text-[#62517D]">
                      {netCashFlow >= 0 ? "+" : "-"} {formatRM(Math.abs(netCashFlow))}
                    </p>
                  </div>

                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F0EAF9]">
                    {/* Cash flow: sticker icon (AI-generated set) */}
                    <img
                      src="/images/icons/cashflow.png"
                      alt=""
                      className="h-9 w-9 object-contain"
                    />
                  </div>
                </div>

              </div>
            </div>
          </section>

          {/* My Accounts manager */}
          <div className="mx-6 mt-8 lg:mr-48 lg:max-w-[50%]">
            <AccountManager />
          </div>

        </div>
      </main>
      <MascotBuddy />
    </AppShell>
  );
}
