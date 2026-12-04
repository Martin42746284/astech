import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { limitAssistantHistory } from "@/lib/assistant-messages";
import { askAstechAssistant } from "@/lib/data.functions";
import { useI18n } from "@/lib/i18n";

type Message = { role: "user" | "assistant"; content: string };
const SESSION_HISTORY_KEY = "astech-assistant-history-v1";

function isMessage(value: unknown): value is Message {
  return (
    typeof value === "object" &&
    value !== null &&
    "role" in value &&
    (value.role === "user" || value.role === "assistant") &&
    "content" in value &&
    typeof value.content === "string"
  );
}

function isMessageList(value: unknown): value is Message[] {
  return Array.isArray(value) && value.every(isMessage);
}

export function AssistantChat() {
  const { lang } = useI18n();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [historyReady, setHistoryReady] = useState(false);
  const messagesViewportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const saved = window.sessionStorage.getItem(SESSION_HISTORY_KEY);
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        if (isMessageList(parsed)) setMessages(parsed);
        else {
          console.error("Invalid ASTECH assistant session history");
          window.sessionStorage.removeItem(SESSION_HISTORY_KEY);
        }
      }
    } catch (error) {
      console.error("Could not restore ASTECH assistant session history", error);
    } finally {
      setHistoryReady(true);
    }
  }, []);

  useEffect(() => {
    if (!historyReady) return;
    try {
      if (messages.length) {
        window.sessionStorage.setItem(SESSION_HISTORY_KEY, JSON.stringify(messages));
      } else {
        window.sessionStorage.removeItem(SESSION_HISTORY_KEY);
      }
    } catch (error) {
      console.error("Could not save ASTECH assistant session history", error);
    }
  }, [historyReady, messages]);
  const copy =
    lang === "mg"
      ? {
          title: "Mpanampy ASTECH",
          subtitle: "Torohevitra BTP",
          assistantLabel: "ASTECH IA",
          greeting:
            "Manao ahoana ! Izaho dia mpanampy ny ASTECH. Anontanio momba ny tolotray na ny fanorenana.",
          placeholder: "Soraty eto ny fanontanianao…",
          send: "Alefaso",
          close: "Hidio",
          open: "Sokafy ny mpanampy ASTECH",
          contact: "Hangataka tombam-bidy",
          suggestions: [
            {
              label: "Tolotra ASTECH",
              question: "Inona avy ny tolotra ASTECH any Nosy Be?",
            },
            {
              label: "Fanorenana",
              question: "Inona no tokony ho fantatra alohan'ny hanorenana trano?",
            },
            {
              label: "Fanontaniana BTP",
              question: "Ahoana no fisafidianana fondation mety?",
            },
          ],
          error:
            "Tsy afaka mamaly ny mpanampy amin'izao fotoana izao. Mifandraisa aminay amin'ny alalan'ny taratasy.",
        }
      : {
          title: "Assistant ASTECH",
          subtitle: "Conseils BTP",
          assistantLabel: "ASTECH IA",
          greeting:
            "Bonjour ! Je suis l'Assistant d'ASTECH. Posez vos questions sur nos services ou le BTP.",
          placeholder: "Écrivez votre question…",
          send: "Envoyer",
          close: "Fermer",
          open: "Ouvrir l'assistant ASTECH",
          contact: "Demander un devis",
          suggestions: [
            {
              label: "Services ASTECH",
              question: "Quels services ASTECH propose-t-elle à Nosy Be ?",
            },
            {
              label: "Construire à Nosy Be",
              question: "Quels points prévoir pour construire à Nosy Be ?",
            },
            {
              label: "Question BTP",
              question: "Comment choisir une fondation adaptée ?",
            },
          ],
          error:
            "L’assistant ne peut pas répondre pour le moment. Vous pouvez nous contacter via le formulaire.",
        };

  useEffect(() => {
    const viewport = messagesViewportRef.current;
    if (viewport) viewport.scrollTop = viewport.scrollHeight;
  }, [failed, messages, open, sending]);

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const content = input.trim();
    if (!content || sending) return;

    const nextMessages = [...messages, { role: "user" as const, content }];
    setMessages(nextMessages);
    setInput("");
    setFailed(false);
    setSending(true);
    try {
      const result = await askAstechAssistant({
        data: { messages: limitAssistantHistory(nextMessages) },
      });
      setMessages((current) => [...current, { role: "assistant", content: result.text }]);
    } catch {
      setFailed(true);
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      {open && (
        <section
          role="dialog"
          aria-label={copy.title}
          className="fixed bottom-4 right-4 z-[60] flex h-[min(calc(100dvh-2rem),44rem)] w-[calc(100vw-3rem)] max-w-md flex-col overflow-hidden rounded-[1.75rem] border border-border/70 bg-card shadow-2xl shadow-secondary/25 ring-1 ring-black/5 sm:right-6"
        >
          <header className="relative flex shrink-0 items-center gap-3 overflow-hidden bg-gradient-to-br from-secondary via-secondary to-accent px-5 py-4 text-secondary-foreground">
            <div className="absolute -right-8 -top-12 h-32 w-32 rounded-full bg-primary/10 blur-2xl" />
            <div className="relative grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-primary font-display text-lg font-black tracking-[-0.08em] text-primary-foreground shadow-glow">
              AI
            </div>
            <div className="relative min-w-0 flex-1">
              <p className="truncate text-sm font-extrabold tracking-tight">{copy.title}</p>
              <p className="mt-0.5 truncate text-[11px] font-medium text-secondary-foreground/75">
                {copy.subtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={copy.close}
              className="relative rounded-full border border-white/15 bg-white/10 px-3 py-2 text-xs font-semibold transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              {copy.close}
            </button>
          </header>

          <div
            ref={messagesViewportRef}
            role="log"
            className="min-h-0 flex-1 overflow-y-auto bg-gradient-to-b from-muted/50 to-background p-4 sm:p-5"
            aria-live="polite"
          >
            <div className="space-y-4">
              {messages.length === 0 && (
                <>
                  <div className="flex items-end gap-2">
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-secondary text-[10px] font-black tracking-[-0.08em] text-primary">
                      AI
                    </span>
                    <div className="max-w-[88%] rounded-2xl rounded-bl-md border border-border/70 bg-card p-3.5 shadow-sm">
                      <p className="mb-1 text-[10px] font-extrabold uppercase tracking-[0.12em] text-accent">
                        {copy.assistantLabel}
                      </p>
                      <p className="whitespace-pre-wrap text-sm leading-relaxed text-card-foreground">
                        {copy.greeting}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 pl-10">
                    {copy.suggestions.map((suggestion) => (
                      <button
                        key={suggestion.label}
                        type="button"
                        onClick={() => setInput(suggestion.question)}
                        className="rounded-full border border-border bg-card px-3 py-1.5 text-left text-xs font-semibold text-secondary shadow-sm transition hover:border-accent/40 hover:bg-accent/5 hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        {suggestion.label}
                      </button>
                    ))}
                  </div>
                </>
              )}
              {messages.map((message, index) => (
                <div
                  key={`${index}-${message.role}`}
                  className={`flex items-end gap-2 ${message.role === "user" ? "justify-end" : ""}`}
                >
                  {message.role === "assistant" && (
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-secondary text-[10px] font-black tracking-[-0.08em] text-primary">
                      AI
                    </span>
                  )}
                  <p
                    className={`max-w-[86%] whitespace-pre-wrap break-words rounded-2xl p-3.5 text-sm leading-relaxed shadow-sm ${
                      message.role === "user"
                        ? "rounded-br-md bg-secondary text-secondary-foreground"
                        : "rounded-bl-md border border-border/70 bg-card text-card-foreground"
                    }`}
                  >
                    {message.content}
                  </p>
                </div>
              ))}
              {sending && (
                <div className="flex items-end gap-2">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-secondary text-[10px] font-black tracking-[-0.08em] text-primary">
                    AI
                  </span>
                  <p
                    className="rounded-2xl rounded-bl-md border border-border/70 bg-card px-3.5 py-3 text-sm text-muted-foreground shadow-sm"
                    role="status"
                  >
                    {lang === "mg" ? "Mieritreritra…" : "L’assistant rédige une réponse…"}
                  </p>
                </div>
              )}
              {failed && (
                <p
                  className="ml-10 rounded-2xl border border-destructive/20 bg-destructive/5 p-3 text-sm text-destructive"
                  role="alert"
                >
                  {copy.error}
                </p>
              )}
            </div>
          </div>

          <div className="shrink-0 space-y-3 border-t border-border/70 bg-card p-3.5 sm:p-4">
            <form
              onSubmit={sendMessage}
              className="flex items-end gap-2 rounded-2xl border border-input bg-background p-2 shadow-sm transition focus-within:border-accent/50 focus-within:ring-2 focus-within:ring-ring/30"
            >
              <Textarea
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder={copy.placeholder}
                aria-label={copy.placeholder}
                maxLength={1200}
                rows={2}
                disabled={!historyReady}
                className="min-h-10 resize-none border-0 bg-transparent px-2 py-2 shadow-none focus-visible:ring-0"
              />
              <Button
                type="submit"
                size="icon"
                aria-label={copy.send}
                disabled={!historyReady || sending || !input.trim()}
                className="h-10 w-10 shrink-0 rounded-xl bg-secondary p-0 text-secondary-foreground hover:bg-secondary/90"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
              </Button>
            </form>
            <Button asChild variant="cta" size="sm" className="w-full rounded-xl">
              <Link to="/contact">{copy.contact}</Link>
            </Button>
          </div>
        </section>
      )}
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-haspopup="dialog"
          aria-label={copy.open}
          className="fixed bottom-24 right-4 z-[60] grid h-16 w-16 place-items-center rounded-full border-2 border-white/25 bg-secondary text-primary shadow-2xl shadow-secondary/35 transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 sm:right-6"
        >
          <span className="font-display text-lg font-black tracking-[-0.08em]">AI</span>
        </button>
      )}
    </>
  );
}
