import { Scenario } from "@/lib/scenarios";

export default function Brief({
  scenario, onStart, onBack,
}: {
  scenario: Scenario;
  onStart: () => void;
  onBack: () => void;
}) {
  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="pointer-events-none absolute inset-0 mesh-glow" />

      <header className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
        <button onClick={onBack} className="text-sm text-muted-foreground transition-colors hover:text-foreground">
          ← Back to scenarios
        </button>
        <span className="mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">{scenario.code}</span>
      </header>

      <main className="relative z-10 mx-auto grid max-w-7xl gap-10 px-6 pb-20 lg:grid-cols-[1.5fr_1fr]">
        {/* Left: context */}
        <div className="animate-slide-up">
          <span className="mono text-[11px] uppercase tracking-[0.2em] text-primary">{scenario.code}</span>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight md:text-5xl">{scenario.title}</h1>

          <Section label="The Situation">
            <div className="space-y-4 text-[15px] leading-relaxed text-foreground/85">
              {scenario.situation.map((p, i) => <p key={i}>{p}</p>)}
            </div>
          </Section>

          <Section label="Your Role">
            <p className="text-[15px] font-medium text-foreground">{scenario.role}</p>
          </Section>

          <Section label="Your Goal">
            <p className="text-[15px] leading-relaxed text-foreground/85">{scenario.goal}</p>
          </Section>

          <div className="mt-8 glass rounded-xl p-4 text-sm leading-relaxed text-muted-foreground">
            <span className="mono mr-2 inline-block text-[10px] uppercase tracking-[0.2em] text-primary">How it works</span>
            Type your responses naturally. The characters will respond, push back, and ask follow-up questions. The scenario ends after the meeting reaches a resolution. You'll receive feedback at the end.
          </div>
        </div>

        {/* Right: characters */}
        <aside className="animate-slide-up">
          <h2 className="text-sm font-medium uppercase tracking-[0.18em] text-muted-foreground">You're in a meeting with…</h2>
          <div className="mt-5 space-y-4">
            {scenario.characters.map((c) => (
              <div key={c.name} className="glass rounded-2xl p-5">
                <div className="flex items-start gap-4">
                  <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${c.color}`}>
                    {c.initials}
                  </div>
                  <div className="min-w-0">
                    <div className="text-base font-medium text-foreground">{c.name}</div>
                    <div className="text-xs text-muted-foreground">{c.title}</div>
                    <p className="mt-2 text-[13px] italic leading-relaxed text-foreground/70">{c.personality}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {scenario.id === 3 && (
            <p className="mt-4 px-1 text-xs italic text-muted-foreground">
              Note: You may not be the only one on the call.
            </p>
          )}
          <div className="mt-8">
            <button
              onClick={onStart}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3.5 text-[15px] font-medium text-primary-foreground transition-all hover:bg-primary/90 hover:shadow-[0_8px_30px_-8px_hsl(var(--primary)/0.7)]"
            >
              Enter the Room <span aria-hidden>→</span>
            </button>
            <p className="mt-3 text-center text-xs text-muted-foreground">The meeting starts as soon as you click.</p>
          </div>
        </aside>
      </main>
    </div>
  );
}

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <section className="mt-8">
      <h3 className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">{label}</h3>
      {children}
    </section>
  );
}
