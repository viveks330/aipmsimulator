import { useEffect, useMemo, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, LogOut, RotateCcw, Target } from "lucide-react";
import { Scenario, Character } from "@/lib/scenarios";
import { toast } from "sonner";
import EvidenceCard from "@/components/EvidenceCard";
import { extractEvidence, type EvidenceCard as EvidenceCardData } from "@/lib/evidence";
import { CHAT_FUNCTION } from "@/lib/backend";
import type { FocusItem } from "@/lib/practice";

const CHAT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/${CHAT_FUNCTION}`;
const PUBLISHABLE = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
const MAX_TURNS = 12;
const OFF_TOPIC_LIMIT = 3;
const SCENARIO_END_TAG = "[SCENARIO_COMPLETE]";

type Role = "user" | "assistant";
interface ApiMsg { role: Role; content: string }

interface DisplayBlock {
  id: string;
  kind: "user" | "character" | "scene" | "evidence";
  character?: Character;
  text: string;
  card?: EvidenceCardData;
}

type GuardrailBanner = { kind: "off_topic"; strike: number } | null;
type HardStop = { kind: "off_topic_limit" | "inappropriate" | "rate_limited" | "at_capacity" } | null;

export default function Chat({
  scenario, focus = [], onComplete, onExit, onBack,
}: {
  scenario: Scenario;
  /** Moves the user chose to practice this attempt; shown as a reminder in the header. */
  focus?: FocusItem[];
  onComplete: (apiMessages: ApiMsg[]) => void;
  /** Leave to the scenario list without a debrief. */
  onExit: () => void;
  /** Leave to this scenario's brief without a debrief (the browser's Back button). */
  onBack: () => void;
}) {
  const [apiMessages, setApiMessages] = useState<ApiMsg[]>([]);
  const [streaming, setStreaming] = useState(false);
  const [input, setInput] = useState("");
  const [streamingText, setStreamingText] = useState("");
  const [completed, setCompleted] = useState(false);
  const [confirmEnd, setConfirmEnd] = useState(false);
  const [offTopicStrikes, setOffTopicStrikes] = useState(0);
  const [guardrailBanner, setGuardrailBanner] = useState<GuardrailBanner>(null);
  const [hardStop, setHardStop] = useState<HardStop>(null);
  const [showFocus, setShowFocus] = useState(false);
  const [lastError, setLastError] = useState<{ history: ApiMsg[]; message: string } | null>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const startedRef = useRef(false);

  const userTurnCount = apiMessages.filter(m => m.role === "user").length;
  const turnDisplay = Math.min(MAX_TURNS, Math.max(1, userTurnCount + (streaming || apiMessages.length === 0 ? 0 : 1)));
  const hasReplies = userTurnCount > 0;

  // --- Leaving the meeting ---
  // The meeting gets its own browser-history entry, so the browser's Back button returns to
  // the brief instead of leaving the site. Once the PM has replied, leaving (by Back or the
  // header link) asks first, because the conversation can't be recovered.
  const navigate = useNavigate();
  const location = useLocation();
  const inMeeting = (location.state as { inMeeting?: boolean } | null)?.inMeeting === true;
  const inMeetingRef = useRef(inMeeting);
  inMeetingRef.current = inMeeting;
  const pushedEntryRef = useRef(false);
  const sawEntryRef = useRef(false);
  const leavingRef = useRef(false);
  const [leaveTo, setLeaveTo] = useState<null | "landing" | "brief">(null);

  useEffect(() => {
    if (inMeeting) { sawEntryRef.current = true; return; }
    if (!sawEntryRef.current || leavingRef.current || completed) return;
    // The browser's Back button moved off the meeting's entry.
    if (!hasReplies) {
      leavingRef.current = true;
      onBack();
      return;
    }
    navigate(location.pathname + location.search, { state: { inMeeting: true } });
    setLeaveTo("brief");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inMeeting]);

  useEffect(() => {
    if (pushedEntryRef.current) return;
    pushedEntryRef.current = true;
    navigate(location.pathname + location.search, { state: { inMeeting: true } });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** Drop the meeting's history entry (if it's current) without triggering the Back prompt. */
  function releaseHistoryEntry() {
    leavingRef.current = true;
    if (inMeetingRef.current) navigate(-1);
  }

  function leave(to: "landing" | "brief") {
    setLeaveTo(null);
    releaseHistoryEntry();
    if (to === "brief") onBack();
    else onExit();
  }

  function requestLeave() {
    if (hasReplies && !completed) setLeaveTo("landing");
    else leave("landing");
  }

  const displayBlocks = useMemo(() => {
    const blocks: DisplayBlock[] = [
      { id: "scene", kind: "scene", text: scenario.openingScene },
    ];
    const shown = new Set<string>();
    // A character's text, followed by any evidence cards they put on the table (each card once).
    const pushCharacter = (key: string, character: Character, raw: string) => {
      const { text, ids } = extractEvidence(raw);
      if (text) blocks.push({ id: key, kind: "character", character, text });
      ids.forEach((evId) => {
        const card = scenario.evidence?.[evId];
        if (!card || shown.has(evId)) return;
        shown.add(evId);
        blocks.push({ id: `${key}-ev-${evId}`, kind: "evidence", character, text: "", card });
      });
    };
    apiMessages.forEach((m, idx) => {
      if (m.role === "user") {
        blocks.push({ id: `u-${idx}`, kind: "user", text: m.content });
      } else {
        parseAssistant(m.content, scenario.characters).forEach((p, i) =>
          pushCharacter(`a-${idx}-${i}`, p.character, p.text),
        );
      }
    });
    if (streamingText) {
      parseAssistant(streamingText, scenario.characters).forEach((p, i) =>
        pushCharacter(`live-${i}`, p.character, p.text),
      );
    }
    return blocks;
  }, [apiMessages, streamingText, scenario]);

  useEffect(() => {
    const el = scrollerRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [displayBlocks.length, streamingText]);

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    void runStream([]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function runStream(history: ApiMsg[], isRetry = false) {
    setStreaming(true);
    setStreamingText("");
    setLastError(null);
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
        // Try to parse a JSON error body once so we can branch on shape.
        let errBody: { error?: string } | null = null;
        try { errBody = await resp.clone().json(); } catch { /* not JSON */ }

        // New backend signals — calm inline notice, no toast, no red retry banner.
        if (resp.status === 429 && errBody?.error === "rate_limited") {
          const pruned = [...history];
          if (pruned.length && pruned[pruned.length - 1].role === "user") pruned.pop();
          setApiMessages(pruned);
          setStreamingText("");
          setStreaming(false);
          setGuardrailBanner(null);
          setHardStop({ kind: "rate_limited" });
          return;
        }
        if (resp.status === 503 && errBody?.error === "at_capacity") {
          const pruned = [...history];
          if (pruned.length && pruned[pruned.length - 1].role === "user") pruned.pop();
          setApiMessages(pruned);
          setStreamingText("");
          setStreaming(false);
          setGuardrailBanner(null);
          setHardStop({ kind: "at_capacity" });
          return;
        }

        if (resp.status === 429) toast.error("Rate limit exceeded. Please wait a moment.");
        else if (resp.status === 402) toast.error("The AI service is unavailable right now. Please try again later.");
        else {
          let msg = "The characters didn't respond. Try again.";
          if (errBody?.error && typeof errBody.error === "string") msg = errBody.error;
          toast.error(msg);
        }
        setStreaming(false);
        setLastError({ history, message: "Couldn't reach the characters." });
        return;
      }

      // Guardrail JSON response — no streaming, handle & short-circuit.
      const contentType = resp.headers.get("content-type") || "";
      if (contentType.includes("application/json")) {
        const data = await resp.json().catch(() => null);
        const verdict = data?.guardrail;
        if (verdict === "off_topic" || verdict === "inappropriate") {
          // Remove the just-sent user turn so it is never resent or stored.
          const pruned = [...history];
          if (pruned.length && pruned[pruned.length - 1].role === "user") pruned.pop();
          setApiMessages(pruned);
          setStreamingText("");
          setStreaming(false);

          if (verdict === "inappropriate") {
            setGuardrailBanner(null);
            setHardStop({ kind: "inappropriate" });
            return;
          }

          // off_topic
          const nextStrikes = offTopicStrikes + 1;
          setOffTopicStrikes(nextStrikes);
          if (nextStrikes >= OFF_TOPIC_LIMIT) {
            setGuardrailBanner(null);
            setHardStop({ kind: "off_topic_limit" });
          } else {
            setGuardrailBanner({ kind: "off_topic", strike: nextStrikes });
          }
          return;
        }
        // Unexpected JSON shape.
        toast.error("The characters didn't respond. Try again.");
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
      console.error("chat stream error", e);
      const isAbort = e instanceof DOMException && e.name === "AbortError";
      if (isAbort) {
        setStreaming(false);
        return;
      }
      // Silent one-shot retry for the very first opening turn — transient blips shouldn't
      // greet the user with an error before the scene has even loaded.
      if (!isRetry && history.length === 0) {
        setStreaming(false);
        await new Promise((r) => setTimeout(r, 600));
        return runStream(history, true);
      }
      const offline = typeof navigator !== "undefined" && navigator.onLine === false;
      const msg = offline
        ? "You appear to be offline."
        : "Couldn't reach the characters. Check your connection and try again.";
      toast.error(msg);
      setStreaming(false);
      setLastError({ history, message: msg });
      return;
    }

    const hasEnd = buffer.includes(SCENARIO_END_TAG);
    const cleaned = buffer.replace(SCENARIO_END_TAG, "").trim();
    const newHistory = [...history, { role: "assistant" as Role, content: cleaned }];
    setApiMessages(newHistory);
    setStreamingText("");
    setStreaming(false);

    const userTurns = newHistory.filter(m => m.role === "user").length;
    if (hasEnd || userTurns >= MAX_TURNS) {
      finish(newHistory);
    }
  }

  function finish(history: ApiMsg[]) {
    setCompleted(true);
    setTimeout(() => {
      releaseHistoryEntry();
      onComplete(history);
    }, 1500);
  }

  function restart() {
    setApiMessages([]);
    setStreamingText("");
    setOffTopicStrikes(0);
    setGuardrailBanner(null);
    setHardStop(null);
    setCompleted(false);
    setInput("");
    setLastError(null);
    startedRef.current = true; // block the mount effect from double-firing
    void runStream([]);
  }

  async function send() {
    const text = input.trim();
    if (!text || streaming || completed || hardStop) return;
    setInput("");
    // Sending a new message clears any lingering off-topic banner or retry prompt.
    setGuardrailBanner(null);
    setLastError(null);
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

  const inputDisabled = streaming || completed || !!hardStop;

  return (
    <div className="flex h-screen flex-col bg-background">
      <header className="z-10 flex shrink-0 items-center justify-between border-b border-white/5 bg-background/80 px-6 py-3 backdrop-blur">
        <div className="flex min-w-0 items-center gap-3 sm:gap-4">
          <button
            onClick={requestLeave}
            disabled={completed}
            aria-label="Back to scenarios"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-md px-1.5 py-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground disabled:opacity-40"
          >
            <ArrowLeft size={16} />
            <span className="hidden sm:inline">Scenarios</span>
          </button>
          <div className="h-8 w-px shrink-0 bg-white/10" aria-hidden />
          <div className="min-w-0">
            <div className="mono text-[10px] uppercase tracking-[0.2em] text-primary">{scenario.code}</div>
            <div className="truncate text-sm font-medium">{scenario.title}</div>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="mono hidden text-xs text-muted-foreground md:block">
            Turn {turnDisplay} of {MAX_TURNS}
          </div>
          {focus.length > 0 && (
            <button
              onClick={() => setShowFocus((v) => !v)}
              aria-expanded={showFocus}
              className="inline-flex items-center gap-1.5 rounded-md border border-primary/30 bg-primary/10 px-3 py-2 text-xs font-medium text-primary transition-colors hover:bg-primary/15"
            >
              <Target size={14} />
              Your focus
            </button>
          )}
        </div>
        <button
          onClick={() => setConfirmEnd(true)}
          className="inline-flex items-center gap-1.5 rounded-md border border-white/20 bg-white/[0.06] px-3.5 py-2 text-xs font-medium text-foreground/90 transition-colors hover:border-amber-500/30 hover:bg-amber-500/10 hover:text-amber-200"
        >
          <LogOut size={14} />
          End Scenario
        </button>
      </header>

      {showFocus && focus.length > 0 && (
        <div className="z-10 shrink-0 border-b border-white/5 bg-primary/[0.06] px-6 py-3">
          <ol className="mx-auto max-w-3xl space-y-1.5 text-[13px] leading-relaxed">
            {focus.map((f, i) => (
              <li key={f.id} className="flex gap-2.5">
                <span className="mono text-primary/80">{i + 1}</span>
                <span>
                  <span className="font-medium text-foreground">{f.label}.</span>{" "}
                  <span className="text-muted-foreground">{f.lesson.expert}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      )}

      <div ref={scrollerRef} className="flex-1 overflow-y-auto">
        <div className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-8 md:px-6">
          {displayBlocks.map((b) => {
            if (b.kind === "scene") return <SceneBlock key={b.id} text={b.text} />;
            if (b.kind === "user") return <UserMsg key={b.id} text={b.text} />;
            if (b.kind === "evidence") return <EvidenceCard key={b.id} card={b.card!} sharedBy={b.character!.name} />;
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

      <div className="shrink-0 border-t border-white/5 bg-background/90 backdrop-blur">
        <div className="mx-auto max-w-3xl px-4 py-4 md:px-6">
          {lastError && !hardStop && !streaming && (
            <div className="mb-3 flex animate-fade-in items-start gap-3 rounded-xl border border-red-500/25 bg-red-500/[0.08] px-4 py-3 text-sm text-red-100">
              <div className="flex-1 leading-relaxed">{lastError.message}</div>
              <button
                onClick={() => void runStream(lastError.history, true)}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-red-400/30 bg-red-400/10 px-3 py-1.5 text-xs font-medium text-red-100 transition-colors hover:bg-red-400/20"
              >
                <RotateCcw size={12} />
                Retry
              </button>
            </div>
          )}
          {guardrailBanner && !hardStop && (
            <div className="mb-3 flex animate-fade-in items-start gap-3 rounded-xl border border-amber-500/25 bg-amber-500/[0.08] px-4 py-3 text-sm text-amber-100">
              <div className="flex-1 leading-relaxed">
                That's off-topic for this scenario — try to stay in the room.{" "}
                <span className="text-amber-200/70">
                  (Reminder {guardrailBanner.strike} of {OFF_TOPIC_LIMIT - 1})
                </span>
              </div>
              <button
                onClick={() => setGuardrailBanner(null)}
                className="shrink-0 rounded-md border border-amber-400/30 bg-amber-400/10 px-3 py-1.5 text-xs font-medium text-amber-100 transition-colors hover:bg-amber-400/20"
              >
                Dismiss & continue
              </button>
            </div>
          )}
          {hardStop && (hardStop.kind === "rate_limited" || hardStop.kind === "at_capacity") && (
            <div className="mb-3 flex animate-fade-in items-start gap-3 rounded-xl border border-amber-500/25 bg-amber-500/[0.08] px-4 py-3 text-sm text-amber-100">
              <div className="flex-1 leading-relaxed">
                {hardStop.kind === "rate_limited"
                  ? "You've hit the usage limit for now — take a short break and come back in a bit."
                  : "We're experiencing high demand right now. Please try again a little later — thanks for your patience!"}
              </div>
              <button
                onClick={restart}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-amber-400/30 bg-amber-400/10 px-3 py-1.5 text-xs font-medium text-amber-100 transition-colors hover:bg-amber-400/20"
              >
                <RotateCcw size={12} />
                Restart scenario
              </button>
            </div>
          )}
          <div className="glass flex items-end gap-2 rounded-2xl p-2">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKey}
              placeholder={hardStop ? "Restart the scenario to continue…" : "Type your response..."}
              rows={1}
              disabled={inputDisabled}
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
              disabled={!input.trim() || inputDisabled}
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
        <EndDialog
          canDebrief={hasReplies}
          onCancel={() => setConfirmEnd(false)}
          onDebrief={() => { setConfirmEnd(false); finish(apiMessages); }}
          onLeave={() => { setConfirmEnd(false); leave("landing"); }}
        />
      )}

      {leaveTo && (
        <LeaveDialog onStay={() => setLeaveTo(null)} onLeave={() => leave(leaveTo)} />
      )}

      {hardStop && (hardStop.kind === "off_topic_limit" || hardStop.kind === "inappropriate") && (
        <HardStopDialog kind={hardStop.kind} onRestart={restart} />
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

function EndDialog({
  canDebrief, onCancel, onDebrief, onLeave,
}: {
  canDebrief: boolean;
  onCancel: () => void;
  onDebrief: () => void;
  onLeave: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/70 p-4 backdrop-blur-sm">
      <div role="dialog" aria-modal="true" aria-labelledby="end-title" className="glass w-full max-w-lg animate-slide-up rounded-2xl p-6">
        <h3 id="end-title" className="text-lg font-semibold">End this scenario?</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          {canDebrief
            ? "Get a debrief on the conversation so far, or leave without one."
            : "You haven't replied yet, so there's nothing to debrief."}
        </p>
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end sm:gap-3">
          <button onClick={onCancel} className="whitespace-nowrap rounded-md px-4 py-2 text-sm text-muted-foreground hover:text-foreground">
            Keep going
          </button>
          <button
            onClick={onLeave}
            className="whitespace-nowrap rounded-md border border-white/15 bg-white/[0.04] px-4 py-2 text-sm font-medium text-foreground hover:bg-white/[0.08]"
          >
            Leave without debrief
          </button>
          {canDebrief && (
            <button onClick={onDebrief} className="whitespace-nowrap rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">
              End and get my debrief
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function LeaveDialog({ onStay, onLeave }: { onStay: () => void; onLeave: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/70 p-4 backdrop-blur-sm">
      <div role="dialog" aria-modal="true" aria-labelledby="leave-title" className="glass w-full max-w-md animate-slide-up rounded-2xl p-6">
        <h3 id="leave-title" className="text-lg font-semibold">Leave this meeting?</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          Your conversation won't be saved and you won't get a debrief.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <button onClick={onStay} className="rounded-md px-4 py-2 text-sm text-muted-foreground hover:text-foreground">
            Stay
          </button>
          <button onClick={onLeave} className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">
            Leave
          </button>
        </div>
      </div>
    </div>
  );
}

function HardStopDialog({ kind, onRestart }: { kind: "off_topic_limit" | "inappropriate"; onRestart: () => void }) {
  const isOffTopic = kind === "off_topic_limit";
  const heading = isOffTopic ? "Let's reset." : "Scenario ended.";
  const body = isOffTopic
    ? "You've gone off-topic too many times. Restart the scenario to jump back in."
    : "This message violates our usage policy, so the scenario has ended. Please restart and keep it professional.";
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-4 backdrop-blur-sm">
      <div className="glass w-full max-w-md animate-slide-up rounded-2xl p-6">
        <h3 className="text-lg font-semibold">{heading}</h3>
        <p className="mt-2 text-sm text-muted-foreground">{body}</p>
        <div className="mt-6 flex justify-end">
          <button
            onClick={onRestart}
            className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            <RotateCcw size={14} />
            Restart scenario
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
