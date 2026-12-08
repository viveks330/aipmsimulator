import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Landing from "@/components/Landing";
import Brief from "@/components/Brief";
import Chat from "@/components/Chat";
import FeedbackScreen from "@/components/FeedbackScreen";
import { Scenario, SCENARIOS } from "@/lib/scenarios";
import type { FocusItem } from "@/lib/practice";

type Stage = "landing" | "brief" | "chat" | "feedback";
interface ApiMsg { role: "user" | "assistant"; content: string }

const Index = () => {
  const [stage, setStage] = useState<Stage>("landing");
  const [scenario, setScenario] = useState<Scenario | null>(null);
  const [transcript, setTranscript] = useState<ApiMsg[]>([]);
  // Moves to practice, carried from a debrief into the next attempt of the same scenario.
  const [focus, setFocus] = useState<FocusItem[]>([]);
  // Bumped each time a meeting starts, so the chat remounts for a new attempt — and only then.
  const [attempt, setAttempt] = useState(0);
  const location = useLocation();
  const navigate = useNavigate();

  // Each stage is a new screen: start it at the top, not where the last one was scrolled to.
  useEffect(() => { window.scrollTo(0, 0); }, [stage]);

  // Deep-link: /?scenario=N jumps straight to brief
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const id = params.get("scenario");
    if (id) {
      const s = SCENARIOS.find((x) => String(x.id) === id);
      if (s) {
        setScenario(s);
        setFocus([]);
        setStage("brief");
        navigate("/", { replace: true });
        return;
      }
    }
    if (location.hash === "#scenarios") {
      setTimeout(() => document.getElementById("scenarios")?.scrollIntoView({ behavior: "smooth" }), 50);
    }
  }, [location.search, location.hash, navigate]);

  if (stage === "landing" || !scenario) {
    return (
      <Landing
        onSelect={(s) => { setScenario(s); setFocus([]); setStage("brief"); }}
      />
    );
  }

  if (stage === "brief") {
    return (
      <Brief
        scenario={scenario}
        focus={focus}
        onBack={() => setStage("landing")}
        onStart={() => { setTranscript([]); setAttempt((a) => a + 1); setStage("chat"); }}
      />
    );
  }

  if (stage === "chat") {
    return (
      <Chat
        key={`${scenario.id}-${attempt}`}
        scenario={scenario}
        focus={focus}
        onComplete={(msgs) => { setTranscript(msgs); setStage("feedback"); }}
        onExit={() => setStage("landing")}
        onBack={() => setStage("brief")}
      />
    );
  }

  return (
    <FeedbackScreen
      scenario={scenario}
      transcript={transcript}
      onRetry={(next) => { setFocus(next ?? []); setStage("brief"); }}
      onHome={() => { setScenario(null); setStage("landing"); }}
    />
  );
};

export default Index;
