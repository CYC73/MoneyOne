
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { LogoMark } from "@/components/moneyone/ui/logo-mark";

type DesktopSidebarProps = {
  onCaptureClick: () => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
};

const navigationItems = [
  { label: "Dashboard", href: "/", icon: "⌂" },
  { label: "Wallet", href: "/wallet", icon: "👛" },
  { label: "Insights", href: "/insights", icon: "◷" },
  { label: "Transactions", href: "/transactions", icon: "▤" },
];

// Colour emoji like 👛 render differently per platform; use text glyphs
// so every navigation icon matches the same minimal grey style.
const navigationIcons: Record<string, string> = {
  Wallet: "▣",
};

export function DesktopSidebar({
  onCaptureClick,
  isCollapsed,
  onToggleCollapse,
}: DesktopSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/auth/login");
    router.refresh();
  };

  const renderNavigationItem = (
    item: (typeof navigationItems)[number]
  ) => {
    const isActive =
      item.href === "/"
        ? pathname === "/"
        : pathname.startsWith(item.href);

    return (
      <Link
        key={item.href}
        href={item.href}
        title={isCollapsed ? item.label : undefined}
        className={`flex items-center rounded-2xl py-3 text-sm font-semibold transition-all ${
          isCollapsed
            ? "justify-center px-0"
            : "gap-3 px-4"
        } ${
          isActive
            ? "bg-[#FDF0EA] text-[#D97857]"
            : "text-[#8D8580] hover:bg-[#FAF7F4]"
        }`}
      >
        <span className="text-lg">{navigationIcons[item.label] ?? item.icon}</span>
        {!isCollapsed && <span>{item.label}</span>}
      </Link>
    );
  };

  return (
    <aside
      className={`hidden shrink-0 flex-col border-r border-[#F1EAE5] bg-white py-8 transition-all duration-300 lg:flex ${
        isCollapsed ? "w-[76px] px-3" : "w-[240px] px-6"
      }`}
    >
      {/* Logo + Collapse Button */}
      <div
        className={`flex items-center ${
          isCollapsed ? "flex-col gap-5" : "justify-between gap-2"
        }`}
      >
        <Link
          href="/"
          title="MoneyOne"
          className="flex min-w-0 items-center gap-3"
        >
          <LogoMark size={44} />

          {!isCollapsed && (
            <div className="min-w-0">
              <h1 className="text-xl font-black tracking-tight">
                MoneyOne
              </h1>
              <p className="whitespace-nowrap text-[11px] text-[#A49A94]">
                Your money companion
              </p>
            </div>
          )}
        </Link>

        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-lg text-[#A49A94] transition hover:bg-[#FAF7F4] hover:text-[#D97857]"
        >
          {isCollapsed ? "›" : "‹"}
        </button>
      </div>

      {/* Navigation */}
      {!isCollapsed && (
        <p className="mb-3 mt-12 text-[10px] font-bold uppercase tracking-[0.18em] text-[#B5AAA3]">
          Workspace
        </p>
      )}

      <nav className={`${isCollapsed ? "mt-10" : ""} space-y-2`}>
        {navigationItems.slice(0, 2).map(renderNavigationItem)}

        {/* Capture */}
        <button
          type="button"
          onClick={onCaptureClick}
          title={isCollapsed ? "Capture" : undefined}
          className={`flex w-full items-center rounded-2xl py-3 text-sm font-semibold text-[#8D8580] transition-colors hover:bg-[#FAF7F4] hover:text-[#D97857] ${
            isCollapsed
              ? "justify-center px-0"
              : "gap-3 px-4 text-left"
          }`}
        >
          <span className="text-lg">✦</span>
          {!isCollapsed && <span>Capture</span>}
        </button>

        {navigationItems.slice(2).map(renderNavigationItem)}
      </nav>

      {/* Logout */}
      <button
        type="button"
        onClick={handleLogout}
        title={isCollapsed ? "Log out" : undefined}
        className={`mb-4 flex w-full items-center rounded-2xl py-3 text-sm font-semibold text-[#8D8580] transition-colors hover:bg-[#FAF7F4] hover:text-[#D97857] ${
          isCollapsed ? "justify-center px-0" : "gap-3 px-4 text-left"
        }`}
      >
        <span className="text-lg">⏻</span>
        {!isCollapsed && <span>Log out</span>}
      </button>

      {/* Encouragement Card */}
      <div
        className={`mt-auto rounded-3xl bg-[#F0EAF9] ${
          isCollapsed ? "flex justify-center p-3" : "p-4"
        }`}
        title={isCollapsed ? "Small steps matter!" : undefined}
      >
        <div className="text-2xl">🌷</div>

        {!isCollapsed && (
          <>
            <p className="mb-2 mt-2 text-sm font-bold text-[#625477]">
              Small steps matter!
            </p>
            <p className="text-xs leading-5 text-[#827694]">
              Keep tracking your money. You are doing great.
            </p>
          </>
        )}
      </div>
    </aside>
  );
}
