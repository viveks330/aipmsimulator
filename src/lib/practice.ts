import type { ScenarioId } from "./scenarios";
import type { MoveStatus, Scorecard } from "./debrief";

/**
 * Post-debrief practice: for each expert move a user missed, a short card on what
 * experts do, why it matters, and a line they could say next time. Keyed by the
 * rubric move ids in supabase/functions/chat/index.ts (RUBRICS).
 *
 * Cards teach the move, never the hidden facts — they're shown before a retry.
 */
export interface MoveLesson {
  /** What experienced PMs do (one or two sentences). */
  expert: string;
  /** Why it matters. */
  why: string;
  /** A line the user could say in the meeting. */
  trySaying: string;
}

export interface PracticeTemplate {
  title: string;
  description: string;
  filename: string;
  body: string;
}

export interface ScenarioPractice {
  lessons: Record<string, MoveLesson>;
  template?: PracticeTemplate;
}

const EVAL_PLAN_TEMPLATE = `# Eval plan: [feature name]

## 1. What good looks like
Agreed with: [domain expert, role]
- A good output always: …
- A good output never: …
- The mistakes that would hurt most (and who they hurt): …

## 2. Failure types and how we'll catch each
| Failure | Example | How we check it (automatic / AI grader / human) | Bar |
|---|---|---|---|
| e.g. Required step missing | | Automatic check | Zero tolerance |
| e.g. Wrong number | | Automatic check against the source | Zero tolerance |
| e.g. Invented content | | AI grader, checked against expert ratings | |
| e.g. Hard to follow | | Human review of a sample | |

## 3. What it misses
- How we'll measure what the AI fails to find: …
- Answer key (past cases where we know the full answer): …
- Today's baseline to beat (e.g. the manual process): …

## 4. Test set
- Built from (real data we already have): …
- Size and mix (easy / typical / hard): …
- How close it is to what customers will actually use: …

## 5. Bar to start the beta
- …

## 6. Beta feedback loop
- What we capture (e.g. every user edit, rejection, flag): …
- How often we review, fix and rerun evals: …
- How real failures become new test cases: …

## 7. Bar for general launch (agreed before the beta starts)
- …
`;

export const PRACTICE: Partial<Record<ScenarioId, ScenarioPractice>> = {
  2: {
    lessons: {
      M1: {
        expert:
          "Before any talk of metrics, ask the person who owns the outcome what a correct, complete output looks like and which mistakes would really hurt. Then write their answer down as pass/fail criteria.",
        why:
          "Engineers can measure almost anything; only the domain expert knows what matters. Metrics picked before this conversation tend to measure what's easy, not what's important.",
        trySaying:
          "Emma, if you were reviewing an updated process, what would make you sign it off, and which mistake would get you in trouble with an auditor?",
      },
      M2: {
        expert:
          "For any headline number, ask two questions: what exactly does it measure, and what was it measured on?",
        why:
          "A high score on easy or hand-picked examples says little about real-world quality, and looking similar to a good answer isn't the same as being correct.",
        trySaying:
          "What does the 94% measure, exactly? And which documents did we test it on? How close are they to what customers will actually upload?",
      },
      M3: {
        expert:
          "List the specific ways the output can fail, then choose a check for each: automatic checks for anything exact, an AI grader for judgment calls (checked against expert ratings first), and human review for the highest stakes. Compliance-critical failures get zero tolerance.",
        why:
          "One overall score hides the failures that matter. A draft can score well overall and still drop the one step that breaks compliance.",
        trySaying:
          "Let's list how this can go wrong (a missing required step, a wrong number, an invented step) and decide how we'll catch each one.",
      },
      M4: {
        expert:
          "Measure what the AI misses, not just what it gets wrong. Test it on past cases where you already know the full answer, and compare it with today's manual process.",
        why:
          "Wrong output gets noticed by reviewers. Missing output doesn't: nobody reviews the document the AI never flagged.",
        trySaying:
          "How will we know if it misses something? Do we have past changes where we know every piece of content that should have been updated?",
      },
      M5: {
        expert:
          "Build a test set from data you already have and agree on a bar the feature must pass before any customer sees it.",
        why:
          "Without a bar, \"we'll learn in the beta\" means customers find the obvious failures for you, and trust is hard to win back.",
        trySaying:
          "Before the beta, what test set can we build from what we already have, and what result do we need to see before we start?",
      },
      M6: {
        expert:
          "Decide up front how beta feedback is captured (for example, logging every edit or rejection), how often you fix and rerun evals, and what has to be true for general launch.",
        why:
          "A beta that doesn't capture feedback is just an early launch. Logged edits are your best source of new test cases.",
        trySaying:
          "Can we log every edit authors make during the beta? Let's review them weekly, add the failures to our test set, and agree now on what general launch requires.",
      },
    },
    template: {
      title: "Eval plan template",
      description: "The one-page plan an experienced PM would bring out of this meeting. Use it for your own AI feature.",
      filename: "eval-plan-template.md",
      body: EVAL_PLAN_TEMPLATE,
    },
  },
};

export interface FocusItem {
  id: string;
  label: string;
  status: MoveStatus;
  lesson: MoveLesson;
}

const WEIGHT_RANK: Record<string, number> = { Highest: 0, High: 1, Medium: 2 };
const STATUS_RANK: Record<MoveStatus, number> = { missed: 0, partial: 1, done: 2 };

/**
 * The moves to practice next, most important first: missed before partial,
 * then by rubric weight. Only moves that have a lesson are included.
 */
export function focusMoves(scenarioId: ScenarioId, scorecard: Scorecard | undefined): FocusItem[] {
  const practice = PRACTICE[scenarioId];
  if (!practice || !scorecard) return [];
  return scorecard.moves
    .map((m, i) => ({ m, i }))
    .filter(({ m }) => m.status !== "done" && practice.lessons[m.id])
    .sort(
      (a, b) =>
        STATUS_RANK[a.m.status] - STATUS_RANK[b.m.status] ||
        (WEIGHT_RANK[a.m.weight ?? ""] ?? 3) - (WEIGHT_RANK[b.m.weight ?? ""] ?? 3) ||
        a.i - b.i,
    )
    .map(({ m }) => ({ id: m.id, label: m.label, status: m.status, lesson: practice.lessons[m.id] }));
}
