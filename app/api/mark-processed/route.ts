
import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

// Marks uploaded images as "processed" once the user CONFIRMS the
// extracted transactions into their ledger. Only confirmed images
// become duplicates for future upload attempts.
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
        { status: 401 }
      );
    }

    const body = await request.json();
    const hashes = body.hashes;

    if (
      !Array.isArray(hashes) ||
      hashes.length === 0 ||
      !hashes.every((h: unknown) => typeof h === "string" && h.length > 0)
    ) {
      return NextResponse.json(
        { error: "Invalid hashes payload." },
        { status: 400 }
      );
    }

    const { error } = await supabase
      .from("capture_uploads")
      .update({
        status: "processed",
        processed_at: new Date().toISOString(),
      })
      .eq("user_id", user.id)
      .in("image_hash", hashes);

    if (error) {
      console.error("Mark-processed error:", error);
      return NextResponse.json(
        { error: "Failed to mark uploads as processed." },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, count: hashes.length });
  } catch (error) {
    console.error("Mark-processed exception:", error);
    return NextResponse.json(
      { error: "Something went wrong." },
      { status: 500 }
    );
  }
}
