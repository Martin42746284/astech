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
    sessionStorage.clear();
    mocks.lang = "fr";
    mocks.askAstechAssistant.mockResolvedValue({ text: "ASTECH peut étudier votre projet." });
  });

  afterEach(() => {
    vi.clearAllMocks();
    sessionStorage.clear();
  });

  it("opens the chat and sends a question to the server assistant", async () => {
    const { container } = render(<AssistantChat />);

    const openButton = screen.getByRole("button", { name: "Ouvrir l'assistant ASTECH" });
    expect(openButton).toHaveTextContent("AI");
    expect(openButton).not.toHaveTextContent("Assistant IA");
    expect(container.querySelector("svg")).toBeNull();
    fireEvent.click(openButton);
    expect(screen.getByRole("dialog", { name: "Assistant ASTECH" })).toBeInTheDocument();
    expect(screen.getByText("Conseils BTP")).toBeInTheDocument();
    const sendButton = screen.getByRole("button", { name: "Envoyer" });
    expect(sendButton.querySelector("svg")).toBeInTheDocument();
    expect(container.querySelectorAll("svg")).toHaveLength(1);

    const viewport = screen.getByRole("log");
    Object.defineProperty(viewport, "scrollHeight", { configurable: true, value: 600 });
    Object.defineProperty(viewport, "scrollTop", {
      configurable: true,
      writable: true,
      value: 0,
    });
    const input = screen.getByRole("textbox", { name: "Écrivez votre question…" });
    fireEvent.change(input, { target: { value: "Pouvez-vous étudier mon projet ?" } });
    fireEvent.click(sendButton);

    expect(await screen.findByText("ASTECH peut étudier votre projet.")).toBeInTheDocument();
    expect(viewport.scrollTop).toBe(600);
    expect(mocks.askAstechAssistant).toHaveBeenCalledWith({
      data: { messages: [{ role: "user", content: "Pouvez-vous étudier mon projet ?" }] },
    });
  });

  it("shows Malagasy assistant controls when the site language is Malagasy", () => {
    mocks.lang = "mg";
    render(<AssistantChat />);

    fireEvent.click(screen.getByRole("button", { name: "Sokafy ny mpanampy ASTECH" }));
    expect(screen.getByRole("dialog", { name: "Mpanampy ASTECH" })).toBeInTheDocument();
    expect(screen.getByText(/mpanampy ny ASTECH/)).toBeInTheDocument();
  });

  it("restores the conversation after remounting within the same tab session", async () => {
    const firstRender = render(<AssistantChat />);
    fireEvent.click(screen.getByRole("button", { name: "Ouvrir l'assistant ASTECH" }));
    fireEvent.change(screen.getByRole("textbox", { name: "Écrivez votre question…" }), {
      target: { value: "Pouvez-vous étudier mon projet ?" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Envoyer" }));
    expect(await screen.findByText("ASTECH peut étudier votre projet.")).toBeInTheDocument();
    firstRender.unmount();

    render(<AssistantChat />);
    fireEvent.click(screen.getByRole("button", { name: "Ouvrir l'assistant ASTECH" }));

    expect(screen.getByText("Pouvez-vous étudier mon projet ?")).toBeInTheDocument();
    expect(screen.getByText("ASTECH peut étudier votre projet.")).toBeInTheDocument();
  });
});
