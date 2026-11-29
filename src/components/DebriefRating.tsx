import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { CHAT_FUNCTION } from "@/lib/backend";
import { toast } from "sonner";
import { Feedback } from "@/lib/debrief";

interface ApiMsg { role: "user" | "assistant"; content: string }
type Rating = "up" | "down";

const MAX_COMMENT = 1000;

/** "Was this debrief useful?" — thumbs save immediately; an optional note follows. */
export default function DebriefRating({
  scenarioId, feedback, transcript,
}: {
  scenarioId: number;
  feedback: Feedback;
  transcript: ApiMsg[];
}) {
  const [rating, setRating] = useState<Rating | null>(null);
  const [reportId, setReportId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [comment, setComment] = useState("");
  const [noteSent, setNoteSent] = useState(false);

  const rate = async (value: Rating) => {
    if (saving || rating) return;
    setSaving(true);
    setRating(value);
    try {
      const { data, error } = await supabase.functions.invoke(CHAT_FUNCTION, {
        body: { mode: "rate", scenarioId, rating: value, debrief: feedback, messages: transcript },
      });
      if (error) throw error;
      setReportId(typeof data?.id === "string" ? data.id : null);
    } catch (e) {
      console.error(e);
      setRating(null);
      toast.error("Couldn't save your rating. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const sendNote = async () => {
    const text = comment.trim();
    if (!text || !reportId || saving) return;
    setSaving(true);
    try {
      const { error } = await supabase.functions.invoke(CHAT_FUNCTION, {
        body: { mode: "rate", reportId, comment: text },
      });
      if (error) throw error;
      setNoteSent(true);
    } catch (e) {
      console.error(e);
      toast.error("Couldn't send your note. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const thumbClass = (value: Rating) =>
    `flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-medium transition-colors disabled:cursor-default ${
      rating === value
        ? "border-primary/60 bg-primary/15 text-foreground"
        : "border-white/10 bg-white/[0.03] text-foreground/90 hover:bg-white/[0.06] disabled:opacity-40 disabled:hover:bg-white/[0.03]"
    }`;

  return (
    <div className="mt-10 glass rounded-2xl p-6 animate-fade-in">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[15px] font-medium">
          {rating ? "Thanks — that helps us improve the debriefs." : "Was this debrief accurate and useful?"}
        </p>
        <div className="flex gap-2">
          <button onClick={() => rate("up")} disabled={saving || !!rating} className={thumbClass("up")} aria-pressed={rating === "up"}>
            <span aria-hidden>👍</span> Yes
          </button>
          <button onClick={() => rate("down")} disabled={saving || !!rating} className={thumbClass("down")} aria-pressed={rating === "down"}>
            <span aria-hidden>👎</span> No
          </button>
        </div>
      </div>

      {rating && reportId && !noteSent && (
        <div className="mt-5 animate-fade-in">
          <label htmlFor="debrief-note" className="text-sm text-muted-foreground">
            {rating === "down" ? "What did it get wrong or miss?" : "Anything else to add?"}{" "}
            <span className="text-muted-foreground/60">(optional)</span>
          </label>
          <textarea
            id="debrief-note"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            maxLength={MAX_COMMENT}
            rows={3}
            className="mt-2 w-full resize-none rounded-xl border border-white/10 bg-white/[0.03] p-3 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-primary/50 focus:outline-none"
            placeholder={rating === "down" ? "e.g. It said I never asked about retrieval, but I did." : ""}
          />
          <div className="mt-2 flex justify-end">
            <button
              onClick={sendNote}
              disabled={saving || !comment.trim()}
              className="rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-40"
            >
              {saving ? "Sending…" : "Send note"}
            </button>
          </div>
        </div>
      )}

      {noteSent && <p className="mt-4 text-sm text-muted-foreground animate-fade-in">Note received — thank you.</p>}
    </div>
  );
}
