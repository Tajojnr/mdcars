"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { CarCard, Criteria } from "@/lib/ai/engine";

type Msg = { role: "user" | "assistant"; content: string; cars?: CarCard[]; whatsapp?: string };

const SUGGESTIONS = [
  "Family SUV under ₦40 million",
  "Fuel-efficient car for Lagos traffic",
  "Show me your luxury cars",
  "Compare RAV4 and CR-V",
];

const GREETING =
  "Welcome to MD CARS. I can search our current stock for you. What kind of car are you looking for, and roughly what budget do you have in mind?";

const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "";

export default function AIChatWidget() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const criteria = useRef<Criteria>({ page: 0 });
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [msgs, busy, open]);

  if (pathname.startsWith("/admin")) return null;

  const send = async (text: string) => {
    const content = text.trim();
    if (!content || busy) return;
    const next: Msg[] = [...msgs, { role: "user", content }];
    setMsgs(next);
    setInput("");
    setBusy(true);
    try {
      const { respond } = await import("@/lib/ai/engine");
      await new Promise((r) => setTimeout(r, 500 + Math.random() * 500));
      const out = respond(content, criteria.current);
      criteria.current = out.criteria;
      setMsgs([...next, { role: "assistant", content: out.reply.text, cars: out.reply.cars, whatsapp: out.reply.whatsapp }]);
    } catch {
      setMsgs([...next, { role: "assistant", content: "Sorry, something went wrong. Please try again." }]);
    } finally {
      setBusy(false);
    }
  };

  const reset = () => {
    setMsgs([]);
    setInput("");
    criteria.current = { page: 0 };
  };

  return (
    <>
      {!open && (
        <button
          onClick={() => setOpen(true)}
          aria-label="Open car consultant"
          className="fixed bottom-5 right-5 z-40 flex items-center gap-2 bg-red px-5 py-3 text-xs font-semibold tracking-[0.2em] text-white shadow-lg shadow-red/30 hover:bg-red/85"
        >
          <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-white" />
          ASK AI
        </button>
      )}

      {open && (
        <div className="fixed inset-x-3 bottom-3 z-40 flex h-[75svh] max-h-[640px] flex-col border border-steel bg-obsidian shadow-2xl sm:inset-x-auto sm:bottom-5 sm:right-5 sm:w-[400px]">
          <div className="flex items-center justify-between border-b border-steel bg-graphite px-4 py-3">
            <div>
              <p className="font-display text-xl leading-none tracking-wide">
                MD CARS <span className="text-red">CONSULTANT</span>
              </p>
              <p className="mt-1 text-[10px] tracking-[0.2em] text-silver">ANSWERS FROM OUR CURRENT STOCK</p>
            </div>
            <div className="flex items-center gap-1">
              {msgs.length > 0 && (
                <button onClick={reset} className="px-2 text-[10px] tracking-widest text-silver hover:text-porcelain">
                  NEW CHAT
                </button>
              )}
              <button onClick={() => setOpen(false)} aria-label="Close" className="px-2 text-xl text-silver hover:text-red">
                ✕
              </button>
            </div>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4 text-sm leading-relaxed">
            <div className="max-w-[88%] bg-graphite px-4 py-3 text-silver">{GREETING}</div>

            {msgs.length === 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => send(s)}
                    className="border border-steel px-3 py-2 text-left text-xs text-silver hover:border-red hover:text-porcelain"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}

            {msgs.map((m, i) =>
              m.role === "user" ? (
                <div key={i} className="ml-auto max-w-[88%] bg-red px-4 py-3 text-white">
                  {m.content}
                </div>
              ) : (
                <div key={i} className="space-y-2">
                  <div className="max-w-[88%] whitespace-pre-wrap bg-graphite px-4 py-3 text-silver">{m.content}</div>
                  {m.cars?.map((c) => (
                    <Link
                      key={c.slug}
                      href={`/inventory/${c.slug}`}
                      onClick={() => setOpen(false)}
                      className="flex max-w-[94%] gap-3 border border-steel bg-graphite p-2 hover:border-red"
                    >
                      {c.image && <img src={c.image} alt="" className="h-16 w-24 shrink-0 object-cover" />}
                      <div className="min-w-0">
                        <p className="truncate text-sm text-porcelain">{c.title}</p>
                        <p className="font-display text-xl leading-tight tracking-wide text-red">{c.price}</p>
                        <p className="truncate text-[11px] text-silver">{c.meta}</p>
                      </div>
                    </Link>
                  ))}
                  {m.whatsapp && (
                    <a
                      href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(m.whatsapp)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block bg-red px-5 py-3 text-xs font-semibold tracking-widest text-white hover:bg-red/85"
                    >
                      CHAT ON WHATSAPP
                    </a>
                  )}
                </div>
              )
            )}

            {busy && (
              <div className="flex w-16 gap-1 bg-graphite px-4 py-4">
                <span className="h-2 w-2 animate-bounce rounded-full bg-silver" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-silver [animation-delay:0.15s]" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-silver [animation-delay:0.3s]" />
              </div>
            )}
            <div ref={endRef} />
          </div>

          <div className="flex gap-2 border-t border-steel p-3">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") send(input);
              }}
              maxLength={300}
              placeholder="Ask about any car..."
              className="min-w-0 flex-1 border border-steel bg-graphite px-3 py-3 text-base text-porcelain outline-none placeholder:text-silver/60 focus:border-red"
            />
            <button
              onClick={() => send(input)}
              disabled={busy || !input.trim()}
              className="bg-red px-5 text-xs font-semibold tracking-widest text-white disabled:opacity-40"
            >
              SEND
            </button>
          </div>
        </div>
      )}
    </>
  );
}
