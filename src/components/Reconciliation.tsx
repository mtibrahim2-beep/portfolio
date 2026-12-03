"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Lightbulb, RotateCcw, Shuffle, X } from "lucide-react";
import { prefersReducedMotion, useInView } from "@/hooks/useInView";
import { useLastReconciliation } from "@/hooks/useLastReconciliation";
import { burst } from "@/lib/confetti";
import {
  balances,
  correctAnswers,
  createScenario,
  formatAmount,
  formatDuration,
  hint,
  isComplete,
  levels,
  referenceScenario,
  score,
  type Answers,
  type Level,
  type ReconItem,
  type Scenario,
  type Side,
  type Treatment,
} from "@/lib/reconciliation";

const STEP_MS = 700;
const choices: { id: Treatment; label: string }[] = [
  { id: "bank", label: "Adjust bank" },
  { id: "book", label: "Adjust books" },
  { id: "none", label: "No change" },
];

// Read only from event handlers, never during render.
const clock = () => performance.now();

export function Reconciliation() {
  const [scenario, setScenario] = useState<Scenario>(referenceScenario);
  const [answers, setAnswers] = useState<Answers>({});
  const [firstAttempts, setFirstAttempts] = useState<Answers>({});
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [demo, setDemo] = useState<"off" | "playing" | "done">("off");
  const [announcement, setAnnouncement] = useState("");
  const { ref: panelRef, inView } = useInView<HTMLElement>({ threshold: 0.05 });
  const { last, record } = useLastReconciliation(inView);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  const cancelBurst = useRef<() => void>(() => {});

  const { bank, book, difference } = balances(scenario, answers);
  const complete = isComplete(scenario, answers);
  const decided = scenario.items.filter((i) => answers[i.id] === i.treatment).length;
  const result = score(scenario, firstAttempts);

  useEffect(() => {
    if (startedAt === null) return;
    const id = window.setInterval(() => setElapsed(performance.now() - startedAt), 200);
    return () => window.clearInterval(id);
  }, [startedAt]);

  useEffect(
    () => () => {
      timers.current.forEach((t) => window.clearTimeout(t));
      cancelBurst.current();
    },
    [],
  );

  const load = (next: Scenario) => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
    cancelBurst.current();
    setScenario(next);
    setAnswers({});
    setFirstAttempts({});
    setStartedAt(null);
    setElapsed(0);
    setDemo("off");
  };

  const changeLevel = (level: Level) => {
    load(level === "standard" ? referenceScenario : createScenario(level));
    setAnnouncement(`${levels.find((l) => l.id === level)!.label} level loaded.`);
  };

  const celebrate = () => {
    const canvas = canvasRef.current;
    const status = statusRef.current;
    if (!canvas || !status || prefersReducedMotion()) return;
    const c = canvas.getBoundingClientRect();
    const s = status.getBoundingClientRect();
    cancelBurst.current = burst(canvas, s.left - c.left + s.width / 2, s.top - c.top + s.height / 2);
  };

  const choose = (item: ReconItem, treatment: Treatment) => {
    if (complete || demo !== "off" || answers[item.id] === treatment) return;
    const time = clock();
    const start = startedAt ?? time;
    const next = { ...answers, [item.id]: treatment };
    const right = item.treatment === treatment;
    setAnswers(next);
    if (!(item.id in firstAttempts)) setFirstAttempts({ ...firstAttempts, [item.id]: treatment });

    if (isComplete(scenario, next)) {
      setStartedAt(null);
      setElapsed(time - start);
      record(time - start);
      celebrate();
      setAnnouncement(`Reconciled. Both sides agree at BDT ${formatAmount(balances(scenario, next).bank)}.`);
    } else {
      setStartedAt(start);
      setAnnouncement(
        `${right ? `Correct. ${item.why}` : `Not quite. ${hint(item)}`} Difference ${formatAmount(balances(scenario, next).difference)}.`,
      );
    }
  };

  // The worked solution is a demonstration, so it is never timed or scored.
  const showSolution = () => {
    load(scenario);
    const solution = correctAnswers(scenario);
    if (prefersReducedMotion()) {
      setAnswers(solution);
      setDemo("done");
    } else {
      setDemo("playing");
      scenario.items.forEach((item, i) => {
        timers.current.push(
          window.setTimeout(
            () => {
              setAnswers((prev) => ({ ...prev, [item.id]: item.treatment }));
              if (i === scenario.items.length - 1) setDemo("done");
            },
            STEP_MS * (i + 1),
          ),
        );
      });
    }
    setAnnouncement("Showing the worked solution.");
  };

  const side = (id: Side, opening: string, closing: string, start: number, total: number) => (
    <div>
      <dl className="figure text-small">
        <div className="flex justify-between gap-4 py-1.5">
          <dt>{opening}</dt>
          <dd>{formatAmount(start)}</dd>
        </div>
        {scenario.items
          .filter((i) => answers[i.id] === id)
          .map((i) => (
            <div key={i.id} className={`flex justify-between gap-4 py-1.5 ${i.treatment === id ? "text-mist" : "text-coral"}`}>
              <dt>
                {i.amount < 0 ? "Less: " : "Add: "}
                {i.name}
              </dt>
              <dd className="shrink-0">{formatAmount(i.amount)}</dd>
            </div>
          ))}
        <div className="mt-1 flex items-baseline justify-between gap-4 font-semibold">
          <dt>{closing}</dt>
          <dd className="total-rule px-1 text-gold">{formatAmount(total)}</dd>
        </div>
      </dl>
    </div>
  );

  const control =
    "inline-flex min-h-11 items-center gap-2 rounded-md border border-navy-line px-3.5 text-small font-medium text-white transition-colors hover:border-mist disabled:opacity-60";

  return (
    <section
      ref={panelRef}
      id="reconciliation"
      aria-labelledby="reconciliation-title"
      className="on-navy relative mt-16 rounded-lg p-4 sm:p-8 lg:mt-24 lg:p-12"
    >
      <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 size-full" />
      <p className="sr-only" role="status">
        {announcement}
      </p>

      <header className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
        <div className="max-w-xl">
          <h3 id="reconciliation-title" className="text-[clamp(1.5rem,1.2rem+1.2vw,2.125rem)] font-bold leading-tight tracking-[-0.025em]">
            Try a bank reconciliation
          </h3>
          <p className="mt-3 text-mist">
            The bank statement and the cash book disagree. Decide how to treat each item until both sides reach the same
            balance. Sample figures in BDT.
          </p>
        </div>
        <div role="group" aria-label="Difficulty" className="grid w-full grid-cols-3 rounded-md border border-navy-line sm:w-auto">
          {levels.map((l) => (
            <button
              key={l.id}
              type="button"
              aria-pressed={scenario.level === l.id}
              title={l.detail}
              onClick={() => changeLevel(l.id)}
              className="min-h-11 rounded-[5px] px-2 text-caption font-medium text-mist transition-colors hover:text-white aria-pressed:bg-white aria-pressed:text-navy sm:px-4 sm:text-small"
            >
              {l.label}
            </button>
          ))}
        </div>
      </header>

      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-7">
          <ol>
            {scenario.items.map((item) => {
              const answer = answers[item.id];
              const right = answer === item.treatment;
              return (
                <li key={item.id} className="border-t border-navy-line py-4 last:border-b">
                  <p id={`evidence-${item.id}`} className="figure text-small">
                    {item.evidence}
                  </p>
                  <div role="group" aria-labelledby={`evidence-${item.id}`} className="mt-3 grid grid-cols-3 gap-2 sm:max-w-md">
                    {choices.map((c) => {
                      const on = answer === c.id;
                      return (
                        <button
                          key={c.id}
                          type="button"
                          aria-pressed={on}
                          aria-disabled={complete || demo !== "off"}
                          onClick={() => choose(item, c.id)}
                          className={`inline-flex min-h-11 scroll-mb-16 items-center justify-center gap-1 rounded-md border px-1 text-caption font-medium leading-tight transition-colors sm:text-small ${
                            on
                              ? right
                                ? "border-jade bg-jade text-navy"
                                : "border-coral bg-coral text-navy"
                              : "border-navy-line text-white hover:border-mist aria-disabled:cursor-default aria-disabled:border-navy-line aria-disabled:text-mist"
                          }`}
                        >
                          {on ? right ? <Check size={14} aria-hidden="true" className="shrink-0 max-sm:hidden" /> : <X size={14} aria-hidden="true" className="shrink-0 max-sm:hidden" /> : null}
                          {c.label}
                        </button>
                      );
                    })}
                  </div>
                  {answer ? (
                    <p className={`mt-3 text-small ${right ? "text-jade" : "text-coral"}`}>
                      {right ? `Correct. ${item.why}` : `Not quite. ${hint(item)}`}
                    </p>
                  ) : null}
                </li>
              );
            })}
          </ol>
          {/* Keeps the running difference in view on small screens, where the statement sits below. */}
          <p
            aria-hidden="true"
            className="figure sticky bottom-0 -mx-4 flex justify-between gap-4 border-t border-mist/50 bg-blue px-4 py-3 text-small font-semibold sm:-mx-8 sm:px-8 lg:hidden"
          >
            <span>Difference {formatAmount(difference)}</span>
            <span className={complete ? "text-jade" : ""}>{complete ? "Reconciled" : `${decided} of ${scenario.items.length} settled`}</span>
          </p>
        </div>

        <div className="lg:col-span-5">
          <div className="rounded-md bg-blue p-4 sm:p-6 lg:sticky lg:top-24">
            <div className="space-y-6">
              {side("bank", "Balance per bank statement", "Adjusted bank balance", scenario.bankOpening, bank)}
              {side("book", "Balance per cash book", "Adjusted book balance", scenario.bookOpening, book)}
            </div>

            <div ref={statusRef} className="mt-6 flex items-end justify-between gap-4 border-t border-mist/50 pt-5">
              <div>
                <p className="text-small">Difference</p>
                <p className={`figure font-display text-[2rem] font-bold leading-tight tracking-[-0.03em] ${difference === 0 ? "text-jade" : ""}`}>
                  {formatAmount(difference)}
                </p>
              </div>
              <p className={`inline-flex items-center gap-1.5 text-small font-semibold ${complete ? "text-jade" : ""}`}>
                {complete ? <Check size={16} aria-hidden="true" /> : null}
                {complete ? "Reconciled" : `${decided} of ${scenario.items.length} settled`}
              </p>
            </div>

            <dl className="figure mt-5 grid grid-cols-2 gap-4 border-t border-mist/50 pt-4 text-small">
              <div>
                <dt>Score</dt>
                <dd className="font-semibold">
                  {demo !== "off"
                    ? "Not scored"
                    : complete
                      ? `${result.percent}%, ${result.right} of ${result.total} first time`
                      : `${result.right} right first time`}
                </dd>
              </div>
              <div>
                <dt>Time</dt>
                <dd className="font-semibold">{demo !== "off" ? "Not timed" : formatDuration(elapsed)}</dd>
              </div>
            </dl>
            {difference === 0 && !complete && demo === "off" ? (
              <p className="mt-4 text-small text-gold">The balances agree, but every item still needs the right decision.</p>
            ) : null}
            {last ? (
              <p className="figure mt-4 text-caption">
                {last.scope === "global" ? "Last reconciliation by any visitor took " : "Your last reconciliation took "}
                {formatDuration(last.ms)}.
              </p>
            ) : null}
          </div>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap gap-2">
        <button type="button" className={control} onClick={() => { load(createScenario(scenario.level)); setAnnouncement("New figures loaded."); }}>
          <Shuffle size={15} aria-hidden="true" />
          New figures
        </button>
        <button type="button" className={control} onClick={() => { load(scenario); setAnnouncement("Reset."); }}>
          <RotateCcw size={15} aria-hidden="true" />
          Reset
        </button>
        <button type="button" className={control} onClick={showSolution} disabled={demo === "playing"}>
          <Lightbulb size={15} aria-hidden="true" />
          Show me
        </button>
      </div>
    </section>
  );
}
