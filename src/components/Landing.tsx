import { useEffect, useState } from "react";
import { Scenario } from "@/lib/scenarios";
import { RagIcon, EvalsIcon } from "@/components/ScenarioIcons";

export default function Landing({ onSelect }: { onSelect: (s: Scenario) => void }) {
  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Animated mesh background */}
      <div className="pointer-events-none absolute inset-0 mesh-glow animate-mesh" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[80vh] hero-glow" />

      {/* Top nav */}
      <header className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-2">
          <div className="h-7 w-7 rounded-md bg-gradient-to-br from-primary to-primary-glow shadow-[0_0_24px_hsl(var(--primary)/0.5)]" />
          <span className="text-sm font-medium tracking-tight text-foreground/90">AI PM Simulator</span>
        </div>
        <span className="mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">v1.0 · beta</span>
      </header>

      {/* Hero */}
      <section className="relative z-10 mx-auto max-w-5xl px-6 pt-16 pb-20 text-center md:pt-24 md:pb-28">
        <div className="animate-fade-in">
          <span className="mono inline-block rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
            Practice · Not Theory
          </span>
        </div>
        <h1 className="mt-6 animate-slide-up text-5xl font-semibold leading-[1.05] tracking-tight md:text-7xl">
          AI PM <span className="bg-gradient-to-br from-primary via-primary-glow to-secondary bg-clip-text text-transparent">Simulator</span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl animate-slide-up text-lg leading-relaxed text-muted-foreground md:text-xl">
          Practice high-stakes AI product decisions through realistic roleplay. No slides. No theory. Just you, the situation, and the characters.
        </p>
      </section>

      {/* Scenarios */}
      <section className="relative z-10 mx-auto max-w-6xl px-6 pb-24">
        <div className="mb-10 animate-fade-in">
          <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">Choose a Scenario</h2>
          <p className="mt-2 max-w-2xl text-muted-foreground">
            Each scenario puts you in a real AI PM situation. You'll make decisions, defend your thinking, and receive expert feedback at the end.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <ScenarioCard
            onClick={() => onSelect(scenarioById(1))}
            icon={<RagIcon className="h-10 w-10 text-foreground/80" />}
            title="RAG Gone Wrong"
            description="Your chatbot is giving users wrong answers post-launch. Diagnose the problem and lead the fix."
            delay={0}
          />
          <ScenarioCard
            onClick={() => onSelect(scenarioById(2))}
            icon={<EvalsIcon className="h-10 w-10 text-foreground/80" />}
            title="Evals Under Pressure"
            description="Two weeks to ship an LLM feature with no evals defined. Build the quality framework before time runs out."
            delay={120}
          />
        </div>
      </section>

      <footer className="relative z-10 border-t border-white/5">
        <div className="mx-auto max-w-7xl px-6 py-8 text-center text-sm text-muted-foreground">
          Built for AI PMs who want to practice, not just study.
        </div>
      </footer>
    </div>
  );
}

import { SCENARIOS } from "@/lib/scenarios";
const scenarioById = (id: 1 | 2) => SCENARIOS.find(s => s.id === id)!;

function ScenarioCard({
  icon, title, description, onClick, delay,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  onClick: () => void;
  delay: number;
}) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => { const t = setTimeout(() => setMounted(true), delay); return () => clearTimeout(t); }, [delay]);

  return (
    <article
      style={{ opacity: mounted ? 1 : 0, transform: mounted ? "translateY(0)" : "translateY(12px)", transition: "all 0.6s cubic-bezier(0.22,1,0.36,1)" }}
      className="group glass relative overflow-hidden rounded-2xl p-6 transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-[0_0_0_1px_hsl(var(--primary)/0.4),0_18px_60px_-20px_hsl(var(--primary)/0.45)]"
    >
      <div className="pointer-events-none absolute -inset-px rounded-2xl bg-gradient-to-br from-primary/0 via-primary/0 to-primary/0 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
      <div className="flex items-start justify-between">
        <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-white/[0.03] ring-1 ring-white/10">
          {icon}
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] font-medium text-foreground/80">
            Intermediate
          </span>
          <span className="mono text-[11px] text-muted-foreground">~10 min</span>
        </div>
      </div>

      <h3 className="mt-6 text-2xl font-semibold tracking-tight">{title}</h3>
      <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">{description}</p>

      <button
        onClick={onClick}
        className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-medium text-primary-foreground transition-all hover:bg-primary/90 hover:shadow-[0_8px_30px_-8px_hsl(var(--primary)/0.7)]"
      >
        Start Scenario <span aria-hidden>→</span>
      </button>
    </article>
  );
}
