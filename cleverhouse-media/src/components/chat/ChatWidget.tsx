import { Fragment, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowUp, RotateCcw, X } from "lucide-react";
import Link from "../site/Link";
import clsx from "../../lib/clsx";
import { site } from "../../content/site";

type Msg = { role: "user" | "assistant"; content: string };

const STORAGE_KEY = "chm-chat";
const MARK = "/brand/chm-mark.png";

const suggestions = [
  "What services do you offer?",
  "What is a smart website?",
  "How does the free website evaluation work?",
  "How much do your plans cost?",
];

const welcome =
  "Hi, I'm CHM Chat. I know everything on the CleverHouse Media website, from Smart Web Design to SEO and digital marketing. What can I help you with?";

/* -------------------------------------------------------------------------- */
/* Tiny, safe Markdown renderer: paragraphs, bullet lists, **bold**, [links]() */
/* -------------------------------------------------------------------------- */
function inline(text: string, onNavigate: () => void, key: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  const re = /\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) nodes.push(text.slice(last, m.index));
    if (m[1]) {
      nodes.push(
        <strong key={`${key}b${i++}`} className="font-semibold text-bone">
          {m[1]}
        </strong>,
      );
    } else if (m[2] && m[3]) {
      const href = m[3];
      const cls =
        "font-medium text-copper-200 underline decoration-copper-300/40 underline-offset-[3px] hover:decoration-copper-200";
      if (href.startsWith("/") && !href.startsWith("//")) {
        nodes.push(
          <Link key={`${key}l${i++}`} href={href} className={cls} onClick={onNavigate}>
            {m[2]}
          </Link>,
        );
      } else if (/^(https?:|mailto:)/.test(href)) {
        nodes.push(
          <a
            key={`${key}l${i++}`}
            href={href}
            className={cls}
            target={href.startsWith("http") ? "_blank" : undefined}
            rel="noopener noreferrer"
          >
            {m[2]}
          </a>,
        );
      } else nodes.push(m[2]);
    }
    last = m.index + m[0].length;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}

function Rich({ text, onNavigate }: { text: string; onNavigate: () => void }) {
  const blocks = text.trim().split(/\n{2,}/);
  return (
    <>
      {blocks.map((block, bi) => {
        const lines = block.split("\n");
        const isList = lines.every((l) => /^\s*([-*•]|\d+\.)\s+/.test(l));
        if (isList) {
          return (
            <ul key={bi} className="my-2 space-y-1.5">
              {lines.map((l, li) => (
                <li key={li} className="flex gap-2.5">
                  <span className="mt-[0.6em] h-1 w-1 shrink-0 rounded-full bg-copper-400" />
                  <span>
                    {inline(l.replace(/^\s*([-*•]|\d+\.)\s+/, ""), onNavigate, `${bi}-${li}`)}
                  </span>
                </li>
              ))}
            </ul>
          );
        }
        return (
          <p key={bi} className="my-2 first:mt-0 last:mb-0">
            {lines.map((l, li) => (
              <Fragment key={li}>
                {li > 0 && <br />}
                {inline(l, onNavigate, `${bi}-${li}`)}
              </Fragment>
            ))}
          </p>
        );
      })}
    </>
  );
}

