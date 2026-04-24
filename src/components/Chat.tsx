import { useEffect, useMemo, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { LogOut } from "lucide-react";
import { Scenario, Character } from "@/lib/scenarios";
import { toast } from "sonner";

const CHAT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/chat`;
const PUBLISHABLE = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
const MAX_TURNS = 12;
const SCENARIO_END_TAG = "[SCENARIO_COMPLETE]";

type Role = "user" | "assistant";
interface ApiMsg { role: Role; content: string }

interface DisplayBlock {
  id: string;
  kind: "user" | "character" | "scene";
  character?: Character;
  text: string;
}

export default function Chat({
  scenario, onComplete, onExit,
}: {
  scenario: Scenario;
  onComplete: (apiMessages: ApiMsg[]) => void;
  onExit: () => void;
}) {
  const [apiMessages, setApiMessages] = useState<ApiMsg[]>([]);
  const [streaming, setStreaming] = useState(false);
  const [input, setInput] = useState("");
  const [streamingText, setStreamingText] = useState(""); // assistant in flight
  const [completed, setCompleted] = useState(false);
  const [confirmEnd, setConfirmEnd] = useState(false);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const startedRef = useRef(false);

  const userTurnCount = apiMessages.filter(m => m.role === "user").length;
  const turnDisplay = Math.min(MAX_TURNS, Math.max(1, userTurnCount + (streaming || apiMessages.length === 0 ? 0 : 1)));

  // Build display blocks from full apiMessages plus in-flight streaming
  const displayBlocks = useMemo(() => {
    const blocks: DisplayBlock[] = [
      { id: "scene", kind: "scene", text: scenario.openingScene },
    ];
    apiMessages.forEach((m, idx) => {
      if (m.role === "user") {
        blocks.push({ id: `u-${idx}`, kind: "user", text: m.content });
      } else {
        parseAssistant(m.content, scenario.characters).forEach((p, i) =>
          blocks.push({ id: `a-${idx}-${i}`, kind: "character", character: p.character, text: p.text }),
        );
      }
    });
    if (streamingText) {
      parseAssistant(streamingText, scenario.characters).forEach((p, i) =>
        blocks.push({ id: `live-${i}`, kind: "character", character: p.character, text: p.text }),
      );
    }
    return blocks;
  }, [apiMessages, streamingText, scenario]);

  // Auto-scroll
  useEffect(() => {
    const el = scrollerRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [displayBlocks.length, streamingText]);

  // Kick off opening AI message once
  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    void runStream([]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function runStream(history: ApiMsg[]) {
    setStreaming(true);
    setStreamingText("");
    let buffer = "";
    try {
      const resp = await fetch(CHAT_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${PUBLISHABLE}`,
        },
        body: JSON.stringify({ mode: "chat", scenarioId: scenario.id, messages: history }),
      });

      if (!resp.ok || !resp.body) {
        if (resp.status === 429) toast.error("Rate limit exceeded. Please wait a moment.");
        else if (resp.status === 402) toast.error("AI credits exhausted. Add funds in Settings → Workspace → Usage.");
        else toast.error("The characters didn't respond. Try again.");
        setStreaming(false);
        return;
      }

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let textBuffer = "";
      let done = false;
      while (!done) {
        const r = await reader.read();
        if (r.done) break;
        textBuffer += decoder.decode(r.value, { stream: true });
        let nl: number;
        while ((nl = textBuffer.indexOf("\n")) !== -1) {
          let line = textBuffer.slice(0, nl);
          textBuffer = textBuffer.slice(nl + 1);
          if (line.endsWith("\r")) line = line.slice(0, -1);
          if (line.startsWith(":") || line.trim() === "") continue;
          if (!line.startsWith("data: ")) continue;
          const json = line.slice(6).trim();
          if (json === "[DONE]") { done = true; break; }
          try {
            const parsed = JSON.parse(json);
            const delta = parsed.choices?.[0]?.delta?.content as string | undefined;
            if (delta) {
              buffer += delta;
              setStreamingText(buffer);
            }
          } catch {
            textBuffer = line + "\n" + textBuffer;
            break;
          }
        }
      }
    } catch (e) {
      console.error(e);
      toast.error("Connection error.");
      setStreaming(false);
      return;
    }

    // Detect scenario completion
    const hasEnd = buffer.includes(SCENARIO_END_TAG);
    const cleaned = buffer.replace(SCENARIO_END_TAG, "").trim();
    const newHistory = [...history, { role: "assistant" as Role, content: cleaned }];
    setApiMessages(newHistory);
    setStreamingText("");
    setStreaming(false);

    // Auto-end after MAX_TURNS user turns
    const userTurns = newHistory.filter(m => m.role === "user").length;
    if (hasEnd || userTurns >= MAX_TURNS) {
      finish(newHistory);
    }
  }

  function finish(history: ApiMsg[]) {
    setCompleted(true);
    setTimeout(() => onComplete(history), 1500);
  }

  async function send() {
    const text = input.trim();
    if (!text || streaming || completed) return;
    setInput("");
    const newHistory: ApiMsg[] = [...apiMessages, { role: "user", content: text }];
    setApiMessages(newHistory);
    await runStream(newHistory);
  }

  function handleKey(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  }

  return (
    <div className="flex h-screen flex-col bg-background">
      {/* Top bar */}
      <header className="z-10 flex shrink-0 items-center justify-between border-b border-white/5 bg-background/80 px-6 py-3 backdrop-blur">
        <div className="min-w-0">
          <div className="mono text-[10px] uppercase tracking-[0.2em] text-primary">{scenario.code}</div>
          <div className="truncate text-sm font-medium">{scenario.title}</div>
        </div>
        <div className="mono hidden text-xs text-muted-foreground md:block">
          Turn {turnDisplay} of {MAX_TURNS}
        </div>
        <button
          onClick={() => setConfirmEnd(true)}
          className="inline-flex items-center gap-1.5 rounded-md border border-white/20 bg-white/[0.06] px-3.5 py-2 text-xs font-medium text-foreground/90 transition-colors hover:border-amber-500/30 hover:bg-amber-500/10 hover:text-amber-200"
        >
          <LogOut size={14} />
          End Scenario
        </button>
      </header>

      {/* Messages */}
      <div ref={scrollerRef} className="flex-1 overflow-y-auto">
        <div className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-8 md:px-6">
          {displayBlocks.map((b) => {
            if (b.kind === "scene") return <SceneBlock key={b.id} text={b.text} />;
            if (b.kind === "user") return <UserMsg key={b.id} text={b.text} />;
            return <CharacterMsg key={b.id} character={b.character!} text={b.text} />;
          })}
          {streaming && !streamingText && (
            <TypingBubble character={guessNextCharacter(scenario.characters, apiMessages)} />
          )}
          {completed && (
            <div className="my-4 animate-fade-in text-center text-sm text-muted-foreground">
              Scene complete. Preparing your debrief…
            </div>
          )}
        </div>
      </div>

      {/* Input */}
      <div className="shrink-0 border-t border-white/5 bg-background/90 backdrop-blur">
        <div className="mx-auto max-w-3xl px-4 py-4 md:px-6">
          <div className="glass flex items-end gap-2 rounded-2xl p-2">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKey}
              placeholder="Type your response..."
              rows={1}
              disabled={streaming || completed}
              className="max-h-32 flex-1 resize-none bg-transparent px-3 py-2 text-[15px] leading-relaxed text-foreground placeholder:text-muted-foreground focus:outline-none disabled:opacity-60"
              style={{ minHeight: 40 }}
              onInput={(e) => {
                const t = e.currentTarget;
                t.style.height = "auto";
                t.style.height = Math.min(t.scrollHeight, 128) + "px";
              }}
            />
            <button
              onClick={send}
              disabled={!input.trim() || streaming || completed}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground transition-all hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Send
            </button>
          </div>
          <div className="mt-2 text-center text-[11px] text-muted-foreground">
            Press Enter to send · Shift+Enter for newline
          </div>
        </div>
      </div>

      {confirmEnd && (
        <ConfirmDialog
          onCancel={() => setConfirmEnd(false)}
          onConfirm={() => { setConfirmEnd(false); finish(apiMessages); }}
        />
      )}
    </div>
  );
}

