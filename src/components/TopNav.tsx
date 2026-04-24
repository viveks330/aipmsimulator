import { Link, useLocation, useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";

export default function TopNav() {
  const location = useLocation();
  const navigate = useNavigate();
  const isReads = location.pathname.startsWith("/reads");
  const isHome = location.pathname === "/";

  const goScenarios = (e: React.MouseEvent) => {
    e.preventDefault();
    if (isHome) {
      document.getElementById("scenarios")?.scrollIntoView({ behavior: "smooth" });
    } else {
      navigate("/#scenarios");
    }
  };

  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.06] bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link to="/" className="flex items-center gap-2">
          <div className="h-7 w-7 rounded-md bg-gradient-to-br from-primary to-primary-glow shadow-[0_0_24px_hsl(var(--primary)/0.5)]" />
          <span className="text-sm font-medium tracking-tight text-foreground/90">AI PM Simulator</span>
        </Link>
        <nav className="flex items-center gap-1 text-sm">
          <a
            href="/#scenarios"
            onClick={goScenarios}
            className={cn(
              "rounded-md px-3 py-1.5 text-foreground/60 transition-colors hover:text-foreground",
              isHome && "text-primary hover:text-primary",
            )}
          >
            Scenarios
          </a>
          <Link
            to="/reads"
            className={cn(
              "rounded-md px-3 py-1.5 text-foreground/60 transition-colors hover:text-foreground",
              isReads && "text-primary hover:text-primary",
            )}
          >
            Quick Reads
          </Link>
        </nav>
      </div>
    </header>
  );
}