function Avatar({ size = 36, ring = true }: { size?: number; ring?: boolean }) {
  return (
    <span
      className={clsx(
        "relative grid shrink-0 place-items-center rounded-full bg-ink",
        ring &&
          "p-px [background:conic-gradient(from_140deg,#e2b48a,#6e4127,#cf9a6a,#9bd8cb,#e2b48a)]",
      )}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <span className="grid h-full w-full place-items-center rounded-full bg-ink-900">
        <img
          src={MARK}
          alt=""
          width={size}
          height={size}
          className="h-[58%] w-auto select-none"
          draggable={false}
        />
      </span>
    </span>
  );
}

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [hint, setHint] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  // Restore the conversation for this browser session.
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY);
      if (saved) setMessages(JSON.parse(saved) as Msg[]);
    } catch {
      // Storage unavailable (private mode): start fresh.
    }
    const t = window.setTimeout(() => setHint(true), 6000);
    const t2 = window.setTimeout(() => setHint(false), 14000);
    return () => {
      window.clearTimeout(t);
      window.clearTimeout(t2);
    };
  }, []);

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-30)));
    } catch {
      // Ignore storage errors.
    }
  }, [messages]);

  // Keep the newest message in view.
  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, busy, open]);

  useEffect(() => {
    if (open) {
      setHint(false);
      window.setTimeout(() => inputRef.current?.focus(), 250);
    }
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) {
        setOpen(false);
        launcherRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // Auto-size the input up to ~5 lines.
  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 132)}px`;
  }, [input]);

  const closeOnSmallScreens = useCallback(() => {
    if (window.matchMedia("(max-width: 639px)").matches) setOpen(false);
  }, []);

  const send = async (text: string) => {
    const content = text.trim();
    if (!content || busy) return;
    const next: Msg[] = [...messages, { role: "user", content }];
    setMessages([...next, { role: "assistant", content: "" }]);
    setInput("");
    setBusy(true);
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next }),
        signal: ctrl.signal,
      });
      if (!res.ok || !res.body) throw new Error(String(res.status));
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let acc = "";
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        acc += decoder.decode(value, { stream: true });
        setMessages([...next, { role: "assistant", content: acc }]);
      }
      if (!acc.trim()) throw new Error("empty");
    } catch (err) {
      if ((err as Error).name === "AbortError") return;
      setMessages([
        ...next,
        {
          role: "assistant",
          content: `Sorry, I couldn't connect just now. You can reach the team at ${site.email} or through the [Contact page](/contact).`,
        },
      ]);
    } finally {
      setBusy(false);
      abortRef.current = null;
    }
  };

  const reset = () => {
    abortRef.current?.abort();
    setBusy(false);
    setMessages([]);
    inputRef.current?.focus();
  };

  const waiting = busy && messages[messages.length - 1]?.content === "";

  return (
    <div className="chm-chat">
      {/* Launcher */}
      <div className="fixed bottom-4 right-4 z-[860] flex items-center gap-3 md:bottom-7 md:right-7">
        <span
          className={clsx(
            "pointer-events-none hidden rounded-full bg-ink-850/95 px-4 py-2 text-sm text-bone shadow-[0_10px_30px_-10px_rgba(0,0,0,0.7)] ring-1 ring-bone/10 backdrop-blur-xl transition-all duration-500 ease-out-expo sm:block",
            hint && !open ? "translate-x-0 opacity-100" : "translate-x-3 opacity-0",
          )}
          aria-hidden="true"
        >
          Ask <span className="text-copper-200">CHM Chat</span>
        </span>
        <button
          ref={launcherRef}
          type="button"
          onClick={() => setOpen((o) => !o)}
          onMouseEnter={() => !open && setHint(true)}
          onMouseLeave={() => setHint(false)}
          aria-expanded={open}
          aria-controls="chm-chat-panel"
          aria-label={open ? "Close CHM Chat" : "Open CHM Chat, our AI assistant"}
          className={clsx(
            "group relative grid h-16 w-16 place-items-center rounded-full shadow-[0_18px_40px_-12px_rgba(0,0,0,0.85)] transition-transform duration-500 ease-out-expo hover:scale-105",
            open && "max-sm:hidden",
          )}
        >
          <span className="absolute inset-0 animate-[spin_9s_linear_infinite] rounded-full [background:conic-gradient(from_0deg,#e2b48a,#6e4127,#cf9a6a,#9bd8cb,#e2b48a)]" />
          <span className="absolute inset-[2px] rounded-full bg-ink-900" />
          <span className="absolute inset-0 animate-pulse-ring rounded-full ring-1 ring-copper-300/40" />
          <span className="relative grid place-items-center transition-transform duration-500 ease-out-expo">
            {open ? (
              <X size={24} className="text-bone" aria-hidden="true" />
            ) : (
              <img
                src={MARK}
                alt=""
                width={30}
                height={34}
                className="h-[34px] w-auto select-none"
                draggable={false}
              />
            )}
          </span>
          {!open && (
            <span
              className="absolute right-0.5 top-0.5 h-3.5 w-3.5 rounded-full bg-verdigris-400 ring-[3px] ring-ink-900"
              aria-hidden="true"
            />
          )}
        </button>
      </div>

      {/* Panel */}
      <div
        id="chm-chat-panel"
        role="dialog"
        aria-modal="false"
        aria-label="CHM Chat assistant"
        inert={!open}
        className={clsx(
          "fixed z-[950] flex flex-col overflow-hidden bg-ink-850/[0.97] backdrop-blur-2xl transition-all duration-500 ease-out-expo",
          "inset-0 sm:inset-auto sm:bottom-[6.5rem] sm:right-4 sm:h-[min(660px,calc(100svh-8.5rem))] sm:w-[410px] sm:rounded-[30px] sm:ring-1 sm:ring-bone/10 md:bottom-[7.5rem] md:right-7",
          "sm:shadow-[0_40px_90px_-30px_rgba(0,0,0,0.9)] sm:origin-bottom-right",
          open
            ? "visible translate-y-0 opacity-100 sm:scale-100"
            : "invisible translate-y-4 opacity-0 sm:translate-y-2 sm:scale-95",
        )}
      >
        <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-linear-to-b from-copper-500/12 to-transparent" />

        {/* Header */}
        <div className="relative flex items-center gap-3 border-b border-bone/8 px-5 py-4">
          <Avatar size={44} />
          <div className="min-w-0 flex-1">
            <p className="font-display text-[1.05rem] font-medium tracking-tight text-bone">
              CHM Chat
            </p>
            <p className="flex items-center gap-1.5 text-xs text-bone/55">
              <span className="h-1.5 w-1.5 rounded-full bg-verdigris-400" aria-hidden="true" />
              AI assistant · Knows our entire site
            </p>
          </div>
          <button
            type="button"
            onClick={reset}
            className="grid h-9 w-9 place-items-center rounded-full text-bone/60 transition-colors hover:bg-bone/8 hover:text-bone"
            aria-label="Start a new conversation"
            title="New conversation"
          >
            <RotateCcw size={16} />
          </button>
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              launcherRef.current?.focus();
            }}
            className="grid h-9 w-9 place-items-center rounded-full text-bone/60 transition-colors hover:bg-bone/8 hover:text-bone"
            aria-label="Close CHM Chat"
          >
            <X size={18} />
          </button>
        </div>

        {/* Messages */}
        <div
          ref={listRef}
          data-lenis-prevent
          className="relative flex-1 space-y-5 overflow-y-auto overscroll-contain px-5 py-5"
          aria-live="polite"
        >
          <div className="flex gap-3">
            <Avatar size={30} ring={false} />
            <div className="max-w-[85%] rounded-[20px] rounded-tl-md bg-bone/[0.06] px-4 py-3 text-[0.94rem] leading-relaxed text-bone/90 ring-1 ring-bone/8">
              {welcome}
            </div>
          </div>

          {messages.length === 0 && (
            <div className="flex flex-wrap gap-2 pl-[42px]">
              {suggestions.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => send(s)}
                  className="rounded-full px-3.5 py-2 text-left text-[0.82rem] text-bone/85 ring-1 ring-copper-300/30 transition-colors hover:bg-copper-300/10 hover:text-copper-100"
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          {messages.map((m, i) =>
            m.role === "user" ? (
              <div key={i} className="flex justify-end">
                <div className="max-w-[85%] whitespace-pre-wrap rounded-[20px] rounded-tr-md bg-linear-to-br from-copper-300 to-copper-500 px-4 py-3 text-[0.94rem] leading-relaxed text-ink">
                  {m.content}
                </div>
              </div>
            ) : m.content ? (
              <div key={i} className="flex gap-3">
                <Avatar size={30} ring={false} />
                <div className="max-w-[85%] rounded-[20px] rounded-tl-md bg-bone/[0.06] px-4 py-3 text-[0.94rem] leading-relaxed text-bone/90 ring-1 ring-bone/8">
                  <Rich text={m.content} onNavigate={closeOnSmallScreens} />
                </div>
              </div>
            ) : null,
          )}

          {waiting && (
            <div className="flex items-center gap-3" aria-label="CHM Chat is typing">
              <Avatar size={30} ring={false} />
              <div className="flex gap-1.5 rounded-[20px] rounded-tl-md bg-bone/[0.06] px-4 py-4 ring-1 ring-bone/8">
                {[0, 1, 2].map((d) => (
                  <span
                    key={d}
                    className="h-2 w-2 animate-bounce rounded-full bg-copper-300/80"
                    style={{ animationDelay: `${d * 140}ms` }}
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Composer */}
        <form
          className="relative border-t border-bone/8 p-3"
          onSubmit={(e) => {
            e.preventDefault();
            void send(input);
          }}
        >
          <div className="flex items-end gap-2 rounded-[22px] bg-ink/70 p-1.5 pl-4 ring-1 ring-bone/10 transition-shadow focus-within:ring-copper-300/50">
            <label htmlFor="chm-chat-input" className="sr-only">
              Ask CHM Chat a question
            </label>
            <textarea
              id="chm-chat-input"
              ref={inputRef}
              rows={1}
              value={input}
              maxLength={1500}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  void send(input);
                }
              }}
              placeholder="Ask about our services, SEO, pricing…"
              className="max-h-[132px] flex-1 resize-none bg-transparent py-2.5 text-[0.95rem] text-bone placeholder:text-bone/40 focus:outline-none"
            />
            <button
              type="submit"
              disabled={!input.trim() || busy}
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-linear-to-br from-copper-200 to-copper-400 text-ink transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-35"
              aria-label="Send message"
            >
              <ArrowUp size={18} />
            </button>
          </div>
          <p className="mt-2 px-2 text-center text-[0.68rem] text-bone/40">
            AI answers can make mistakes. For anything important,{" "}
            <Link
              href="/contact"
              className="underline underline-offset-2 hover:text-bone/70"
              onClick={closeOnSmallScreens}
            >
              contact the team
            </Link>
            .
          </p>
        </form>
      </div>
    </div>
  );
}
