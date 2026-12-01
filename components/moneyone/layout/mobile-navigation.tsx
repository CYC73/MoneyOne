
"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { CaptureRadialMenu } from "@/components/moneyone/ui/capture-radial-menu";

type MobileNavigationProps = {
  isCaptureOpen: boolean;
  onCaptureOpenChange: (open: boolean) => void;
};

const navigationItems = [
  {
    label: "Home",
    href: "/",
    icon: "⌂",
  },
  {
    label: "Wallet",
    href: "/wallet",
    // Text glyph instead of the colour 👛 emoji so all nav icons share
    // the same minimal grey style on mobile.
    icon: "▣",
  },
  {
    label: "Transactions",
    href: "/transactions",
    icon: "▤",
  },
  {
    label: "Insights",
    href: "/insights",
    icon: "◷",
  },
];

export function MobileNavigation({
  isCaptureOpen,
  onCaptureOpenChange,
}: MobileNavigationProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const month = searchParams.get("month");

  const getHref = (href: string) => {
    if ((href === "/wallet" || href === "/insights") && month) {
      return `${href}?month=${month}`;
    }

    return href;
  };

  return (
    <>
      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-[#F1EAE5] bg-white/95 px-3 pb-[max(env(safe-area-inset-bottom),12px)] pt-3 shadow-[0_-5px_20px_rgba(80,60,50,0.05)] backdrop-blur-xl lg:hidden">
        <div className="mx-auto flex max-w-md items-center justify-between">
          {navigationItems.slice(0, 2).map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={getHref(item.href)}
                className={`flex min-w-[64px] flex-col items-center gap-1 transition-colors ${
                  isActive ? "text-[#D97857]" : "text-[#A49A94]"
                }`}
              >
                <span className="text-xl">{item.icon}</span>
                <span className="text-[10px] font-bold">{item.label}</span>
              </Link>
            );
          })}

          {/* Space for Capture Button */}
          <div className="w-[62px]" />

          {navigationItems.slice(2).map((item) => {
            const isActive = pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={getHref(item.href)}
                className={`flex min-w-[64px] flex-col items-center gap-1 transition-colors ${
                  isActive ? "text-[#D97857]" : "text-[#A49A94]"
                }`}
              >
                <span className="text-xl">{item.icon}</span>
                <span className="text-[10px] font-bold">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Shared Capture Radial Menu */}
      <CaptureRadialMenu
        isOpen={isCaptureOpen}
        onOpenChange={onCaptureOpenChange}
      />
    </>
  );
}
