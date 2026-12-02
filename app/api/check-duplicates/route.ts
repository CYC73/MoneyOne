
import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";
import { findDuplicateWarnings } from "@/lib/text";

// Read-only semantic duplicate check. Called BEFORE confirmation so the
// user sees likely duplicates while still able to edit or delete records.
export async function POST(request: Request) {
  try {
    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Please log in first." },
        { status: 401 },
      );
    }

    const body = await request.json();
    const records = body.records;

    if (!Array.isArray(records)) {
      return NextResponse.json(
        { error: "Invalid records payload." },
        { status: 400 },
      );
    }

    const cleaned = records.map(
      (record: {
        type: string;
        amount: number;
        merchant: string;
        description: string;
        date: string;
      }) => ({
        type: record.type,
        amount: Number(record.amount),
        merchant: (record.merchant ?? "").trim(),
        description: record.description ?? "",
        date: record.date,
      }),
    );

    const warnings = await findDuplicateWarnings(
      supabase,
      user.id,
      cleaned,
    );

    return NextResponse.json({
      warnings,
    });
  } catch (error) {
    console.error("Duplicate check error:", error);
    return NextResponse.json(
      { error: "Something went wrong." },
      { status: 500 },
    );
  }
}