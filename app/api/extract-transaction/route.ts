
import Groq from "groq-sdk";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    // 1. Check API Key
    const apiKey = process.env.GROQ_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "Groq API Key is missing." },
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

    // 4. Connect to Groq
    const groq = new Groq({
      apiKey: apiKey,
    });

    // 5. Ask AI to extract transaction details
    const response = await groq.chat.completions.create({
      model: "openai/gpt-oss-20b",

      messages: [
        {
          role: "system",
          content: `
You are MoneyOne, an intelligent personal finance assistant.

Your task is to extract ONE transaction from the user's transcript.

The current date in Malaysia is ${today}.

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
- A TNG top-up or transfer between the user's own accounts is a transfer, NOT an expense.
- A refund is not ordinary income.
- Classify actual consumption as expense.
- Keep the description short and meaningful.
- If information is uncertain, do not invent details.
- Return only the requested structured data.
          `,
        },
        {
          role: "user",
          content: transcript,
        },
      ],

      response_format: {
        type: "json_schema",
        json_schema: {
          name: "moneyone_transaction",
          strict: true,
          schema: {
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
          },
        },
      },
    });

    // 6. Convert AI response into JSON
    const content = response.choices[0]?.message?.content;

    if (!content) {
      throw new Error("AI returned an empty response.");
    }

    const transaction = JSON.parse(content);

    // 7. Send transaction back to frontend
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
