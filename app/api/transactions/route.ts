
import { createClient } from "@/lib/supabase/server";
import { normalizeCategory } from "@/lib/categories";
import { dedupeDescription, findDuplicateWarnings } from "@/lib/text";
import { NextResponse } from "next/server";


export async function POST(request: Request) {
  try {
    // 1. Create Supabase Server Client
    const supabase = await createClient();

    // 2. Check current logged-in user
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Please login before saving transactions." },
        { status: 401 }
      );
    }

    // 3. Receive transaction data
    const body = await request.json();

    // Support both single transaction and multiple transactions
    const isBulk = Array.isArray(body.transactions);
    const transactionList = isBulk
      ? body.transactions
      : [body];

    if (transactionList.length === 0) {
      return NextResponse.json(
        { error: "No transactions to save." },
        { status: 400 }
      );
    }

    // 4. Validate transaction data
    const validTypes = [
      "income",
      "expense",
      "transfer",
      "refund",
    ];

    for (const transaction of transactionList) {
      const {
        type,
        amount,
        merchant,
        description,
        category,
        date,
      } = transaction;

      if (!validTypes.includes(type)) {
        return NextResponse.json(
          { error: "Invalid transaction type." },
          { status: 400 }
        );
      }

      if (
        typeof amount !== "number" ||
        !Number.isFinite(amount) ||
        amount <= 0
      ) {
        return NextResponse.json(
          { error: "Please enter a valid transaction amount." },
          { status: 400 }
        );
      }

      if (
        typeof merchant !== "string" ||
        typeof description !== "string" ||
        typeof category !== "string" ||
        typeof date !== "string" ||
        !merchant.trim() ||
        !category.trim() ||
        !/^\d{4}-\d{2}-\d{2}$/.test(date)
      ) {
        // TEMP DEBUG: show exactly which field failed
        console.error("FIELD VALIDATION FAILED:", JSON.stringify({
          type, amount, merchant, description, category, date,
          merchantType: typeof merchant,
          descType: typeof description,
          catType: typeof category,
          dateType: typeof date,
          dateTest: /^\d{4}-\d{2}-\d{2}$/.test(date ?? "")
        }));
        return NextResponse.json(
          { error: "Please check the transaction details." },
          { status: 400 }
        );
      }
    }

    // 5. Prepare transactions for Supabase
    const records = transactionList.map((transaction: {
      type: string;
      amount: number;
      merchant: string;
      description: string;
      category: string;
      date: string;
      confidence?: number;
    }) => ({
      user_id: user.id,
      type: transaction.type,
      amount: transaction.amount,
      merchant: transaction.merchant.trim(),
      description: dedupeDescription(transaction.merchant, transaction.description),
      category: normalizeCategory(transaction.category),
      date: transaction.date,
      confidence: transaction.confidence,
    }));

    // 5.5 Semantic duplicate check: warn (do not block) about records
    // that match an existing transaction on type + merchant + amount
    // within a 30-day window.
    const duplicateWarnings = await findDuplicateWarnings(
      supabase,
      user.id,
      records
    );

    // 6. Save all records in one Supabase request
    const { data, error } = await supabase
      .from("transactions")
      .insert(records)
      .select();

    if (error) {
      console.error("Supabase insert error:", error);

      return NextResponse.json(
        { error: "Failed to save transactions." },
        { status: 500 }
      );
    }

    // 7. Return saved transactions (with duplicate warnings if any)
    if (isBulk) {
      return NextResponse.json({
        success: true,
        count: data.length,
        transactions: data,
        duplicateWarnings: duplicateWarnings.length > 0 ? duplicateWarnings : undefined,
      });
    }

    return NextResponse.json({
      success: true,
      transaction: data[0],
      duplicateWarnings: duplicateWarnings.length > 0 ? duplicateWarnings : undefined,
    });

  } catch (error) {
    console.error("Transaction save error:", error);

    return NextResponse.json(
      { error: "Something went wrong while saving." },
      { status: 500 }
    );
  }
}


export async function PATCH(request: Request) {
  try {
    // 1. Create Supabase Server Client
    const supabase = await createClient();

    // 2. Check current logged-in user
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Please login before updating transactions." },
        { status: 401 }
      );
    }

    // 3. Receive updated transaction
    const body = await request.json();

    const {
      id,
      type,
      amount,
      merchant,
      description,
      category,
      date,
    } = body;

    // 4. Validate transaction ID
    if (typeof id !== "string" || !id.trim()) {
      return NextResponse.json(
        { error: "Invalid transaction ID." },
        { status: 400 }
      );
    }

    // 5. Validate transaction type
    const validTypes = [
      "income",
      "expense",
      "transfer",
      "refund",
    ];

    if (!validTypes.includes(type)) {
      return NextResponse.json(
        { error: "Invalid transaction type." },
        { status: 400 }
      );
    }

    // 6. Validate amount
    if (
      typeof amount !== "number" ||
      !Number.isFinite(amount) ||
      amount <= 0
    ) {
      return NextResponse.json(
        { error: "Please enter a valid amount." },
        { status: 400 }
      );
    }

    // 7. Validate other fields
    if (
      typeof merchant !== "string" ||
      typeof description !== "string" ||
      typeof category !== "string" ||
      typeof date !== "string" ||
      !merchant.trim() ||
      !category.trim() ||
      !/^\d{4}-\d{2}-\d{2}$/.test(date)
    ) {
      return NextResponse.json(
        { error: "Please check the transaction details." },
        { status: 400 }
      );
    }

    // 8. Update transaction in Supabase
    const { data, error } = await supabase
      .from("transactions")
      .update({
        type,
        amount,
        merchant: merchant.trim(),
        description: description.trim(),
        category: category.trim(),
        date,
      })
      .eq("id", id)
      .eq("user_id", user.id)
      .select()
      .single();

    if (error) {
      console.error("Supabase update error:", error);

      return NextResponse.json(
        { error: "Failed to update transaction." },
        { status: 500 }
      );
    }

    // 9. Return updated transaction
    return NextResponse.json({
      success: true,
      transaction: data,
    });

  } catch (error) {
    console.error("Transaction update error:", error);

    return NextResponse.json(
      { error: "Something went wrong while updating." },
      { status: 500 }
    );
  }
}


export async function DELETE(request: Request) {
  try {
    // 1. Create Supabase Server Client
    const supabase = await createClient();

    // 2. Check current logged-in user
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Please login before deleting transactions." },
        { status: 401 }
      );
    }

    // 3. Receive transaction ID
    const body = await request.json();
    const { id } = body;

    if (typeof id !== "string" || !id.trim()) {
      return NextResponse.json(
        { error: "Invalid transaction ID." },
        { status: 400 }
      );
    }

    // 4. Delete only the current user's transaction
    const { data, error } = await supabase
      .from("transactions")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id)
      .select("id")
      .single();

    if (error) {
      console.error("Supabase delete error:", error);

      return NextResponse.json(
        { error: "Failed to delete transaction." },
        { status: 500 }
      );
    }

    // 5. Return deletion result
    return NextResponse.json({
      success: true,
      deletedId: data.id,
    });

  } catch (error) {
    console.error("Transaction delete error:", error);

    return NextResponse.json(
      { error: "Something went wrong while deleting." },
      { status: 500 }
    );
  }
}
