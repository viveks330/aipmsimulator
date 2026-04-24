import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Landing from "@/components/Landing";
import Brief from "@/components/Brief";
import Chat from "@/components/Chat";
import FeedbackScreen from "@/components/FeedbackScreen";
import { Scenario, SCENARIOS } from "@/lib/scenarios";

type Stage = "landing" | "brief" | "chat" | "feedback";
interface ApiMsg { role: "user" | "assistant"; content: string }

const Index = () => {
  const [stage, setStage] = useState<Stage>("landing");
  const [scenario, setScenario] = useState<Scenario | null>(null);
  const [transcript, setTranscript] = useState<ApiMsg[]>([]);
  const location = useLocation();
  const navigate = useNavigate();

  // Deep-link: /?scenario=N jumps straight to brief
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const id = params.get("scenario");
    if (id) {
      const s = SCENARIOS.find((x) => String(x.id) === id);
      if (s) {
        setScenario(s);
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
        onSelect={(s) => { setScenario(s); setStage("brief"); }}
      />
    );
  }

  if (stage === "brief") {
    return (
      <Brief
        scenario={scenario}
        onBack={() => setStage("landing")}
        onStart={() => { setTranscript([]); setStage("chat"); }}
      />
    );
  }

  if (stage === "chat") {
    return (
      <Chat
        key={scenario.id + "-" + Date.now()}
        scenario={scenario}
        onComplete={(msgs) => { setTranscript(msgs); setStage("feedback"); }}
        onExit={() => setStage("landing")}
      />
    );
  }

  return (
    <FeedbackScreen
      scenario={scenario}
      transcript={transcript}
      onRetry={() => setStage("brief")}
      onHome={() => { setScenario(null); setStage("landing"); }}
    />
  );
};

export default Index;
