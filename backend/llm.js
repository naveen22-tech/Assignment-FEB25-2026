import { OpenAI } from "openai";
import fs from "fs";
import dotenv from "dotenv";
dotenv.config();

const docs = JSON.parse(
  fs.readFileSync(new URL("./docs.json", import.meta.url), "utf8"),
);

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function generateReply(question, history) {
  const docsText = docs
    .map((d) => `Title: ${d.title}\n${d.content}`)
    .join("\n\n");

  const contextText = history.map((m) => `${m.role}: ${m.content}`).join("\n");

  const systemPrompt = `
You are an AI support assistant.

STRICT RULES:
- Answer ONLY using the provided product documentation.
- If the answer is not found, reply EXACTLY:
"Sorry, I don’t have information about that."
- Never guess. Never hallucinate.

DOCUMENTATION:
${docsText}

CONTEXT HISTORY:
${contextText}

USER QUESTION:
${question}
`;

  const response = await client.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [{ role: "system", content: systemPrompt }],
    temperature: 0,
  });

  const reply = response.choices[0].message.content;
  const tokensUsed = response.usage.total_tokens ?? 0;

  return { reply, tokensUsed };
}