/* ---------- Subcomponents ---------- */

function SceneBlock({ text }: { text: string }) {
  return (
    <div className="mx-auto max-w-xl animate-fade-in rounded-xl border border-white/5 bg-white/[0.02] px-5 py-4 text-center text-[13px] italic leading-relaxed text-muted-foreground">
      {text}
    </div>
  );
}

function UserMsg({ text }: { text: string }) {
  return (
    <div className="flex animate-slide-up flex-col items-end gap-1">
      <span className="mr-1 text-[11px] text-muted-foreground">You</span>
      <div className="max-w-[85%] rounded-2xl rounded-br-md bg-primary px-4 py-2.5 text-[15px] leading-relaxed text-primary-foreground shadow-[0_6px_24px_-12px_hsl(var(--primary)/0.6)]">
        {text}
      </div>
    </div>
  );
}

function CharacterMsg({ character, text }: { character: Character; text: string }) {
  return (
    <div className="flex animate-slide-up items-start gap-3">
      <div className={`mt-5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${character.color}`}>
        {character.initials}
      </div>
      <div className="min-w-0 max-w-[85%]">
        <div className="mb-1 text-[11px] font-medium text-foreground/80">{character.name}</div>
        <div className="rounded-2xl rounded-tl-md border border-white/[0.06] bg-white/[0.06] px-4 py-2.5 text-[15px] leading-relaxed text-foreground/95">
          <div className="prose prose-invert prose-sm max-w-none prose-p:my-1.5 prose-p:leading-relaxed">
            <ReactMarkdown>{text}</ReactMarkdown>
          </div>
        </div>
      </div>
    </div>
  );
}

