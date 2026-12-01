import Groq from "groq-sdk";

// Shared AI extraction helper for MoneyOne.
//
// Strategy: use the ILMU API first when ILMU_API_KEY is configured
// (hackathon quota), and automatically fall back to Groq when ILMU
// fails (quota exhausted, outage, unexpected response) or when no
// ILMU key is set. Both providers are OpenAI-compatible, so the
// prompt and JSON schema are identical for both.

const ILMU_CHAT_URL = "https://api.ilmu.ai/v1/chat/completions";

export type ContentPart =
  | { type: "text"; text: string }
  | { type: "image_url"; image_url: { url: string } };

export type ExtractionParams = {
  systemPrompt: string;
  userText: string;
  contentParts?: ContentPart[];
  schemaName: string;
  schema: Record<string, unknown>;
  ilmuModel: string;
  groqModel: string;
  temperature?: number;
  maxTokens?: number;
};

export type ExtractionResult = {
  content: string;
  model: string;
  provider: "ilmu" | "groq";
};

type ChatCompletionResponse = {
  choices?: Array<{
    message?: { content?: string | null };
    finish_reason?: string;
  }>;
  model?: string;
  error?: { message?: string };
};

type ProviderResult = {
  content: string;
  model: string;
  provider: "ilmu" | "groq";
};

function buildMessages(params: ExtractionParams) {
  const userContent = params.contentParts?.length
    ? [
        { type: "text", text: params.userText },
        ...params.contentParts,
      ]
    : params.userText;

  return [
    { role: "system", content: params.systemPrompt },
    { role: "user", content: userContent },
  ];
}

function buildResponseBody(params: ExtractionParams) {
  return {
    temperature: params.temperature ?? 0.2,
    max_completion_tokens: params.maxTokens ?? 4096,
    response_format: {
      type: "json_schema",
      json_schema: {
        name: params.schemaName,
        strict: true,
        schema: params.schema,
      },
    },
  };
}

async function callIlmu(
  params: ExtractionParams,
  apiKey: string
): Promise<ProviderResult> {
  const response = await fetch(ILMU_CHAT_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: params.ilmuModel,
      messages: buildMessages(params),
      ...buildResponseBody(params),
    }),
  });

  const data: ChatCompletionResponse = await response.json();

  if (!response.ok) {
    throw new Error(
      `ILMU request failed (${response.status}): ${
        data.error?.message ?? "unknown error"
      }`
    );
  }

  const content = data.choices?.[0]?.message?.content;

  if (!content) {
    throw new Error("ILMU returned an empty response.");
  }

  console.log("========== MONEYONE AI DEBUG ==========");
  console.log("Provider: ILMU");
  console.log("Model:", data.model);
  console.log("Finish Reason:", data.choices?.[0]?.finish_reason);
  console.log("=======================================");

  return { content, model: data.model ?? params.ilmuModel, provider: "ilmu" };
}

async function callGroq(
  params: ExtractionParams,
  apiKey: string
): Promise<ProviderResult> {
  const groq = new Groq({ apiKey });

  const response = await groq.chat.completions.create({
    model: params.groqModel,
    messages: buildMessages(params) as never,
    temperature: params.temperature ?? 0.2,
    max_completion_tokens: params.maxTokens ?? 4096,
    response_format: {
      type: "json_schema",
      json_schema: {
        name: params.schemaName,
        strict: true,
        schema: params.schema,
      },
    },
  });

  const content = response.choices[0]?.message?.content;

  console.log("========== MONEYONE AI DEBUG ==========");
  console.log("Provider: Groq");
  console.log("Model:", response.model);
  console.log("Finish Reason:", response.choices[0]?.finish_reason);
  console.log("Usage:", response.usage);
  console.log("=======================================");

  if (!content) {
    throw new Error("Groq returned an empty response.");
  }

  return { content, model: response.model, provider: "groq" };
}

export async function runExtraction(
  params: ExtractionParams
): Promise<ExtractionResult> {
  const fallbackErrors: string[] = [];

  const ilmuKey = process.env.ILMU_API_KEY?.trim();
  if (ilmuKey) {
    try {
      return await callIlmu(params, ilmuKey);
    } catch (error) {
      console.error("ILMU extraction failed, falling back to Groq:", error);
      fallbackErrors.push(
        error instanceof Error ? error.message : String(error)
      );
    }
  }

  const groqKey = process.env.GROQ_API_KEY?.trim();
  if (groqKey) {
    return await callGroq(params, groqKey);
  }

  throw new Error(
    fallbackErrors.length
      ? `No AI provider available. ILMU failed: ${fallbackErrors.join("; ")}`
      : "No AI provider API key is configured."
  );
}
