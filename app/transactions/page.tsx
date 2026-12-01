
import { createClient } from "@/lib/supabase/server";
import { TransactionsList } from "@/components/moneyone/transactions/transactions-list";
import { DuplicateWarningsBanner } from "@/components/moneyone/transactions/duplicate-warnings-banner";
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
          <div className="mb-8 flex items-center gap-4">
            <h1 className="flex items-center gap-3 text-3xl font-extrabold text-[#34302E] sm:text-4xl">
              <span
                aria-hidden="true"
                className="h-8 w-1.5 shrink-0 rounded-full bg-[#F29979] sm:h-9"
              />
              Transactions
            </h1>
            {/* Ledger sticker beside the title */}
            <img
              src="/images/icons/transactions.png"
              alt=""
              className="h-12 w-12 shrink-0 object-contain sm:h-14 sm:w-14"
            />
          </div>

          {/* Possible duplicate warnings (shown once after capture save) */}
          <DuplicateWarningsBanner />
          {/* Transactions Section */}
          <section className="mt-8 rounded-[28px] border border-[#F1EAE5] bg-white p-5 sm:p-6">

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

        </div>
      </main>
    </AppShell>
  );
}
