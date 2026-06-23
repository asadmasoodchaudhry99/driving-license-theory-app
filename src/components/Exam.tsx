import { useMemo, useState } from "react";
import type { Dataset, Question } from "../types";
import type { MediaSource } from "../useProgress";
import { Media } from "./Media";

interface Props {
  data: Dataset;
  source: MediaSource;
  onResult: (id: string, correct: boolean) => void;
}

type Phase = "config" | "running" | "done";

function sample<T>(arr: T[], n: number): T[] {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, n);
}

function isCorrect(q: Question, sel: Set<string>): boolean {
  if (q.typeIn) return false; // type-in not auto-scored in exam
  const correct = q.options.filter((o) => o.correct).map((o) => o.letter);
  return sel.size === correct.length && correct.every((l) => sel.has(l));
}

export function Exam({ data, source, onResult }: Props) {
  const [phase, setPhase] = useState<Phase>("config");
  const [count, setCount] = useState(30);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<string, Set<string>>>({});
  const [idx, setIdx] = useState(0);

  // Exclude type-in questions from exams (can't be auto-graded reliably)
  const pool = useMemo(() => data.all.filter((q) => !q.typeIn), [data]);

  function start() {
    setQuestions(sample(pool, count));
    setAnswers({});
    setIdx(0);
    setPhase("running");
  }

  function toggle(q: Question, letter: string) {
    setAnswers((prev) => {
      const cur = new Set(prev[q.id] ?? []);
      if (cur.has(letter)) cur.delete(letter);
      else cur.add(letter);
      return { ...prev, [q.id]: cur };
    });
  }

  function submit() {
    questions.forEach((q) =>
      onResult(q.id, isCorrect(q, answers[q.id] ?? new Set())),
    );
    setPhase("done");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (phase === "config") {
    return (
      <div className="exam-config">
        <h2>Practice exam</h2>
        <p className="muted">
          The real Class B test has 30 questions. You may collect at most 10
          error points, and two wrongly answered 5-point questions is an
          automatic fail. This exam draws a random set from all{" "}
          {pool.length.toLocaleString()} multiple-choice questions and scores
          you by the same rules.
        </p>
        <label className="field">
          Number of questions
          <select
            value={count}
            onChange={(e) => setCount(Number(e.target.value))}
          >
            {[10, 20, 30, 40, 50].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>
        <button className="primary" onClick={start}>
          Start exam
        </button>
      </div>
    );
  }

  if (phase === "running") {
    const q = questions[idx];
    const sel = answers[q.id] ?? new Set<string>();
    const answeredCount = questions.filter(
      (qq) => (answers[qq.id]?.size ?? 0) > 0,
    ).length;
    return (
      <div className="exam-run">
        <div className="exam-bar">
          <div className="exam-progress">
            <span>
              Question {idx + 1} / {questions.length}
            </span>
            <span className="muted">{answeredCount} answered</span>
          </div>
          <div className="exam-track">
            <div
              className="exam-fill"
              style={{ width: `${((idx + 1) / questions.length) * 100}%` }}
            />
          </div>
        </div>

        <article className="card">
          <div className="card-meta">
            <span className={`pts pts-${q.points}`}>{q.points} pts</span>
            <span className="qid">{q.id}</span>
          </div>
          <h3 className="q-text">{q.text}</h3>
          <Media question={q} source={source} />
          <ul className="opts">
            {q.options.map((o) => {
              const isSel = sel.has(o.letter);
              return (
                <li key={o.letter}>
                  <button
                    className={`opt${isSel ? " selected" : ""}`}
                    onClick={() => toggle(q, o.letter)}
                  >
                    <span className="lbl">{o.letter}</span>
                    <span className="otx">{o.text}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </article>

        <div className="exam-nav">
          <button disabled={idx === 0} onClick={() => setIdx((i) => i - 1)}>
            ← Previous
          </button>
          {idx < questions.length - 1 ? (
            <button className="primary" onClick={() => setIdx((i) => i + 1)}>
              Next →
            </button>
          ) : (
            <button className="primary" onClick={submit}>
              Finish &amp; score
            </button>
          )}
        </div>
        <div className="exam-jump">
          {questions.map((qq, i) => (
            <button
              key={qq.id}
              className={`jump${i === idx ? " cur" : ""}${(answers[qq.id]?.size ?? 0) > 0 ? " ans" : ""}`}
              onClick={() => setIdx(i)}
              aria-label={`Go to question ${i + 1}`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      </div>
    );
  }

  // phase === 'done'
  let errorPoints = 0;
  let wrongFive = 0;
  let correctCount = 0;
  const review = questions.map((q) => {
    const ok = isCorrect(q, answers[q.id] ?? new Set());
    if (ok) correctCount++;
    else {
      errorPoints += q.points;
      if (q.points === 5) wrongFive++;
    }
    return { q, ok };
  });
  const passed = errorPoints <= 10 && wrongFive < 2;

  return (
    <div className="exam-done">
      <div className={`result-banner ${passed ? "pass" : "fail"}`}>
        <div className="result-big">{passed ? "Passed" : "Failed"}</div>
        <div className="result-stats">
          <span>
            <b>{correctCount}</b> / {questions.length} correct
          </span>
          <span>
            <b>{errorPoints}</b> error points
          </span>
          {wrongFive >= 2 && (
            <span className="warn">two 5-point questions wrong</span>
          )}
        </div>
        <div className="muted small">
          Pass requires ≤ 10 error points and fewer than two 5-point questions
          wrong.
        </div>
      </div>
      <div className="exam-actions">
        <button className="primary" onClick={() => setPhase("config")}>
          New exam
        </button>
      </div>

      <h3 className="review-head">Review</h3>
      {review.map(({ q, ok }) => {
        const sel = answers[q.id] ?? new Set<string>();
        return (
          <article key={q.id} className="card revealed">
            <div className="card-meta">
              <span className={`pts pts-${q.points}`}>{q.points} pts</span>
              <span className={`verdict-pill ${ok ? "ok" : "no"}`}>
                {ok ? "Correct" : "Wrong"}
              </span>
              <span className="qid">{q.id}</span>
            </div>
            <h3 className="q-text">{q.text}</h3>
            <Media question={q} source={source} />
            <ul className="opts">
              {q.options.map((o) => {
                const isSel = sel.has(o.letter);
                let cls = "opt";
                if (o.correct) cls += " correct";
                else if (isSel) cls += " wrong";
                return (
                  <li key={o.letter}>
                    <div className={cls}>
                      <span className="lbl">{o.letter}</span>
                      <span className="otx">{o.text}</span>
                      {o.correct && <span className="mark">✓</span>}
                      {!o.correct && isSel && <span className="mark x">✕</span>}
                    </div>
                  </li>
                );
              })}
            </ul>
            {q.comment && (
              <div className="answer">
                <div className="ans-head">Explanation</div>
                <div className="expl">
                  {q.comment
                    .split(/\n+/)
                    .filter(Boolean)
                    .map((p, i) => (
                      <p key={i}>{p}</p>
                    ))}
                </div>
              </div>
            )}
          </article>
        );
      })}
    </div>
  );
}
