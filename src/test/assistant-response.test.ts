import { describe, expect, it } from "vitest";
import { getGroqAssistantText } from "@/lib/assistant-response";

describe("Groq assistant response", () => {
  it("extracts the chat completion text", () => {
    expect(
      getGroqAssistantText({
        choices: [{ message: { role: "assistant", content: "Bonjour ASTECH." } }],
      }),
    ).toBe("Bonjour ASTECH.");
  });

  it("rejects malformed, empty, or truncated responses", () => {
    expect(() => getGroqAssistantText({})).toThrow("Groq returned an invalid response");
    expect(() => getGroqAssistantText({ choices: [{ message: { content: "  " } }] })).toThrow(
      "Groq returned an empty answer",
    );
    expect(() =>
      getGroqAssistantText({
        choices: [{ finish_reason: "length", message: { content: "Incomplete" } }],
      }),
    ).toThrow("Groq response reached its output limit");
  });
});
