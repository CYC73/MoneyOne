
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type AccountEntry = {
  id: string;
  account_name: string;
};

// "My Accounts" manager: lets the user register the names that appear
// in their own transfer records (TNG, bank, their full name). The list
// is injected into AI extraction prompts so transfers to these names
// are classified as internal transfers, not expenses.
export function AccountManager() {
  const [accounts, setAccounts] = useState<AccountEntry[]>([]);
  const [newName, setNewName] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);

  const supabase = createClient();

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUserId(data.user?.id ?? null);
    });
    loadAccounts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadAccounts = async () => {
    try {
      const { data, error: loadError } = await supabase
        .from("user_accounts")
        .select("id, account_name")
        .order("created_at", { ascending: true });

      if (loadError) throw loadError;
      setAccounts(data ?? []);
    } catch (error) {
      console.error("Load accounts error:", error);
      setError(error instanceof Error ? error.message : "Failed to load accounts.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleAdd = async () => {
    const trimmed = newName.trim();
    if (!trimmed) return;

    setError("");

    // Case-insensitive duplicate check on the client for instant feedback.
    const duplicate = accounts.some(
      (account) => account.account_name.toLowerCase() === trimmed.toLowerCase()
    );
    if (duplicate) {
      setError("That name is already in your list.");
      return;
    }

    const { data, error: insertError } = await supabase
      .from("user_accounts")
      .insert({ user_id: userId, account_name: trimmed })
      .select("id, account_name");

    if (insertError || !data || data.length === 0) {
      console.error("Add account error:", JSON.stringify(insertError, null, 2));
      setError(
        insertError?.message ??
        (insertError as any)?.details ??
        (insertError as any)?.hint ??
        "Failed to add account."
      );
      return;
    }

    setAccounts((current) => [...current, data[0]]);
    setNewName("");
  };

  const handleRemove = async (id: string) => {
    setError("");

    const { error: deleteError } = await supabase
      .from("user_accounts")
      .delete()
      .eq("id", id);

    if (deleteError) {
      setError("Failed to remove account.");
      return;
    }

    setAccounts((current) => current.filter((account) => account.id !== id));
  };

  return (
    <div className="rounded-2xl border border-[#F1EAE5] bg-white p-5 pl-7">
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        className="flex w-full items-center justify-between rounded-xl px-2 py-1 text-left outline-none focus-visible:ring-2 focus-visible:ring-[#F29979]/30 hover:bg-[#FAF7F4] transition"
      >
        <div className="text-left">
          <h3 className="text-sm font-extrabold text-[#34302E]">
            My Accounts
          </h3>
          <p className="mt-0.5 text-xs text-[#938983]">
            Helps AI recognise your own internal transfers.
          </p>
        </div>

        <span className="text-lg text-[#A49A94]">
          {isOpen ? "▾" : "▸"}
        </span>
      </button>

      {isOpen && (
        <div className="mt-4">
          {isLoading ? (
            <p className="text-xs text-[#938983]">Loading…</p>
          ) : (
            <>
              {accounts.length > 0 ? (
                <ul className="space-y-2">
                  {accounts.map((account) => (
                    <li
                      key={account.id}
                      className="flex items-center justify-between gap-2 rounded-xl bg-[#FDF0EA] px-3 py-2"
                    >
                      <span className="truncate text-sm font-bold text-[#62574F]">
                        {account.account_name}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemove(account.id)}
                        className="shrink-0 rounded-lg bg-white px-2.5 py-1 text-[10px] font-bold text-red-500 transition hover:bg-red-50"
                      >
                        Remove
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-[#938983]">
                  No accounts yet. Add the name you transfer money with.
                </p>
              )}

              <div className="mt-3 flex gap-2">
                <input
                  type="text"
                  value={newName}
                  onChange={(event) => setNewName(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      handleAdd();
                    }
                  }}
                  placeholder="e.g. Alex Tan"
                  className="min-w-0 flex-1 rounded-xl border border-[#F1EAE5] bg-[#FFFDFC] px-3 py-2 text-sm outline-none transition focus:border-[#F29979]"
                />
                <button
                  type="button"
                  onClick={handleAdd}
                  disabled={!newName.trim()}
                  className="shrink-0 rounded-xl bg-[#F29979] px-4 py-2 text-sm font-extrabold text-white transition hover:bg-[#E88768] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Add
                </button>
              </div>

              {error && (
                <p className="mt-2 text-xs font-bold text-red-500">{error}</p>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
