import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import TopNav from "@/components/TopNav";
import { READS } from "@/lib/reads";
import { RagReadIcon, EvalsReadIcon, EconomicsReadIcon, SafetyReadIcon, AdoptionReadIcon } from "@/components/ReadIcons";

const ICON_MAP = {
  rag: RagReadIcon,
  evals: EvalsReadIcon,
  economics: EconomicsReadIcon,
  safety: SafetyReadIcon,
  adoption: AdoptionReadIcon,
} as const;

export default function ReadsLanding() {
  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="pointer-events-none absolute inset-0 mesh-glow animate-mesh" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[60vh] hero-glow" />
      <TopNav />

      <section className="relative z-10 mx-auto max-w-5xl px-6 pt-16 pb-12 text-center md:pt-20">
        <div className="animate-fade-in">
          <span className="mono inline-block rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
            Quick Reads
          </span>
        </div>
        <h1 className="mt-6 animate-slide-up text-4xl font-semibold leading-[1.1] tracking-tight md:text-6xl">
          Quick <span className="bg-gradient-to-br from-primary via-primary-glow to-secondary bg-clip-text text-transparent">Reads</span>
        </h1>
        <p className="mx-auto mt-5 max-w-2xl animate-slide-up text-lg leading-relaxed text-muted-foreground">
          Short, practical explainers on the AI concepts every PM needs to understand. No fluff. No prerequisites. Just the signal.
        </p>
      </section>

      <section className="relative z-10 mx-auto max-w-6xl px-6 pb-24">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {READS.map((r, i) => {
            const Icon = ICON_MAP[r.iconKey];
            return <ReadCard key={r.slug} slug={r.slug} icon={<Icon className="h-10 w-10 text-foreground/80" />} title={r.title} description={r.description} readTime={r.readTime} delay={i * 100} />;
          })}
        </div>
      </section>
    </div>
  );
}

function ReadCard({
  slug, icon, title, description, readTime, delay,
}: { slug: string; icon: React.ReactNode; title: string; description: string; readTime: string; delay: number }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => { const t = setTimeout(() => setMounted(true), delay); return () => clearTimeout(t); }, [delay]);

  return (
    <Link
      to={`/reads/${slug}`}
      style={{ opacity: mounted ? 1 : 0, transform: mounted ? "translateY(0)" : "translateY(12px)", transition: "all 0.6s cubic-bezier(0.22,1,0.36,1)" }}
      className="group glass relative flex flex-col overflow-hidden rounded-2xl p-6 transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-[0_0_0_1px_hsl(var(--primary)/0.4),0_18px_60px_-20px_hsl(var(--primary)/0.45)]"
    >
      <div className="flex items-start justify-between">
        <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-white/[0.03] ring-1 ring-white/10">
          {icon}
        </div>
        <span className="mono text-[11px] text-muted-foreground">{readTime}</span>
      </div>
      <h3 className="mt-6 text-xl font-semibold tracking-tight">{title}</h3>
      <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground line-clamp-3 min-h-[4.5rem]">{description}</p>
      <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-primary transition-transform group-hover:translate-x-0.5">
        Read <span aria-hidden>→</span>
      </span>
    </Link>
  );
}
