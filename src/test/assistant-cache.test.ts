import { describe, expect, it } from "vitest";
import {
  findCachedAssistantAnswer,
  getCacheableAssistantQuestion,
  type AssistantAnswerCacheEntry,
} from "@/lib/assistant-cache";

const contextHash = "context-v1";

function entry(overrides: Partial<AssistantAnswerCacheEntry> = {}): AssistantAnswerCacheEntry {
  return {
    answer: "Réponse ASTECH",
    contextHash,
    createdAt: Date.now(),
    language: "fr",
    tokens: ["construction", "maison", "nosy", "service"],
    ...overrides,
  };
}

describe("assistant answer cache", () => {
  it("normalizes equivalent questions for exact reuse", () => {
    const first = getCacheableAssistantQuestion(
      "Quels sont vos services de construction à Nosy Be ?",
    );
    const rephrased = getCacheableAssistantQuestion(
      "Quel service de construction ASTECH propose à Nosy Be ?",
    );

    expect(first).not.toBeNull();
    expect(rephrased).toEqual(first);
  });

  it("recognizes the supported question languages", () => {
    expect(
      getCacheableAssistantQuestion("What services does ASTECH offer in Nosy Be?")?.language,
    ).toBe("en");
    expect(
      getCacheableAssistantQuestion(
        "Inona ny tolotra fanorenana ASTECH ataon'ny orinasa eto Nosy Be?",
      )?.language,
    ).toBe("mg");
  });

  it("reuses a highly similar answer but rejects weak matches", () => {
    const question = {
      language: "fr" as const,
      tokens: ["construction", "maison", "nosy", "service"],
    };

    expect(
      findCachedAssistantAnswer(
        question,
        [entry({ tokens: ["construction", "maison", "nosy", "service", "chantier"] })],
        contextHash,
      )?.answer,
    ).toBe("Réponse ASTECH");
    expect(
      findCachedAssistantAnswer(
        question,
        [entry({ tokens: ["construction", "budget", "devis", "tarif"] })],
        contextHash,
      ),
    ).toBeNull();
  });

  it("does not reuse answers for another language, site context, or expired entry", () => {
    const question = {
      language: "fr" as const,
      tokens: ["construction", "maison", "nosy", "service"],
    };

    expect(
      findCachedAssistantAnswer(question, [entry({ language: "en" })], contextHash),
    ).toBeNull();
    expect(
      findCachedAssistantAnswer(question, [entry({ contextHash: "context-v2" })], contextHash),
    ).toBeNull();
    expect(
      findCachedAssistantAnswer(
        question,
        [entry({ createdAt: Date.now() - 31 * 24 * 60 * 60 * 1000 })],
        contextHash,
      ),
    ).toBeNull();
  });

  it("skips questions that contain personal or identifying details", () => {
    expect(getCacheableAssistantQuestion("Combien coûte ma maison de 120 m2 ?")).toBeNull();
    expect(
      getCacheableAssistantQuestion("Comment ASTECH peut me contacter à martin@example.com ?"),
    ).toBeNull();
  });
});
