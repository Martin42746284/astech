function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export function removeAssistantAsterisks(text: string): string {
  return text.replace(/\*/g, "");
}

export function getGroqAssistantText(payload: unknown): string {
  if (!isRecord(payload) || !Array.isArray(payload.choices)) {
    throw new Error("Groq returned an invalid response");
  }

  const choice = payload.choices[0];
  if (!isRecord(choice) || !isRecord(choice.message)) {
    throw new Error("Groq returned no answer");
  }

  if (choice.finish_reason === "length") {
    throw new Error("Groq response reached its output limit");
  }

  const text = choice.message.content;
  if (typeof text !== "string" || !text.trim()) {
    throw new Error("Groq returned an empty answer");
  }

  return removeAssistantAsterisks(text.trim());
}
