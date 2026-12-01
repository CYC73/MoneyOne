
import { createClient } from "@/lib/supabase/server";
import { TransactionsList } from "@/components/moneyone/transactions/transactions-list";
import { AppShell } from "@/components/moneyone/layout/app-shell";

export const instant = false;

export default async function TransactionsPage() {
  const supabase = await createClient();

  const {
    data: transactions,
    error,
  } = await supabase
    .from("transactions")
    .select("*")
    .order("date", { ascending: false })
    .order("created_at", { ascending: false });

  return (
    <AppShell>
      <main className="min-h-screen bg-[var(--mo-cream)] px-7 pt-12 pb-7 transition-all duration-300 sm:px-8 sm:pt-12 sm:pb-8 lg:px-12">
        <div
          className="
            mx-auto max-w-[1040px]
            transition-all duration-300
            group-data-[sidebar-collapsed=true]:max-w-[1320px]
          "
        >
          {/* Page Header */}
          <h1 className="mb-8 flex items-center gap-3 text-3xl font-extrabold text-[#34302E] sm:text-4xl">
            <span
              aria-hidden="true"
              className="h-8 w-1.5 shrink-0 rounded-full bg-[#F29979] sm:h-9"
            />
            Transactions
          </h1>

          {/* Transactions Section */}
          <section className="mt-8 rounded-[28px] border border-[#F1EAE5] bg-white p-5 sm:p-6">
            <div className="mb-5">
              <h3 className="font-extrabold">Recent Transactions</h3>

              <p className="mt-1 text-xs text-[#A49A94]">
                A quick look at your money trail
              </p>
            </div>

            {error ? (
              <p className="text-sm text-red-500">
                Failed to load transactions. Please try again.
              </p>
            ) : transactions && transactions.length > 0 ? (
              <TransactionsList transactions={transactions} />
            ) : (
              <p className="py-8 text-center text-sm text-[#A49A94]">
                No transactions yet. Start recording your money trail!
              </p>
            )}
          </section>

          {/* Footer */}
          <p className="mt-8 pb-3 text-center text-[10px] text-[#B5AAA3]">
            MoneyOne · Your money, all in one place ♡
          </p>
        </div>
      </main>
    </AppShell>
  );
}
