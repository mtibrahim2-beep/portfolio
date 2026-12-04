"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Check, Lightbulb, Play, RotateCcw, Shuffle, Undo2, X } from "lucide-react";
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

/** A level as the visitor left it. */
type Attempt = { scenario: Scenario; answers: Answers; firstAttempts: Answers; elapsed: number; assisted: boolean };

// Read only from event handlers, never during render.
const clock = () => performance.now();

export function Reconciliation() {
  const [scenario, setScenario] = useState<Scenario>(referenceScenario);
  const [answers, setAnswers] = useState<Answers>({});
  const [firstAttempts, setFirstAttempts] = useState<Answers>({});
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [demo, setDemo] = useState<"off" | "playing" | "done">("off");
  // Set once the worked solution has been shown: that attempt is no longer timed or scored.
  const [assisted, setAssisted] = useState(false);
  // Phones start with the exercise closed, so the rest of the page stays in reach.
  const [open, setOpen] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const { ref: panelRef, inView } = useInView<HTMLElement>({ threshold: 0.05 });
  const { last, record } = useLastReconciliation(inView);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  const cancelBurst = useRef<() => void>(() => {});
  const titleRef = useRef<HTMLHeadingElement>(null);
  const beforeDemo = useRef<Attempt | null>(null);
  const attempts = useRef<Partial<Record<Level, Attempt>>>({});

  const { bank, book, difference } = balances(scenario, answers);
  const complete = isComplete(scenario, answers);
  const decided = scenario.items.filter((i) => answers[i.id] === i.treatment).length;
  const result = score(scenario, firstAttempts);
  const started = Object.keys(answers).length > 0;
  const unscored = assisted || demo !== "off";

  // The page is prerendered with one example. Each visit then gets its own.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setScenario(createScenario("standard"));
  }, []);

  // A link straight to the exercise should show it.
  useEffect(() => {
    const openFromHash = () => {
      if (window.location.hash === "#reconciliation") setOpen(true);
    };
    openFromHash();
    window.addEventListener("hashchange", openFromHash);
    return () => window.removeEventListener("hashchange", openFromHash);
  }, []);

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

  const load = (next: Scenario) => restore({ scenario: next, answers: {}, firstAttempts: {}, elapsed: 0, assisted: false });

  const restore = (a: Attempt) => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
    cancelBurst.current();
    beforeDemo.current = null;
    setScenario(a.scenario);
    setAnswers(a.answers);
    setFirstAttempts(a.firstAttempts);
    setStartedAt(null); // the clock resumes from `elapsed` on the next answer
    setElapsed(a.elapsed);
    setAssisted(a.assisted);
    setDemo("off");
  };

  const snapshot = (): Attempt => ({
    scenario,
    answers,
    firstAttempts,
    elapsed: startedAt === null ? elapsed : clock() - startedAt,
    assisted,
  });

  const changeLevel = (level: Level) => {
    if (level === scenario.level) return;
    attempts.current[scenario.level] = beforeDemo.current ?? snapshot();
    const saved = attempts.current[level];
    if (saved) restore(saved);
    else load(createScenario(level));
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
    const start = startedAt ?? time - elapsed;
    const next = { ...answers, [item.id]: treatment };
    const right = item.treatment === treatment;
    setAnswers(next);
    if (!(item.id in firstAttempts)) setFirstAttempts({ ...firstAttempts, [item.id]: treatment });

    if (isComplete(scenario, next)) {
      setStartedAt(null);
      setElapsed(time - start);
      if (!assisted) record(time - start);
      celebrate();
      setAnnouncement(`Reconciled. Both sides agree at BDT ${formatAmount(balances(scenario, next).bank)}.`);
    } else {
      setStartedAt(start);
      setAnnouncement(
        `${right ? `Correct. ${item.why}` : `Not quite. ${hint(item)}`} Difference ${formatAmount(balances(scenario, next).difference)}.`,
      );
    }
  };

  // Settles whatever is left and keeps the right answers. The visitor's own attempt is kept to return to.
  const showSolution = () => {
    beforeDemo.current = { ...snapshot(), assisted: true };
    setStartedAt(null);
    const solution = correctAnswers(scenario);
    const unsettled = scenario.items.filter((i) => answers[i.id] !== i.treatment);
    if (prefersReducedMotion()) {
      setAnswers(solution);
      setDemo("done");
    } else {
      setDemo("playing");
      unsettled.forEach((item, i) => {
        timers.current.push(
          window.setTimeout(
            () => {
              setAnswers((prev) => ({ ...prev, [item.id]: item.treatment }));
              if (i === unsettled.length - 1) setDemo("done");
            },
            STEP_MS * (i + 1),
          ),
        );
      });
    }
    setAnnouncement("Showing the worked solution.");
  };

  const backToAttempt = () => {
    if (!beforeDemo.current) return;
    restore(beforeDemo.current);
    setAnnouncement("Back to your answers.");
  };

  const start = () => {
    setOpen(true);
    titleRef.current?.focus({ preventScroll: true });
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
                {i.treatment === id ? "" : " (check this)"}
              </dt>
              <dd className="shrink-0">{formatAmount(i.amount)}</dd>
            </div>
          ))}
        {started ? (
          <div className="mt-1 flex items-baseline justify-between gap-4 font-semibold">
            <dt>{closing}</dt>
            <dd className="total-rule px-1 text-gold">{formatAmount(total)}</dd>
          </div>
        ) : null}
      </dl>
    </div>
  );

  const control =
    "inline-flex min-h-11 items-center gap-2 rounded-md border border-steel px-3.5 text-small font-medium text-white transition-colors hover:border-mist disabled:opacity-60";

  return (
    <section
      ref={panelRef}
      id="reconciliation"
      aria-labelledby="reconciliation-title"
      className="on-navy relative mt-14 rounded-lg p-5 sm:p-8 lg:mt-20 lg:p-12"
    >
      <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 size-full" />
      <p className="sr-only" role="status">
        {announcement}
      </p>

      <header className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
        <div className="max-w-xl">
          <h3 ref={titleRef} tabIndex={-1} id="reconciliation-title" className="outline-none text-[clamp(1.5rem,1.2rem+1.2vw,2.125rem)] font-bold leading-tight tracking-[-0.015em]">
            Try a bank reconciliation
          </h3>
          <p className="mt-3 text-mist">
            The bank statement and the cash book disagree. Decide how to treat each item until both sides reach the same
            balance. You get a new problem on every visit. Sample figures in BDT.
          </p>
          <p className="mt-3 text-mist">
            Matching bank movements to records is part of my job.{" "}
            <Link
              href="/work/investor-reconciliation"
              className="font-medium text-white underline decoration-steel underline-offset-4 hover:decoration-white"
            >
              See my investor reconciliation work
            </Link>
          </p>
          {open ? null : (
            <button type="button" onClick={start} className={`${control} mt-6 bg-white font-semibold !text-navy sm:hidden`}>
              <Play size={15} aria-hidden="true" />
              Start
            </button>
          )}
        </div>
        <div role="group" aria-label="Difficulty" className={`grid w-full grid-cols-3 rounded-md border border-steel sm:w-auto ${open ? "" : "max-sm:hidden"}`}>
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

      <div className={`mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12 ${open ? "" : "max-sm:hidden"}`}>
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
                          className={`inline-flex min-h-11 scroll-mb-32 items-center justify-center gap-1 rounded-md border px-1 text-caption font-medium leading-tight transition-colors sm:text-small ${
                            on
                              ? right
                                ? "border-jade bg-jade text-navy"
                                : "border-coral bg-coral text-navy"
                              : "border-steel text-white hover:border-white aria-disabled:cursor-default aria-disabled:border-navy-line aria-disabled:text-mist"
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
            className="figure sticky bottom-tabbar -mx-5 flex justify-between gap-4 border-t border-mist/50 bg-blue px-5 py-3 text-small font-semibold sm:-mx-8 sm:px-8 lg:hidden"
          >
            <span>Difference {formatAmount(difference)}</span>
            <span className={complete ? "text-jade" : ""}>{complete ? "Reconciled" : `${decided} of ${scenario.items.length} settled`}</span>
          </p>
        </div>

        <div className="lg:col-span-5">
          <div className="rounded-md bg-blue p-4 sm:p-6 lg:sticky lg:top-8">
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

            {started ? (
              <dl className="figure mt-5 grid grid-cols-2 gap-4 border-t border-mist/50 pt-4 text-small">
                <div>
                  <dt>Score</dt>
                  <dd className="font-semibold">
                    {unscored
                      ? "Not scored"
                      : complete
                        ? `${result.percent}%, ${result.right} of ${result.total} first time`
                        : `${result.right} right first time`}
                  </dd>
                </div>
                <div>
                  <dt>Time</dt>
                  <dd className="font-semibold">{unscored ? "Not timed" : formatDuration(elapsed)}</dd>
                </div>
              </dl>
            ) : null}
            {difference === 0 && !complete && demo === "off" ? (
              <p className="mt-4 text-small text-gold">The balances agree, but every item still needs the right decision.</p>
            ) : null}
            {last && !complete ? (
              <p className="figure mt-4 text-caption">
                {last.scope === "global" ? "Last reconciliation by any visitor took " : "Your last reconciliation took "}
                {formatDuration(last.ms)}.
              </p>
            ) : null}
          </div>
        </div>
      </div>

      <div className={`mt-8 flex flex-wrap gap-2 ${open ? "" : "max-sm:hidden"}`}>
        <button type="button" className={control} onClick={() => { load(createScenario(scenario.level)); setAnnouncement("New problem loaded."); }}>
          <Shuffle size={15} aria-hidden="true" />
          New problem
        </button>
        <button type="button" className={control} onClick={() => { load(scenario); setAnnouncement("Reset."); }}>
          <RotateCcw size={15} aria-hidden="true" />
          Reset
        </button>
        {demo === "off" ? (
          <button type="button" className={control} onClick={showSolution} disabled={complete}>
            <Lightbulb size={15} aria-hidden="true" />
            Show me
          </button>
        ) : (
          <button type="button" className={control} onClick={backToAttempt}>
            <Undo2 size={15} aria-hidden="true" />
            Back to my answers
          </button>
        )}
      </div>
    </section>
  );
}
