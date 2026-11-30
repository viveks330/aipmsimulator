import { useEffect, useState } from "react";
import { Scenario } from "@/lib/scenarios";
import { supabase } from "@/integrations/supabase/client";
import { CHAT_FUNCTION } from "@/lib/backend";
import { toast } from "sonner";
import { Feedback, formatDebrief } from "@/lib/debrief";
import DebriefRating from "@/components/DebriefRating";
import Scorecard from "@/components/Scorecard";
import { stripEvidence } from "@/lib/evidence";
import PracticeNext from "@/components/PracticeNext";
import { FocusItem, PRACTICE, focusMoves } from "@/lib/practice";

interface ApiMsg { role: "user" | "assistant"; content: string }

const LOADING_PHRASES = ["Analyzing your conversation…", "Generating your debrief…"];

export default function FeedbackScreen({
  scenario, transcript, onRetry, onHome,
}: {
  scenario: Scenario;
  transcript: ApiMsg[];
  /** Restart the scenario; `focus` carries the moves to practice into the next attempt. */
  onRetry: (focus?: FocusItem[]) => void;
  onHome: () => void;
}) {
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [copied, setCopied] = useState(false);

  const copyDebrief = async () => {
    if (!feedback) return;
    try {
      await navigator.clipboard.writeText(formatDebrief(scenario.title, feedback));
      setCopied(true);
      toast.success("Debrief copied to clipboard");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Couldn't copy — try selecting the text instead.");
    }
  };

  useEffect(() => {
    const t = setInterval(() => setPhaseIdx(i => (i + 1) % LOADING_PHRASES.length), 2000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { data, error: err } = await supabase.functions.invoke(CHAT_FUNCTION, {
          body: { mode: "feedback", scenarioId: scenario.id, messages: transcript },
        });
        if (cancelled) return;
        if (err) throw err;
        if (data?.feedback?.did_well) {
          setFeedback(data.feedback);
        } else {
          setError("missing");
        }
      } catch (e) {
        console.error(e);
        if (!cancelled) {
          setError("failed");
          toast.error("Couldn't generate debrief.");
        }
      }
    })();
    return () => { cancelled = true; };
  }, [scenario.id, transcript]);

  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="pointer-events-none absolute inset-0 mesh-glow" />

      <div className="relative z-10 mx-auto max-w-3xl px-6 py-12 md:py-20">
        <div className="animate-fade-in">
          <span className="mono text-[11px] uppercase tracking-[0.2em] text-primary">{scenario.code}</span>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight md:text-4xl">{scenario.title}</h1>
          <p className="mt-3 text-lg text-muted-foreground">Scenario Complete — Here's Your Debrief</p>
        </div>

        {!feedback && !error && (
          <div className="mt-20 flex flex-col items-center justify-center text-center animate-fade-in">
            <div className="relative h-16 w-16">
              <div className="absolute inset-0 rounded-full border-2 border-primary/30" />
              <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-primary animate-spin" style={{ animationDuration: "1.2s" }} />
              <div className="absolute inset-2 rounded-full bg-primary/10 animate-pulse-ring" />
            </div>
            <p className="mt-6 text-sm text-muted-foreground transition-opacity">{LOADING_PHRASES[phaseIdx]}</p>
          </div>
        )}

        {error && !feedback && (
          <div className="mt-10 glass rounded-2xl p-6 animate-fade-in">
            <h3 className="text-lg font-semibold">We couldn't generate your debrief.</h3>
            <p className="mt-2 text-sm text-muted-foreground">Here's what we captured from your session.</p>
            <ul className="mt-5 space-y-3 text-sm">
              {transcript.map((m, i) => (
                <li key={i} className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-3">
                  <div className="mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                    {m.role === "user" ? "You" : "Characters"}
                  </div>
                  <div className="mt-1 whitespace-pre-wrap leading-relaxed">{stripEvidence(m.content)}</div>
                </li>
              ))}
            </ul>
          </div>
        )}

        {feedback && (
          <div className="mt-10 space-y-5">
            {feedback.scorecard && <Scorecard scorecard={feedback.scorecard} />}
            <FeedbackCard
              accent="teal"
              icon="✓"
              title="What You Did Well"
              delay={0}
            >
              <ul className="space-y-3">
                {feedback.did_well.map((s, i) => (
                  <li key={i} className="flex gap-3 text-[15px] leading-relaxed text-foreground/90">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-secondary" />
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </FeedbackCard>

            <FeedbackCard
              accent="amber"
              icon="↑"
              title="What to Improve"
              delay={120}
            >
              <ul className="space-y-3">
                {feedback.improve.map((s, i) => (
                  <li key={i} className="flex gap-3 text-[15px] leading-relaxed text-foreground/90">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-warning" />
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </FeedbackCard>

            <FeedbackCard
              accent="indigo"
              icon="★"
              title="What an Experienced AI PM Would Do"
              delay={240}
              hero
            >
              <p className="text-[16px] leading-relaxed text-foreground/95">{feedback.expert_approach}</p>
            </FeedbackCard>
          </div>
        )}

        {feedback && PRACTICE[scenario.id] && feedback.scorecard && (
          <PracticeNext
            focus={focusMoves(scenario.id, feedback.scorecard)}
            template={PRACTICE[scenario.id]?.template}
            onRetryWithFocus={(focus) => onRetry(focus)}
          />
        )}

        {feedback && (
          <DebriefRating scenarioId={scenario.id} feedback={feedback} transcript={transcript} />
        )}

        {feedback && (() => {
          const goDeeper = {
            1: { topic: "RAG", href: "/reads/rag" },
            2: { topic: "AI Evals", href: "/reads/evals" },
            3: { topic: "AI Product Economics", href: "/reads/economics" },
          }[scenario.id];
          return (
            <div className="mt-10 animate-fade-in">
              <div className="mono text-[11px] uppercase tracking-[0.2em] text-primary">
                Want to go deeper?
              </div>
              <p className="mt-2 text-sm text-muted-foreground">
                Strengthen your understanding of {goDeeper.topic} —{" "}
                <a
                  href={goDeeper.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary underline-offset-4 hover:underline"
                >
                  read the quick primer ↗
                </a>
              </p>
            </div>
          );
        })()}

        <div className="mt-10 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          {feedback && (
            <button
              onClick={copyDebrief}
              className="rounded-xl border border-white/10 bg-white/[0.03] px-5 py-3 text-sm font-medium text-foreground transition-colors hover:bg-white/[0.06] sm:mr-auto"
            >
              {copied ? "Copied ✓" : "Copy Debrief"}
            </button>
          )}
          <button
            onClick={() => onRetry()}
            className="rounded-xl border border-white/10 bg-white/[0.03] px-5 py-3 text-sm font-medium text-foreground transition-colors hover:bg-white/[0.06]"
          >
            Try Again
          </button>
          <button
            onClick={onHome}
            className="rounded-xl bg-primary px-5 py-3 text-sm font-medium text-primary-foreground transition-all hover:bg-primary/90 hover:shadow-[0_8px_30px_-8px_hsl(var(--primary)/0.7)]"
          >
            Back to Scenarios
          </button>
        </div>
      </div>
    </div>
  );
}

function FeedbackCard({
  accent, icon, title, children, delay, hero,
}: {
  accent: "teal" | "amber" | "indigo";
  icon: string;
  title: string;
  children: React.ReactNode;
  delay: number;
  hero?: boolean;
}) {
  const map = {
    teal:   { border: "border-l-secondary",   ring: "bg-secondary/15 text-secondary",       glow: "" },
    amber:  { border: "border-l-warning",     ring: "bg-warning/15 text-warning",           glow: "" },
    indigo: { border: "border-l-primary",     ring: "bg-primary/20 text-primary-foreground", glow: "shadow-[0_0_60px_-20px_hsl(var(--primary)/0.5)]" },
  }[accent];

  return (
    <div
      style={{ animationDelay: `${delay}ms` }}
      className={`glass animate-slide-up rounded-2xl border-l-4 ${map.border} p-6 ${hero ? `md:p-7 ${map.glow}` : ""}`}
    >
      <div className="mb-4 flex items-center gap-3">
        <div className={`flex h-9 w-9 items-center justify-center rounded-full text-base font-semibold ${map.ring}`}>
          {icon}
        </div>
        <h2 className={`font-semibold tracking-tight ${hero ? "text-xl" : "text-lg"}`}>{title}</h2>
      </div>
      {children}
    </div>
  );
}
