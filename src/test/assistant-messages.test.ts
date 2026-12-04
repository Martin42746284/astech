import { describe, expect, it } from "vitest";
import { limitAssistantHistory, validateAssistantMessages } from "@/lib/assistant-messages";

describe("assistant conversation messages", () => {
  it("accepts assistant replies longer than the user input limit", () => {
    const reply = "a".repeat(2_000);
    expect(
      validateAssistantMessages([
        { role: "user", content: "Bonjour" },
        { role: "assistant", content: reply },
        { role: "user", content: "Pouvez-vous préciser ?" },
      ]),
    ).toHaveLength(3);
  });

  it("keeps the most recent messages within the conversation size limit", () => {
    const messages = [
      { role: "user" as const, content: "Ancienne question" },
      { role: "assistant" as const, content: "a".repeat(7_000) },
      { role: "user" as const, content: "Question précédente" },
      { role: "assistant" as const, content: "b".repeat(5_000) },
      { role: "user" as const, content: "Question récente" },
    ];

    expect(limitAssistantHistory(messages)).toEqual([
      { role: "user", content: "Question précédente" },
      { role: "assistant", content: "b".repeat(5_000) },
      { role: "user", content: "Question récente" },
    ]);
  });
});
