export type AssistantMessage = { role: "user" | "assistant"; content: string };

export const MAX_ASSISTANT_HISTORY_MESSAGES = 10;
export const MAX_ASSISTANT_HISTORY_CHARACTERS = 12_000;
const MAX_USER_MESSAGE_CHARACTERS = 1_200;
const MAX_ASSISTANT_MESSAGE_CHARACTERS = 10_000;

export function limitAssistantHistory(messages: AssistantMessage[]): AssistantMessage[] {
  const recentMessages = messages.slice(-MAX_ASSISTANT_HISTORY_MESSAGES);
  const selected: AssistantMessage[] = [];
  let totalCharacters = 0;

  for (let index = recentMessages.length - 1; index >= 0; index -= 1) {
    const message = recentMessages[index];
    if (!message || totalCharacters + message.content.length > MAX_ASSISTANT_HISTORY_CHARACTERS) {
      break;
    }

    selected.unshift(message);
    totalCharacters += message.content.length;
  }

  return selected;
}

export function validateAssistantMessages(input: unknown): AssistantMessage[] {
  if (
    !Array.isArray(input) ||
    input.length === 0 ||
    input.length > MAX_ASSISTANT_HISTORY_MESSAGES
  ) {
    throw new Error("Invalid assistant conversation");
  }

  const messages = input.map((item): AssistantMessage => {
    if (typeof item !== "object" || item === null) throw new Error("Invalid assistant message");
    const message = item as Record<string, unknown>;
    const maxLength =
      message.role === "user" ? MAX_USER_MESSAGE_CHARACTERS : MAX_ASSISTANT_MESSAGE_CHARACTERS;
    if (
      (message.role !== "user" && message.role !== "assistant") ||
      typeof message.content !== "string" ||
      !message.content.trim() ||
      message.content.length > maxLength
    ) {
      throw new Error("Invalid assistant message");
    }
    return { role: message.role, content: message.content.trim() };
  });

  if (
    messages.at(-1)?.role !== "user" ||
    messages.reduce((total, message) => total + message.content.length, 0) >
      MAX_ASSISTANT_HISTORY_CHARACTERS
  ) {
    throw new Error("Invalid assistant conversation");
  }
  return messages;
}
