import { useState } from "react";
import { norm, catName, STATUS, manual } from "./lib";
export function ItemCard({ i, ops, onEdit }) {
  return (
    <div className="row">
      <div className="ar">{i.arabic}</div>
      <div className="en">{i.english}</div>
      <div className="meta">
        <span className={`chip ${i.cat === "must" ? "must" : ""}`}>
          {catName(i.cat)}
        </span>
        <span>
          {i.book} · {i.lesson}
        </span>
        <span>{i.source}</span>
      </div>
      <div className="seg status">
        {STATUS.map((s) => (
          <button
            key={s}
            className={`${i.status === s ? "on" : ""} s${STATUS.indexOf(s)}`}
            onClick={() => ops.update(i.id, manual(s))}>
            {s}
          </button>
        ))}
      </div>
      <div className="acts">
        <button
          className="btn sm"
          onClick={() => onEdit(i)}>
          Edit
        </button>
        <button
          className="btn sm danger"
          onClick={() => confirm("Delete this item?") && ops.remove(i.id)}>
          Delete
        </button>
      </div>
    </div>
  );
}
export default function Library({ items, ops, preset, onEdit }) {
  const [f, setF] = useState({
    q: "",
    book: "",
    lesson: "",
    cat: "",
    status: "",
    ...preset,
  });
  const up = (k, v) =>
    setF((p) => ({ ...p, [k]: v, ...(k === "book" ? { lesson: "" } : {}) }));
  const books = [...new Set(items.map((i) => i.book))].sort(),
    lessons = [
      ...new Set(
        items.filter((i) => !f.book || i.book === f.book).map((i) => i.lesson),
      ),
    ];
  const q = norm(f.q);
  const r = items.filter(
    (i) =>
      (!f.book || i.book === f.book) &&
      (!f.lesson || i.lesson === f.lesson) &&
      (!f.cat || i.cat === f.cat) &&
      (!f.status || i.status === f.status) &&
      (!q ||
        norm(i.arabic).includes(q) ||
        norm(i.english).includes(q) ||
        norm(i.source).includes(q)),
  );
  const g = {};
  r.forEach((i) => {
    (((g[i.book] ??= {})[i.cat] ??= {})[i.lesson] ??= []).push(i);
  });
  const nat = (a, b) => a.localeCompare(b, undefined, { numeric: true });
  return (
    <>
      <header className="top">
        <h2>Library</h2>
      </header>
      <div className="filters">
        <input
          placeholder="Search Arabic or English"
          value={f.q}
          onChange={(e) => up("q", e.target.value)}
        />
        <select
          value={f.book}
          onChange={(e) => up("book", e.target.value)}>
          <option value="">All books</option>
          {books.map((b) => (
            <option key={b}>{b}</option>
          ))}
        </select>
        <select
          value={f.lesson}
          onChange={(e) => up("lesson", e.target.value)}>
          <option value="">All lessons</option>
          {lessons.sort(nat).map((b) => (
            <option key={b}>{b}</option>
          ))}
        </select>
        <select
          value={f.cat}
          onChange={(e) => up("cat", e.target.value)}>
          <option value="">Must + Optional</option>
          <option value="must">Must Memorise</option>
          <option value="optional">Optional</option>
        </select>
        <select
          value={f.status}
          onChange={(e) => up("status", e.target.value)}>
          <option value="">Any status</option>
          {STATUS.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>
      <div className="meta">
        {r.length} item{r.length === 1 ? "" : "s"}
      </div>
      {Object.keys(g)
        .sort(nat)
        .map((b) =>
          ["must", "optional"]
            .filter((c) => g[b][c])
            .map((c) => (
              <div key={b + c}>
                <h3>
                  {b} · {catName(c)}
                </h3>
                {Object.keys(g[b][c])
                  .sort(nat)
                  .map((l) => (
                    <div key={l}>
                      <div className="lesson">{l}</div>
                      {g[b][c][l].map((i) => (
                        <ItemCard
                          key={i.id}
                          i={i}
                          ops={ops}
                          onEdit={onEdit}
                        />
                      ))}
                    </div>
                  ))}
              </div>
            )),
        )}
      {!r.length && <div className="empty">Nothing matches.</div>}
    </>
  );
}
