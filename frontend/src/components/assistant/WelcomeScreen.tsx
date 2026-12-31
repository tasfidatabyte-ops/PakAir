import { Wind } from "lucide-react";
import { AtmosphereGlobe } from "./AtmosphereGlobe";

const QUESTIONS = [
  "What are the major causes of air pollution in Lahore?",
  "What are the WHO recommended PM2.5 limits?",
  "Compare air quality across Pakistan's five cities.",
  "What are the health effects of prolonged PM2.5 exposure?",
];

export function WelcomeScreen({ onAsk }: { onAsk: (q: string) => void }) {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center px-4 py-6 text-center">
      <div className="flex items-center gap-3 text-left">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--sidebar)] text-[var(--primary)]">
          <Wind className="h-6 w-6" aria-hidden="true" />
        </span>
        <div>
          <p className="font-heading text-lg font-bold">PakAir Insight</p>
          <p className="text-xs text-[var(--muted-foreground)]">Understand the Air. Discover the Insight.</p>
        </div>
      </div>
      <AtmosphereGlobe />
      <h1 className="text-2xl font-bold sm:text-3xl">Understand Pakistan&apos;s Air. Ask Anything.</h1>
      <p className="mt-2 max-w-lg text-sm text-[var(--muted-foreground)]">
        Ask about air quality and get answers drawn from PakAir&apos;s indexed documents, with the file and page of each source.
      </p>
      <div className="mt-6 grid w-full gap-3 sm:grid-cols-2">
        {QUESTIONS.map((q) => (
          <button key={q} type="button" onClick={() => onAsk(q)}
            className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 text-left text-sm hover:border-[var(--primary)]">
            {q}
          </button>
        ))}
      </div>
    </div>
  );
}
