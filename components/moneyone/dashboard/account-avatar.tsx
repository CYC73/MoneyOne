
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export function AccountAvatar() {
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);
      const supabase = createClient();
      await supabase.auth.signOut();
      router.push("/auth/login");
      router.refresh();
    } catch (error) {
      console.error("Logout failed:", error);
      setIsLoggingOut(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={isLoggingOut}
      aria-label={isLoggingOut ? "Logging out" : "Log out"}
      title="Log out"
      className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FFF0C9] text-lg transition hover:scale-105 active:scale-95 disabled:opacity-60"
    >
      {isLoggingOut ? "…" : "🐻"}
    </button>
  );
}
