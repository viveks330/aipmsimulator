import { Check, Circle } from "lucide-react";
import type { MoveStatus, Scorecard as ScorecardData } from "@/lib/debrief";

const STATUS: Record<MoveStatus, { label: string; chip: string }> = {
  done: { label: "Done", chip: "bg-secondary/15 text-secondary ring-1 ring-secondary/30" },
  partial: { label: "Partial", chip: "bg-warning/15 text-warning ring-1 ring-warning/30" },
  missed: { label: "Missed", chip: "bg-rose-500/15 text-rose-300 ring-1 ring-rose-400/30" },
};

/** Scenario-specific scorecard: hidden facts uncovered and expert moves made. */
export default function Scorecard({ scorecard }: { scorecard: ScorecardData }) {
  const found = scorecard.facts.filter((f) => f.found).length;
  const done = scorecard.moves.filter((m) => m.status === "done").length;

  return (
    <div className="glass animate-slide-up rounded-2xl p-6">
      <h2 className="text-lg font-semibold tracking-tight">Your scorecard</h2>

      <section className="mt-5">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="mono text-[11px] uppercase tracking-[0.2em] text-primary">Key facts uncovered</h3>
          <span className="text-sm font-medium text-foreground/90">
            {found} of {scorecard.facts.length}
          </span>
        </div>
        <ul className="mt-3 space-y-2.5">
          {scorecard.facts.map((f) => (
            <li key={f.id} className="flex gap-3">
              {f.found ? (
                <Check size={16} className="mt-0.5 shrink-0 text-secondary" />
              ) : (
                <Circle size={14} className="mt-1 shrink-0 text-muted-foreground/60" />
              )}
              <div className="min-w-0">
                <div className={`text-[14px] leading-snug ${f.found ? "text-foreground/90" : "text-muted-foreground"}`}>
                  {f.label}
                </div>
                {f.found && f.evidence && (
                  <div className="mt-0.5 text-[12.5px] leading-relaxed text-muted-foreground">{f.evidence}</div>
                )}
              </div>
            </li>
          ))}
        </ul>
        {found < scorecard.facts.length && (
          <p className="mt-3 text-[12.5px] text-muted-foreground">
            Missed facts only come out when you ask the right question — try the scenario again to find them.
          </p>
        )}
      </section>

      <section className="mt-6 border-t border-white/[0.06] pt-5">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="mono text-[11px] uppercase tracking-[0.2em] text-primary">Expert moves</h3>
          <span className="text-sm font-medium text-foreground/90">
            {done} of {scorecard.moves.length} done
          </span>
        </div>
        <ul className="mt-3 space-y-3">
          {scorecard.moves.map((m) => (
            <li key={m.id} className="flex gap-3">
              <span
                className={`mt-0.5 inline-flex h-5 w-[58px] shrink-0 items-center justify-center rounded-full text-[11px] font-medium ${STATUS[m.status].chip}`}
              >
                {STATUS[m.status].label}
              </span>
              <div className="min-w-0">
                <div className="text-[14px] leading-snug text-foreground/90">
                  {m.label}
                  {m.weight === "Highest" && (
                    <span className="mono ml-2 text-[10px] uppercase tracking-[0.15em] text-primary">Most important</span>
                  )}
                </div>
                {m.evidence && (
                  <div className="mt-0.5 text-[12.5px] leading-relaxed text-muted-foreground">{m.evidence}</div>
                )}
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
