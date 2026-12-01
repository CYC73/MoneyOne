
"use client";

import { useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export function AccountAvatar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [email, setEmail] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => {
      setEmail(data.user?.email ?? null);
    });
  }, []);

  // Close the menu when clicking outside of it
  useEffect(() => {
    if (!isMenuOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () =>
      document.removeEventListener("mousedown", handleClickOutside);
  }, [isMenuOpen]);

  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);
      const supabase = createClient();
      await supabase.auth.signOut();
      // Full page navigation (not router.push) so the dashboard is
      // re-rendered fresh on next visit instead of restored from the
      // client router cache with stale component state.
      window.location.href = "/auth/login";
    } catch (error) {
      console.error("Logout failed:", error);
      setIsLoggingOut(false);
    }
  };

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={() => setIsMenuOpen((open) => !open)}
        aria-label="Account menu"
        aria-expanded={isMenuOpen}
        title="Account"
        className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FFF0C9] text-lg transition hover:scale-105 active:scale-95"
      >
        🐻
      </button>

      {isMenuOpen && (
        <div className="absolute right-0 top-12 z-50 w-56 rounded-2xl border border-[#F1EAE5] bg-white p-3 shadow-[0_10px_30px_rgba(80,60,50,0.12)]">
          <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.15em] text-[#B5AAA3]">
            Signed in as
          </p>

          <p className="mb-3 truncate px-1 text-sm font-bold text-[#34302E]">
            {email ?? "Loading…"}
          </p>

          <button
            type="button"
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-[#8D8580] transition hover:bg-[#FDF0EA] hover:text-[#D97857] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <span className="text-base">⏻</span>
            {isLoggingOut ? "Logging out…" : "Log out"}
          </button>
        </div>
      )}
    </div>
  );
}
