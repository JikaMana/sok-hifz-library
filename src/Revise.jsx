import { useState } from "react";
import { isDue, grade, catName } from "./lib";
export default function Revise({ items, ops }) {
  const [s, setS] = useState({
      book: "",
      lesson: "",
      cat: "",
      mode: "due",
      dir: "ae",
    }),
    [q, setQ] = useState([]),
    [cur, setCur] = useState(null);
  const [shown, setShown] = useState(false),
    [flip, setFlip] = useState(false),
    [done, setDone] = useState(0),
    [run, setRun] = useState(false);
  const up = (k, v) =>
    setS((p) => ({ ...p, [k]: v, ...(k === "book" ? { lesson: "" } : {}) }));
  const books = [...new Set(items.map((i) => i.book))],
    lessons = [
      ...new Set(
        items.filter((i) => !s.book || i.book === s.book).map((i) => i.lesson),
      ),
    ];
  const pick = (l) => {
    setCur(l[0] || null);
    setQ(l.slice(1));
    setShown(false);
    setFlip(s.dir === "ea" || (s.dir === "mix" && Math.random() < 0.5));
  };
  const start = () => {
    const l = items
      .filter(
        (i) =>
          (!s.book || i.book === s.book) &&
          (!s.lesson || i.lesson === s.lesson) &&
          (!s.cat || i.cat === s.cat) &&
          (s.mode === "all" ||
            (s.mode === "weak" ? i.status !== "Memorised" : isDue(i))),
      )
      .sort(() => Math.random() - 0.5);
    if (!l.length) return alert("Nothing to revise with these settings.");
    setDone(0);
    setRun(true);
    pick(l);
  };
  const rate = (g) => {
    const p = grade(cur, g);
    ops.update(cur.id, p);
    if (g > 0) setDone((d) => d + 1);
    const rest = [...q];
    if (g === 0) rest.splice(Math.min(3, rest.length), 0, { ...cur, ...p });
    pick(rest);
  };
  if (!run)
    return (
      <>
        <header className="top">
          <h2>Revise</h2>
        </header>
        <div className="filters">
          <select
            value={s.book}
            onChange={(e) => up("book", e.target.value)}>
            <option value="">All books</option>
            {books.map((b) => (
              <option key={b}>{b}</option>
            ))}
          </select>
          <select
            value={s.lesson}
            onChange={(e) => up("lesson", e.target.value)}>
            <option value="">All lessons</option>
            {lessons.map((b) => (
              <option key={b}>{b}</option>
            ))}
          </select>
          <select
            value={s.cat}
            onChange={(e) => up("cat", e.target.value)}>
            <option value="">Must + Optional</option>
            <option value="must">Must Memorise</option>
            <option value="optional">Optional</option>
          </select>
          <select
            value={s.mode}
            onChange={(e) => up("mode", e.target.value)}>
            <option value="due">Due items only</option>
            <option value="weak">Not yet memorised</option>
            <option value="all">Everything in scope</option>
          </select>
          <select
            value={s.dir}
            onChange={(e) => up("dir", e.target.value)}>
            <option value="ae">Arabic → English</option>
            <option value="ea">English → Arabic</option>
            <option value="mix">Mixed</option>
          </select>
        </div>
        <button
          className="btn pri"
          onClick={start}>
          Start
        </button>
      </>
    );
  if (!cur)
    return (
      <>
        <header className="top">
          <h2>Session complete</h2>
        </header>
        <div className="empty">{done} reviewed.</div>
        <button
          className="btn pri"
          onClick={() => setRun(false)}>
          Back
        </button>
      </>
    );
  const A = <div className="ar">{cur.arabic}</div>,
    E = <div className="big">{cur.english}</div>;
  return (
    <>
      <div className="meta">
        <span>{q.length + 1} left</span>
        <span>
          {cur.book} · {cur.lesson} · {catName(cur.cat)}
        </span>
        <button
          className="btn sm"
          style={{ marginLeft: "auto" }}
          onClick={() => setRun(false)}>
          End
        </button>
      </div>
      <div className="card">
        {flip ? E : A}
        {shown && (
          <>
            <hr />
            {flip ? A : E}
            <div
              className="meta"
              style={{ justifyContent: "center" }}>
              {cur.source}
            </div>
          </>
        )}
      </div>
      {shown ? (
        <div className="rate">
          {["Again", "Hard", "Good", "Easy"].map((l, k) => (
            <button
              key={l}
              className={`btn r${k}`}
              onClick={() => rate(k)}>
              {l}
            </button>
          ))}
        </div>
      ) : (
        <div className="rate one">
          <button
            className="btn pri"
            onClick={() => setShown(true)}>
            Show answer
          </button>
        </div>
      )}
    </>
  );
}
