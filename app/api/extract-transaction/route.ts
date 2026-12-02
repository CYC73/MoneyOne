
import { NextResponse } from "next/server";
import { runExtraction } from "@/lib/ai-extraction";
import { createClient } from "@/lib/supabase/server";

const extractionSchema = {
  type: "object",
  properties: {
    type: {
      type: "string",
      enum: [
        "income",
        "expense",
        "transfer",
        "refund",
      ],
    },
    amount: {
      type: "number",
    },
    merchant: {
      type: "string",
    },
    description: {
      type: "string",
    },
    category: {
      type: "string",
    },
    date: {
      type: "string",
    },
  },
  required: [
    "type",
    "amount",
    "merchant",
    "description",
    "category",
    "date",
  ],
  additionalProperties: false,
};

export async function POST(request: Request) {
  try {
    // 1. Check that at least one AI provider key exists
    const hasProvider =
      process.env.ILMU_API_KEY?.trim() || process.env.GROQ_API_KEY?.trim();

    if (!hasProvider) {
      return NextResponse.json(
        { error: "No AI provider API key is configured." },
        { status: 500 }
      );
    }

    // 2. Receive transcript from frontend
    const body = await request.json();
    const transcript = body.transcript;

    if (
      typeof transcript !== "string" ||
      !transcript.trim()
    ) {
      return NextResponse.json(
        { error: "Transcript is required." },
        { status: 400 }
      );
    }

    // 3. Get today's date in Malaysia
    const today = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kuala_Lumpur",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());

    // 3.5 Load the user's registered own-account names for the prompt
    const supabase = await createClient();
    let ownAccountsHint = "The user has not registered any own account names. Treat mentions of TNG, wallet or top-up as transfer (most common case).";
    try {
      const { data: accounts } = await supabase
        .from("user_accounts")
        .select("account_name");
      if (accounts && accounts.length > 0) {
        ownAccountsHint =
          "The user's OWN account names are: " +
          accounts.map((a: { account_name: string }) => a.account_name).join(", ") +
          ".";
      }
    } catch {
      // table may not exist yet — fall back to the default hint
    }

    // 4. Ask AI to extract transaction details (ILMU first, Groq fallback)
    const systemPrompt = `
You are MoneyOne, an intelligent personal finance assistant.

Your task is to extract ONE transaction from the user's transcript.

The current date in Malaysia is ${today}.

${ownAccountsHint}

Rules:
- Understand English, Chinese, Malay, and mixed languages.
- Extract the transaction amount as a positive number.
- Never invent an amount.
- If the amount is missing, use 0.
- If the merchant is unknown, use "Unknown".
- If the user does not mention a date, use today's date.
- Convert relative dates such as yesterday into YYYY-MM-DD.
- Use only these transaction types:
  income, expense, transfer, refund.
- A TNG top-up (money into your OWN e-wallet) or a move between your
  OWN bank/wallet accounts is a transfer, NOT an expense.
  Own accounts = accounts in YOUR name only. A transfer to any other
  person is NOT "between own accounts".
- A refund is not ordinary income.
- PAYMENTS TO OTHER PEOPLE (friends, classmates, vendors):
  · Money sent to another person FOR goods, services, shared meals,
    venue fees, tickets, or shared activity costs = EXPENSE
    (the friend just handled the payment on your behalf).
  · Clues for expense: food, venue, tickets, rent, activity names,
    or a purchase context — classify as EXPENSE EVEN IF the word
    "transfer" appears.
  · Money sent as a LOAN or returning borrowed money, with no
    purchase context = transfer.
  · If uncertain between expense and transfer for a person-to-person
    payment, choose expense and keep confidence at or below 0.5.
- INCOMING transfers from other people ("Transfer from [person]",
  money received):
  · If it repays money the USER previously paid on the person's
    behalf (shared meal, venue fee) or returns a loan the user gave
    = transfer (money moving back, not new income).
  · If it is genuinely new money to the user (gift, prize, family
    allowance, payment for work done) = income.
  · If unclear: income, with confidence at or below 0.5.
- Classify actual consumption as expense.
- Keep the description short and meaningful.
- If information is uncertain, do not invent details.
- Use ONLY these categories, exactly as written:
  expense: Food & Dining, Transport, Shopping, Entertainment,
    Education, Bills & Utilities, Health, Others
  income: Salary, Part-time Income, Allowance, Scholarship,
    Business, Others
  transfer: Bank Transfer, E-Wallet Top-up, Between Own Accounts,
    Others
  refund: Shopping Refund, Food Refund, Service Refund, Others
- Pick from the list matching the transaction type.
- If nothing fits, use Others. Never invent new category names.
- Return only the requested structured data.
          `;

    const extraction = await runExtraction({
      systemPrompt,
      userText: transcript,
      schemaName: "moneyone_transaction",
      schema: extractionSchema,
      // ILMU text model for transcripts; Groq text model as fallback
      ilmuModel: "ilmu-mini-v3.3",
      groqModel: "openai/gpt-oss-20b",
      temperature: 0.2,
      maxTokens: 4096,
    });

    // 5. Convert AI response into JSON
    const transaction = JSON.parse(extraction.content);

    // 6. Send transaction back to frontend
    return NextResponse.json({
      success: true,
      transaction: transaction,
    });

  } catch (error) {
    console.error("Transaction extraction error:", error);

    return NextResponse.json(
      { error: "Failed to extract transaction." },
      { status: 500 }
    );
  }
}
