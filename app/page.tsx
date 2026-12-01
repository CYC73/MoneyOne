
import { MoneyIsland } from "@/components/moneyone/dashboard/money-island";
import { AccountAvatar } from "@/components/moneyone/dashboard/account-avatar";
import { AppShell } from "@/components/moneyone/layout/app-shell";
import { LogoMark } from "@/components/moneyone/ui/logo-mark";
import { Suspense } from "react";

export default function Home() {
  return (
    <AppShell>
      <div className="mx-auto flex min-h-screen max-w-[1440px]">
        {/* Main Content */}
        <div className="min-w-0 flex-1">
          {/* Header */}
          <header className="flex items-center justify-between border-b border-[#F1EAE5] bg-white/80 px-6 py-4 transition-all duration-300 sm:px-9 lg:justify-end lg:px-12">
            <div className="flex items-center gap-3 lg:hidden">
              <LogoMark size={40} />
              <span className="font-black">MoneyOne</span>
            </div>

              <div className="flex items-center gap-3">
                <AccountAvatar />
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
            {/* Welcome + Money Island */}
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
