import { Link, useNavigate, useParams } from "react-router-dom";
import { useState } from "react";
import { Check, Link as LinkIcon } from "lucide-react";
import TopNav from "@/components/TopNav";
import { getRead } from "@/lib/reads";

export default function ReadPost() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const read = slug ? getRead(slug) : undefined;
  const [copied, setCopied] = useState(false);

  if (!read) {
    return (
      <div className="min-h-screen">
        <TopNav />
        <div className="mx-auto max-w-2xl px-6 py-24 text-center">
          <h1 className="text-2xl font-semibold">Read not found</h1>
          <Link to="/reads" className="mt-4 inline-block text-primary hover:underline">← Back to Quick Reads</Link>
        </div>
      </div>
    );
  }

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* noop */ }
  };

  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[40vh] hero-glow opacity-60" />
      <TopNav />

      <article className="relative z-10 mx-auto max-w-[680px] px-6 pt-12 pb-24">
        {/* Breadcrumb + share */}
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <nav className="flex items-center gap-1.5">
            <Link to="/reads" className="hover:text-foreground transition-colors">Quick Reads</Link>
            <span aria-hidden>›</span>
            <span className="text-foreground/70">{read.title}</span>
          </nav>
          <button
            onClick={copyLink}
            className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-white/[0.03] px-2.5 py-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground hover:border-white/20"
            aria-label="Copy link"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <LinkIcon className="h-3.5 w-3.5" />}
            {copied ? "Copied" : "Share"}
          </button>
        </div>

        <h1 className="mt-8 text-4xl font-semibold leading-[1.15] tracking-tight md:text-5xl">{read.title}</h1>
        <div className="mt-4 flex items-center gap-3 text-sm text-muted-foreground">
          <span className="mono text-[12px] uppercase tracking-[0.18em]">{read.readTime}</span>
        </div>
        <div className="mt-6 h-px w-full bg-white/10" />

        <div className="mt-10 space-y-10">
          {read.sections.map((section) => (
            <section key={section.heading}>
              <h2 className="text-2xl font-semibold tracking-tight text-foreground">{section.heading}</h2>
              <div className="mt-4 space-y-5">
                {section.paragraphs.map((p, i) => (
                  <p key={i} className="text-[17px] leading-[1.75] text-foreground/85">{p}</p>
                ))}
              </div>
            </section>
          ))}
        </div>

        {/* PM Takeaway */}
        <aside className="mt-12 rounded-r-lg border-l-4 border-primary bg-primary/[0.08] p-6">
          <div className="mono text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">PM Takeaway</div>
          <p className="mt-3 text-[17px] leading-[1.75] text-foreground/90">{read.takeaway}</p>
        </aside>

        {read.furtherReading && read.furtherReading.length > 0 && (
          <section className="mt-12">
            <h2 className="text-2xl font-semibold tracking-tight text-foreground">Go deeper</h2>
            <p className="mt-2 text-sm text-muted-foreground">Hand-picked pieces worth your time.</p>
            <ul className="mt-5 space-y-3">
              {read.furtherReading.map((r) => (
                <li key={r.url}>
                  <a
                    href={r.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group block rounded-xl border border-white/10 bg-white/[0.02] p-4 transition-colors hover:border-primary/40 hover:bg-primary/[0.04]"
                  >
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="text-[16px] font-medium text-foreground group-hover:text-primary">{r.title}</span>
                      <span aria-hidden className="text-muted-foreground group-hover:text-primary">↗</span>
                    </div>
                    <div className="mono mt-1 text-[11px] uppercase tracking-[0.15em] text-muted-foreground">{r.author}</div>
                    <p className="mt-2 text-[14px] leading-relaxed text-foreground/75">{r.why}</p>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Try the Scenario callout */}
        {read.scenario && (
          <div className="mt-12 rounded-2xl border border-primary/30 bg-gradient-to-br from-primary/[0.08] to-primary/[0.02] p-6 shadow-[0_0_40px_-15px_hsl(var(--primary)/0.6)]">
            <div className="mono text-[11px] uppercase tracking-[0.18em] text-primary/80">Ready to practice this?</div>
            <h3 className="mt-3 text-xl font-semibold tracking-tight">{read.scenario.name}</h3>
            <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">{read.scenario.blurb}</p>
            <button
              onClick={() => navigate(`/?scenario=${read.scenario!.id}`)}
              className="mt-5 inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-all hover:bg-primary/90 hover:shadow-[0_8px_30px_-8px_hsl(var(--primary)/0.7)]"
            >
              Start {read.scenario.name} <span aria-hidden>→</span>
            </button>
          </div>
        )}

        <div className="mt-10">
          <Link to="/reads" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground">
            <span aria-hidden>←</span> Back to Quick Reads
          </Link>
        </div>
      </article>
    </div>
  );
}
