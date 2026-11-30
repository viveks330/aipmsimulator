import { FileText, Mail, Columns2, Table2 } from "lucide-react";
import type { EvidenceCard as Card } from "@/lib/evidence";

/** An artifact a character puts on the table, shown under their message. */
export default function EvidenceCard({ card, sharedBy }: { card: Card; sharedBy: string }) {
  const Icon =
    card.kind === "metric" ? FileText : card.kind === "message" ? Mail : card.kind === "table" ? Table2 : Columns2;
  return (
    <div className="ml-12 max-w-[85%] animate-slide-up">
      <div className="overflow-hidden rounded-xl border border-white/10 bg-white/[0.03]">
        <div className="flex items-center gap-2 border-b border-white/[0.06] bg-white/[0.03] px-4 py-2">
          <Icon size={13} className="shrink-0 text-primary" />
          <span className="truncate text-[12px] font-medium text-foreground/90">{card.title}</span>
          <span className="mono ml-auto shrink-0 text-[10px] uppercase tracking-[0.15em] text-muted-foreground">
            Shared by {sharedBy.split(" ")[0]}
          </span>
        </div>

        {card.kind === "metric" && (
          <div className="flex items-center gap-5 px-4 py-4">
            <div className="text-4xl font-semibold tracking-tight text-foreground">{card.value}</div>
            <div className="min-w-0">
              <div className="text-sm font-medium text-foreground/90">{card.label}</div>
              {card.details.map((d) => (
                <div key={d} className="text-[13px] leading-relaxed text-muted-foreground">{d}</div>
              ))}
            </div>
          </div>
        )}

        {card.kind === "message" && (
          <div className="px-4 py-3">
            <div className="mb-1.5 text-[12px] text-muted-foreground">From: {card.from}</div>
            {card.lines.map((l) => (
              <p key={l} className="text-[14px] leading-relaxed text-foreground/90">{l}</p>
            ))}
          </div>
        )}

        {card.kind === "table" && (
          <div className="px-4 py-3">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[13px]">
                <thead>
                  <tr className="border-b border-white/[0.08]">
                    {card.columns.map((c) => (
                      <th key={c} className="mono pb-2 pr-4 align-bottom text-[10px] font-normal uppercase leading-snug tracking-[0.12em] text-primary">
                        {c}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {card.rows.map((r) => (
                    <tr key={r.join("|")} className="border-b border-white/[0.04] last:border-0">
                      {r.map((cell, i) => (
                        <td key={i} className={`py-2 pr-4 align-top leading-snug ${i === 0 ? "min-w-[11rem] text-foreground/90" : "whitespace-nowrap text-foreground/80"}`}>
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {card.note && <p className="mt-3 text-[13px] italic leading-relaxed text-muted-foreground">{card.note}</p>}
          </div>
        )}

        {card.kind === "comparison" && (
          <div className="px-4 py-3">
            <div className="grid gap-3 sm:grid-cols-2">
              {[card.left, card.right].map((side) => (
                <div key={side.heading} className="rounded-lg border border-white/[0.06] bg-black/20 p-3">
                  <div className="mono mb-1.5 text-[10px] uppercase tracking-[0.15em] text-primary">{side.heading}</div>
                  {side.lines.map((l) => (
                    <p key={l} className="text-[13px] leading-relaxed text-foreground/90">{l}</p>
                  ))}
                </div>
              ))}
            </div>
            {card.note && <p className="mt-3 text-[13px] italic leading-relaxed text-muted-foreground">{card.note}</p>}
          </div>
        )}
      </div>
    </div>
  );
}
