
import { MoneyDrip } from "@/components/moneyone/insights/money-drip";
import { SpendingOrbit } from "@/components/moneyone/insights/spending-orbit";
import { SpendingSpikes } from "@/components/moneyone/insights/spending-spikes";

type Transaction = {
  type: string;
  amount: number;
  date: string;
  category: string | null;
  merchant: string | null;
};

type SpendingUniverseProps = {
  transactions: Transaction[];
};

export function SpendingUniverse({
  transactions,
}: SpendingUniverseProps) {
  return (
    <section className="mt-12">
      <h2 className="mb-6 flex items-center gap-3 pl-2 text-xl font-extrabold text-[#34302E]">
        <img
          src="/images/icons/money-leaks.png"
          alt=""
          className="mo-leak-buddy h-14 w-14 object-contain"
        />
        Money Leaks
      </h2>

      {/* Bento Grid */}
        <div className="grid grid-cols-1 items-stretch gap-4 sm:gap-5">
        {/* Money Drip */}
        <div className="min-w-0 rounded-[22px] bg-[#FCE9E2] p-6 sm:rounded-[28px] sm:p-6">
            <MoneyDrip transactions={transactions} />
        </div>

        {/* Spending Orbit */}
        <div className="min-w-0 rounded-[22px] bg-[#F0EAF9] p-6 sm:rounded-[28px] sm:p-6">
            <SpendingOrbit transactions={transactions} />
        </div>

        {/* Spending Spikes */}
        <div className="min-w-0 rounded-[22px] bg-[#E9F2EB] p-6 sm:rounded-[28px] sm:p-6">
            <SpendingSpikes transactions={transactions} />
        </div>
        </div>
    </section>
  );
}
