import { useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { Bot, Send, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { askAstechAssistant } from "@/lib/data.functions";
import { useI18n } from "@/lib/i18n";

type Message = { role: "user" | "assistant"; content: string };

export function AssistantChat() {
  const { lang } = useI18n();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const copy =
    lang === "mg"
      ? {
          title: "Mpanampy ASTECH",
          greeting:
            "Manao ahoana! Afaka mamaly amin'ny teny frantsay, anglisy na malagasy aho. Anontanio momba ny tolotray na ny fanorenana.",
          placeholder: "Soraty eto ny fanontanianao…",
          send: "Alefaso",
          close: "Hidio ny mpanampy",
          open: "Sokafy ny mpanampy ASTECH",
          contact: "Hangataka tombam-bidy",
          privacy:
            "Aza manoratra angon-drakitra manokana. Ampiasao ny taratasy fangatahana tombam-bidy.",
          error:
            "Tsy afaka mamaly ny mpanampy amin'izao fotoana izao. Mifandraisa aminay amin'ny alalan'ny taratasy.",
        }
      : {
          title: "Assistant ASTECH",
          greeting:
            "Bonjour ! Je peux répondre en français, anglais ou malgache. Posez vos questions sur nos services ou le BTP.",
          placeholder: "Écrivez votre question…",
          send: "Envoyer",
          close: "Fermer l'assistant",
          open: "Ouvrir l'assistant ASTECH",
          contact: "Demander un devis",
          privacy: "N’indiquez pas de données personnelles. Pour un devis, utilisez le formulaire.",
          error:
            "L’assistant ne peut pas répondre pour le moment. Vous pouvez nous contacter via le formulaire.",
        };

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
      const result = await askAstechAssistant({ data: { messages: nextMessages.slice(-10) } });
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
          className="fixed bottom-24 right-4 z-50 flex h-[min(70vh,36rem)] w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-xl border bg-card shadow-card sm:right-6"
        >
          <header className="flex items-center justify-between bg-secondary px-4 py-3 text-secondary-foreground">
            <div className="flex items-center gap-2 font-semibold">
              <Bot className="h-5 w-5" />
              {copy.title}
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={copy.close}
              className="rounded p-1 hover:bg-secondary-foreground/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X className="h-5 w-5" />
            </button>
          </header>

          <div className="flex-1 space-y-3 overflow-y-auto p-4" aria-live="polite">
            {messages.length === 0 && (
              <p className="max-w-[90%] whitespace-pre-wrap rounded-lg bg-muted p-3 text-sm">
                {copy.greeting}
              </p>
            )}
            {messages.map((message, index) => (
              <p
                key={`${index}-${message.role}`}
                className={`max-w-[90%] whitespace-pre-wrap break-words rounded-lg p-3 text-sm ${message.role === "user" ? "ml-auto bg-primary text-primary-foreground" : "bg-muted"}`}
              >
                {message.content}
              </p>
            ))}
            {sending && (
              <p className="text-sm text-muted-foreground" role="status">
                {lang === "mg" ? "Mieritreritra…" : "L’assistant rédige une réponse…"}
              </p>
            )}
            {failed && (
              <p className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive" role="alert">
                {copy.error}
              </p>
            )}
          </div>

          <div className="space-y-2 border-t p-3">
            <p className="text-xs text-muted-foreground">{copy.privacy}</p>
            <form onSubmit={sendMessage} className="flex items-end gap-2">
              <Textarea
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder={copy.placeholder}
                aria-label={copy.placeholder}
                maxLength={1200}
                rows={2}
                className="min-h-10 resize-none"
              />
              <Button
                type="submit"
                size="icon"
                aria-label={copy.send}
                disabled={sending || !input.trim()}
              >
                <Send className="h-4 w-4" />
              </Button>
            </form>
            <Button asChild variant="outline" size="sm" className="w-full">
              <Link to="/contact">{copy.contact}</Link>
            </Button>
          </div>
        </section>
      )}
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={copy.open}
          className="fixed bottom-24 right-5 z-50 grid h-14 w-14 place-items-center rounded-full bg-primary text-primary-foreground shadow-glow transition-transform hover:scale-110"
        >
          <Bot className="h-7 w-7" />
        </button>
      )}
    </>
  );
}