function TypingBubble({ character }: { character: Character }) {
  return (
    <div className="flex animate-fade-in items-start gap-3">
      <div className={`mt-5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${character.color}`}>
        {character.initials}
      </div>
      <div>
        <div className="mb-1 text-[11px] font-medium text-foreground/80">{character.name}</div>
        <div className="flex items-center gap-1.5 rounded-2xl rounded-tl-md border border-white/[0.06] bg-white/[0.06] px-4 py-3">
          <span className="typing-dot h-1.5 w-1.5 rounded-full bg-foreground/70" />
          <span className="typing-dot h-1.5 w-1.5 rounded-full bg-foreground/70" />
          <span className="typing-dot h-1.5 w-1.5 rounded-full bg-foreground/70" />
        </div>
      </div>
    </div>
  );
}

function ConfirmDialog({ onCancel, onConfirm }: { onCancel: () => void; onConfirm: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/70 p-4 backdrop-blur-sm">
      <div className="glass w-full max-w-md animate-slide-up rounded-2xl p-6">
        <h3 className="text-lg font-semibold">End this scenario early?</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          You'll still get feedback based on the conversation so far.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <button onClick={onCancel} className="rounded-md px-4 py-2 text-sm text-muted-foreground hover:text-foreground">
            Keep going
          </button>
          <button onClick={onConfirm} className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">
            End scenario
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------- Helpers ---------- */

function parseAssistant(text: string, characters: Character[]): { character: Character; text: string }[] {
  if (!text.trim()) return [];
  const fallback = characters[0];

  // Build matchers like /^(Name)\s*:/m
  const names = characters.map(c => c.name);
  const namePattern = names.map(n => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
  const splitter = new RegExp(`(^|\\n)\\s*(${namePattern})\\s*:\\s*`, "g");

  const parts: { character: Character; text: string }[] = [];
  let lastIdx = 0;
  let lastChar: Character | null = null;
  let m: RegExpExecArray | null;

  while ((m = splitter.exec(text)) !== null) {
    if (lastChar) {
      const chunk = text.slice(lastIdx, m.index).trim();
      if (chunk) parts.push({ character: lastChar, text: chunk });
    } else if (m.index > 0) {
      const chunk = text.slice(0, m.index).trim();
      if (chunk) parts.push({ character: fallback, text: chunk });
    }
    lastChar = characters.find(c => c.name === m![2]) || fallback;
    lastIdx = splitter.lastIndex;
  }
  if (lastChar) {
    const tail = text.slice(lastIdx).trim();
    if (tail) parts.push({ character: lastChar, text: tail });
  } else {
    parts.push({ character: fallback, text: text.trim() });
  }
  return parts;
}

function guessNextCharacter(characters: Character[], history: ApiMsg[]): Character {
  // alternate based on last assistant message
  for (let i = history.length - 1; i >= 0; i--) {
    if (history[i].role === "assistant") {
      const last = history[i].content;
      const lastSpeaker = [...characters].reverse().find(c => last.includes(c.name + ":"));
      if (lastSpeaker) {
        const other = characters.find(c => c.name !== lastSpeaker.name);
        return other || lastSpeaker;
      }
    }
  }
  return characters[0];
}
