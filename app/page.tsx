
import { MoneyIsland } from "@/components/moneyone/dashboard/money-island";
import { AppShell } from "@/components/moneyone/layout/app-shell";
import { Suspense } from "react";

export default function Home() {
  return (
    <AppShell>
      <div className="mx-auto flex min-h-screen max-w-[1440px]">
        {/* Main Content */}
        <div className="min-w-0 flex-1">
          {/* Header */}
          <header className="flex items-center justify-between border-b border-[#F1EAE5] bg-white/80 px-6 py-4 transition-all duration-300 sm:px-9 lg:px-12">
            <div className="flex items-center gap-3 lg:hidden">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F29979] text-xl text-white">
                ♡
              </div>
              <span className="font-black">MoneyOne</span>
            </div>

            <div className="hidden lg:block">
              <p className="text-xs text-[#A49A94]">
                Monday, 24 November 2026
              </p>
              <p className="text-sm font-semibold">
                Your personal money space
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                aria-label="Notifications"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#F1EAE5] bg-white text-lg"
              >
                ♧
              </button>
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FFF0C9] text-lg">
                🐻
              </div>
            </div>
          </header>

          {/* Main Content */}
          <div
            className="
              mx-auto max-w-[1120px]
              space-y-7 px-6 py-7
              transition-all duration-300
              sm:px-9 sm:py-9
              lg:px-12
              group-data-[sidebar-collapsed=true]:max-w-[1320px]
            "
          >
            {/* Welcome */}
            <section className="flex flex-wrap items-end justify-between gap-3 px-2 sm:px-0">
              <div>
                <p className="mb-2 text-sm font-medium text-[#D97857]">
                  YOUR MONEY, YOUR STORY ✨
                </p>
                <h2 className="text-2xl font-black tracking-tight sm:text-3xl">
                  Good evening! 👋
                </h2>
                <p className="mt-2 text-sm text-[#938983]">
                  Let&apos;s see where your money goes.
                </p>
              </div>
            </section>

            {/* Money Island */}
            <Suspense
              fallback={
                <div className="flex min-h-[300px] items-center justify-center text-sm text-[#A49A94]">
                  Loading your Money Island...
                </div>
              }
            >
              <MoneyIsland />
            </Suspense>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
