"use client";

import { MessageCircle, SendHorizonal, Sparkles, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { useTripContext } from "@/components/providers";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Msg = { role: "user" | "assistant"; content: string };

const STARTERS = ["Best time to visit Kerala?", "Budget tips for a Goa weekend", "What should I pack for Ladakh?"];
const TRIP_STARTERS = ["Suggest a rainy-day alternative", "How do I get around between these stops?", "Make day 1 more relaxed"];

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const { tripContext } = useTripContext();
  const scroller = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  const send = async (text: string) => {
    const content = text.trim();
    if (!content || busy) return;
    const history: Msg[] = [...messages, { role: "user", content }];
    setMessages([...history, { role: "assistant", content: "" }]);
    setInput("");
    setBusy(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history.slice(-20), context: tripContext ?? undefined }),
      });
      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? "The assistant is unavailable.");
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let acc = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        acc += decoder.decode(value, { stream: true });
        setMessages([...history, { role: "assistant", content: acc }]);
      }
    } catch (err) {
      setMessages([...history, { role: "assistant", content: `⚠️ ${err instanceof Error ? err.message : "Something went wrong."}` }]);
    } finally {
      setBusy(false);
    }
  };

  const starters = tripContext ? TRIP_STARTERS : STARTERS;

  return (
    <div className="no-print">
      {open && (
        <section
          aria-label="Travel assistant"
          className="surface fixed right-4 bottom-20 z-50 flex h-[min(560px,calc(100vh-7rem))] w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-4 sm:right-6"
        >
          <header className="flex items-center justify-between border-b px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="grid size-8 place-items-center rounded-full bg-accent/15 text-accent">
                <Sparkles className="size-4" />
              </span>
              <div>
                <p className="text-sm font-semibold">Wayfarer</p>
                <p className="text-xs text-muted-foreground">{tripContext ? "Knows your current trip" : "AI travel assistant"}</p>
              </div>
            </div>
            <Button variant="ghost" size="icon" aria-label="Close assistant" onClick={() => setOpen(false)}>
              <X />
            </Button>
          </header>

          <div ref={scroller} className="flex-1 space-y-3 overflow-y-auto p-4" aria-live="polite">
            {messages.length === 0 && (
              <div className="space-y-3 pt-4 text-center">
                <p className="text-sm text-muted-foreground">Ask me anything about your trip — routes, food, budgets, packing…</p>
                <div className="flex flex-col gap-2">
                  {starters.map((s) => (
                    <button key={s} onClick={() => send(s)} className="rounded-xl border px-3 py-2 text-left text-sm hover:bg-muted">
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {messages.map((m, i) => (
              <div key={i} className={cn("flex", m.role === "user" ? "justify-end" : "justify-start")}>
                <div
                  className={cn(
                    "max-w-[85%] rounded-2xl px-3.5 py-2 text-sm",
                    m.role === "user" ? "rounded-br-md bg-primary text-primary-foreground" : "rounded-bl-md bg-muted",
                  )}
                >
                  {m.role === "assistant" ? (
                    m.content ? (
                      <div className="prose prose-sm max-w-none dark:prose-invert prose-p:my-1 prose-ul:my-1 prose-li:my-0">
                        <ReactMarkdown>{m.content}</ReactMarkdown>
                      </div>
                    ) : (
                      <span className="inline-flex gap-1" aria-label="Thinking">
                        <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground" />
                        <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground [animation-delay:120ms]" />
                        <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground [animation-delay:240ms]" />
                      </span>
                    )
                  ) : (
                    m.content
                  )}
                </div>
              </div>
            ))}
          </div>

          <form
            className="flex items-end gap-2 border-t p-3"
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
          >
            <textarea
              ref={inputRef}
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send(input);
                }
              }}
              placeholder="Ask about travel…"
              aria-label="Message"
              maxLength={4000}
              className="max-h-28 min-h-10 flex-1 resize-none rounded-xl border bg-card px-3 py-2.5 text-base focus:border-accent focus:outline-none sm:text-sm"
            />
            <Button type="submit" variant="accent" size="icon" className="size-10" disabled={busy || !input.trim()} aria-label="Send">
              <SendHorizonal />
            </Button>
          </form>
        </section>
      )}

      <button
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "Close travel assistant" : "Open travel assistant"}
        aria-expanded={open}
        className="fixed right-4 bottom-4 z-50 grid size-13 place-items-center rounded-full bg-accent text-accent-foreground shadow-lg transition hover:scale-105 sm:right-6"
      >
        {open ? <X className="size-5" /> : <MessageCircle className="size-5" />}
      </button>
    </div>
  );
}
