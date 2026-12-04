import type { ReactNode } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  askAstechAssistant: vi.fn(),
  lang: "fr" as "fr" | "mg",
}));

vi.mock("@/lib/data.functions", () => ({
  askAstechAssistant: mocks.askAstechAssistant,
}));

vi.mock("@/lib/i18n", () => ({
  useI18n: () => ({ lang: mocks.lang }),
}));

vi.mock("@tanstack/react-router", async () => {
  const React = await import("react");
  return {
    Link: ({ to, children }: { to: string; children: ReactNode }) =>
      React.createElement("a", { href: to }, children),
  };
});

import { AssistantChat } from "@/components/site/AssistantChat";

describe("AssistantChat", () => {
  beforeEach(() => {
    mocks.lang = "fr";
    mocks.askAstechAssistant.mockResolvedValue({ text: "ASTECH peut étudier votre projet." });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("opens the chat and sends a question to the server assistant", async () => {
    render(<AssistantChat />);

    fireEvent.click(screen.getByRole("button", { name: "Ouvrir l'assistant ASTECH" }));
    expect(screen.getByRole("dialog", { name: "Assistant ASTECH" })).toBeInTheDocument();

    const input = screen.getByRole("textbox", { name: "Écrivez votre question…" });
    fireEvent.change(input, { target: { value: "Pouvez-vous étudier mon projet ?" } });
    fireEvent.click(screen.getByRole("button", { name: "Envoyer" }));

    expect(await screen.findByText("ASTECH peut étudier votre projet.")).toBeInTheDocument();
    expect(mocks.askAstechAssistant).toHaveBeenCalledWith({
      data: { messages: [{ role: "user", content: "Pouvez-vous étudier mon projet ?" }] },
    });
  });

  it("shows Malagasy assistant controls when the site language is Malagasy", () => {
    mocks.lang = "mg";
    render(<AssistantChat />);

    fireEvent.click(screen.getByRole("button", { name: "Sokafy ny mpanampy ASTECH" }));
    expect(screen.getByRole("dialog", { name: "Mpanampy ASTECH" })).toBeInTheDocument();
    expect(screen.getByText(/frantsay, anglisy na malagasy/)).toBeInTheDocument();
  });
});
