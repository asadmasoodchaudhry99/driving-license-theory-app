import { useMemo, useState } from "react";
import type { Question } from "../types";
import type { MediaSource } from "../useProgress";
import { Media } from "./Media";

interface Props {
  question: Question;
  source: MediaSource;
  bookmarked: boolean;
  onBookmark: (id: string) => void;
  onResult?: (id: string, correct: boolean) => void;
  /** Show answers immediately (study mode) instead of requiring selection. */
  revealAll?: boolean;
  /** Optional breadcrumb (used in search / bookmark lists). */
  breadcrumb?: string;
}

function pointsClass(p: number) {
  return `pts pts-${p}`;
}

export function QuestionCard({
  question,
  source,
  bookmarked,
  onBookmark,
  onResult,
  revealAll = false,
  breadcrumb,
}: Props) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [checked, setChecked] = useState(false);
  const [typed, setTyped] = useState("");
  const [typedOk, setTypedOk] = useState<boolean | null>(null);

  const correctLetters = useMemo(
    () =>
      new Set(question.options.filter((o) => o.correct).map((o) => o.letter)),
    [question],
  );
  const revealed = revealAll || checked;

  function toggle(letter: string) {
    if (revealed) return;
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(letter)) next.delete(letter);
      else next.add(letter);
      return next;
    });
  }

  function check() {
    if (selected.size === 0 || question.typeIn) return;
    const isCorrect =
      selected.size === correctLetters.size &&
      [...selected].every((l) => correctLetters.has(l));
    setChecked(true);
    onResult?.(question.id, isCorrect);
  }

  function checkTyped() {
    const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, "");
    const numOf = (s: string) => {
      const m = s.match(/\d+(?:[.,]\d+)?/);
      return m ? m[0].replace(",", ".") : null;
    };
    const t = typed.trim();
    let ok = false;
    if (t) {
      ok = question.answerTexts.some((a) => {
        if (norm(a) === norm(typed)) return true;
        const na = numOf(a);
        const nt = numOf(typed);
        return na !== null && nt !== null && na === nt;
      });
    }
    setTypedOk(t ? ok : null);
    setChecked(true);
    if (t) onResult?.(question.id, ok);
  }

  const answeredCorrectly =
    revealed &&
    !question.typeIn &&
    selected.size === correctLetters.size &&
    [...selected].every((l) => correctLetters.has(l));

  return (
    <article className={`card${revealed ? " revealed" : ""}`}>
      {breadcrumb && <div className="crumb">{breadcrumb}</div>}

      <div className="card-meta">
        <span className={pointsClass(question.points)}>
          {question.points} pts
        </span>
        <span className="qid">{question.id}</span>
        <button
          className={`bm${bookmarked ? " on" : ""}`}
          onClick={() => onBookmark(question.id)}
          aria-label={bookmarked ? "Remove bookmark" : "Bookmark question"}
          title={bookmarked ? "Saved" : "Save"}
        >
          {bookmarked ? "★" : "☆"}
        </button>
      </div>

      <h3 className="q-text">{question.text}</h3>

      <Media question={question} source={source} />

      {!question.typeIn && (
        <ul className="opts">
          {question.options.map((o) => {
            const isSel = selected.has(o.letter);
            let cls = "opt";
            if (revealed) {
              if (o.correct) cls += " correct";
              else if (isSel) cls += " wrong";
            } else if (isSel) {
              cls += " selected";
            }
            return (
              <li key={o.letter}>
                <button
                  className={cls}
                  onClick={() => toggle(o.letter)}
                  disabled={revealed}
                >
                  <span className="lbl">{o.letter}</span>
                  <span className="otx">{o.text}</span>
                  {revealed && o.correct && <span className="mark">✓</span>}
                  {revealed && !o.correct && isSel && (
                    <span className="mark x">✕</span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {!revealed && !question.typeIn && (
        <button
          className="check-btn"
          onClick={check}
          disabled={selected.size === 0}
        >
          Check answer
        </button>
      )}
      {!revealed && question.typeIn && (
        <div className="typein">
          <input
            className="typein-input"
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") checkTyped();
            }}
            placeholder="Type your answer…"
            inputMode="text"
            autoComplete="off"
          />
          <button className="check-btn typein-btn" onClick={checkTyped}>
            {typed.trim() ? "Check" : "Show answer"}
          </button>
        </div>
      )}

      {revealed && (
        <div className="answer">
          {!question.typeIn && (
            <div
              className={`verdict ${answeredCorrectly ? "ok" : selected.size ? "no" : "neutral"}`}
            >
              {selected.size === 0
                ? "Answer shown"
                : answeredCorrectly
                  ? "Correct"
                  : "Not quite"}
            </div>
          )}
          {question.typeIn && (
            <>
              {typedOk !== null && (
                <div className={`verdict ${typedOk ? "ok" : "no"}`}>
                  {typedOk ? "Correct" : "Not quite"}
                  {!typedOk && typed.trim() && (
                    <span className="your-ans">
                      {" "}
                      — you typed “{typed.trim()}”
                    </span>
                  )}
                </div>
              )}
              <div className="fa-ans">
                Answer: <b>{question.answerTexts.join(", ")}</b>
              </div>
            </>
          )}
          {question.comment && (
            <>
              <div className="ans-head">Explanation</div>
              <div className="expl">
                {question.comment
                  .split(/\n+/)
                  .filter(Boolean)
                  .map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
              </div>
            </>
          )}
        </div>
      )}
    </article>
  );
}
