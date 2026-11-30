import { useState } from "react";
import { Check, Copy, Download, FileText } from "lucide-react";
import { toast } from "sonner";
import type { FocusItem, PracticeTemplate } from "@/lib/practice";

const MAX_FOCUS = 3;

const CHIP = {
  missed: "bg-rose-500/15 text-rose-300 ring-1 ring-rose-400/30",
  partial: "bg-warning/15 text-warning ring-1 ring-warning/30",
} as const;

/**
 * Shown after the debrief: the expert moves to work on next (most important first),
 * a template to take to work, and a retry that carries the focus into the next attempt.
 */
export default function PracticeNext({
  focus, template, onRetryWithFocus,
}: {
  focus: FocusItem[];
  template?: PracticeTemplate;
  onRetryWithFocus: (focus: FocusItem[]) => void;
}) {
  const top = focus.slice(0, MAX_FOCUS);
  const rest = focus.slice(MAX_FOCUS);

  return (
    <section className="mt-10 animate-fade-in" aria-labelledby="practice-next">
      <div className="mono text-[11px] uppercase tracking-[0.2em] text-primary">Practice next</div>
      {top.length > 0 ? (
        <>
          <h2 id="practice-next" className="mt-2 text-2xl font-semibold tracking-tight">
            {top.length === 1 ? "One move to work on" : `${top.length === 2 ? "Two" : "Three"} moves to work on`}
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            The expert moves you missed, most important first. Read them, then try the meeting again.
          </p>

          <ol className="mt-5 space-y-4">
            {top.map((f, i) => (
              <li key={f.id} className="glass rounded-2xl p-5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="mono text-[11px] text-muted-foreground">{i + 1}</span>
                  <h3 className="text-[16px] font-semibold tracking-tight">{f.label}</h3>
                  <span className={`inline-flex h-5 items-center rounded-full px-2 text-[11px] font-medium ${CHIP[f.status as "missed" | "partial"]}`}>
                    {f.status === "missed" ? "Missed" : "Partial"}
                  </span>
                </div>
                <dl className="mt-3 space-y-3 text-[14.5px] leading-relaxed">
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">What experts do</dt>
                    <dd className="mt-1 text-foreground/90">{f.lesson.expert}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">Why it matters</dt>
                    <dd className="mt-1 text-foreground/80">{f.lesson.why}</dd>
                  </div>
                  <div className="rounded-lg border-l-2 border-primary/60 bg-primary/[0.06] px-4 py-3">
                    <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-primary">Try saying</dt>
                    <dd className="mt-1 italic text-foreground/90">“{f.lesson.trySaying}”</dd>
                  </div>
                </dl>
              </li>
            ))}
          </ol>

          {rest.length > 0 && (
            <p className="mt-3 text-[13px] text-muted-foreground">
              Also worth working on later: {rest.map((f) => f.label).join(" · ")}
            </p>
          )}

          <button
            onClick={() => onRetryWithFocus(top)}
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-medium text-primary-foreground transition-all hover:bg-primary/90 hover:shadow-[0_8px_30px_-8px_hsl(var(--primary)/0.7)] sm:w-auto"
          >
            Try again with this focus <span aria-hidden>→</span>
          </button>
        </>
      ) : (
        <>
          <h2 id="practice-next" className="mt-2 text-2xl font-semibold tracking-tight">You made every expert move</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            That's the bar. Take the plan below to your own AI feature.
          </p>
        </>
      )}

      {template && <TemplateCard template={template} />}
    </section>
  );
}

function TemplateCard({ template }: { template: PracticeTemplate }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(template.body);
      setCopied(true);
      toast.success("Template copied");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Couldn't copy — try Download instead.");
    }
  };

  const download = () => {
    const url = URL.createObjectURL(new Blob([template.body], { type: "text/markdown" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = template.filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const headings = template.body
    .split("\n")
    .filter((l) => l.startsWith("## "))
    .map((l) => l.slice(3));

  return (
    <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.02] p-5">
      <div className="flex items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-secondary/15 text-secondary">
          <FileText size={18} />
        </div>
        <div className="min-w-0">
          <h3 className="text-[16px] font-semibold tracking-tight">{template.title}</h3>
          <p className="mt-1 text-[13.5px] leading-relaxed text-muted-foreground">{template.description}</p>
        </div>
      </div>
      <ol className="mt-4 grid gap-x-6 gap-y-1.5 text-[13px] text-foreground/80 sm:grid-cols-2">
        {headings.map((h) => (
          <li key={h}>{h}</li>
        ))}
      </ol>
      <div className="mt-4 flex flex-wrap gap-2">
        <button
          onClick={copy}
          className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-3.5 py-2 text-[13px] font-medium text-foreground transition-colors hover:bg-white/[0.06]"
        >
          {copied ? <Check size={14} /> : <Copy size={14} />}
          {copied ? "Copied" : "Copy"}
        </button>
        <button
          onClick={download}
          className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-3.5 py-2 text-[13px] font-medium text-foreground transition-colors hover:bg-white/[0.06]"
        >
          <Download size={14} />
          Download (.md)
        </button>
      </div>
    </div>
  );
}
