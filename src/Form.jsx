import { useState } from "react";
import { norm } from "./lib";
export default function Form({ items, ops, item, onDone }) {
  const [o, setO] = useState({
    book: "",
    lesson: "",
    cat: "must",
    arabic: "",
    english: "",
    source: "",
    ...item,
  });
  const [msg, setMsg] = useState("");
  const set = (k, v) => setO((p) => ({ ...p, [k]: v }));
  const books = [...new Set(items.map((i) => i.book))],
    lessons = [...new Set(items.map((i) => i.lesson))];
  const save = async (more) => {
    const c = {
      book: o.book.trim(),
      lesson: o.lesson.trim(),
      cat: o.cat,
      arabic: o.arabic.trim(),
      english: o.english.trim(),
      source: o.source.trim(),
    };
    if (!c.book || !c.lesson || !c.arabic || !c.english)
      return alert("Book, lesson, Arabic and English are required.");
    const d = items.find(
      (x) => x.id !== item?.id && norm(x.arabic) === norm(c.arabic),
    );
    if (
      d &&
      !confirm(
        `This Arabic already exists (${d.book} · ${d.lesson}). Save anyway?`,
      )
    )
      return;
    item ? ops.update(item.id, c) : ops.add(c);
    if (more) {
      setO({ ...c, arabic: "", english: "", source: "" });
      setMsg("Saved. Add the next one.");
    } else onDone();
  };
  return (
    <>
      <header className="top">
        <h2>{item ? "Edit item" : "Add item"}</h2>
      </header>
      {msg && <div className="ok">{msg}</div>}
      <div className="two">
        <div>
          <label>Book</label>
          <input
            list="bl"
            value={o.book}
            onChange={(e) => set("book", e.target.value)}
            placeholder="e.g. Al-Waraqāt"
          />
          <datalist id="bl">
            {books.map((b) => (
              <option
                key={b}
                value={b}
              />
            ))}
          </datalist>
        </div>
        <div>
          <label>Lesson</label>
          <input
            list="ll"
            value={o.lesson}
            onChange={(e) => set("lesson", e.target.value)}
            placeholder="e.g. Lesson 2"
          />
          <datalist id="ll">
            {lessons.map((b) => (
              <option
                key={b}
                value={b}
              />
            ))}
          </datalist>
        </div>
      </div>
      <label>Category (as assigned by the Sheikh)</label>
      <div className="seg">
        {[
          ["must", "Must Memorise"],
          ["optional", "Optional"],
        ].map(([k, l]) => (
          <button
            key={k}
            className={o.cat === k ? "on" : ""}
            onClick={() => set("cat", k)}>
            {l}
          </button>
        ))}
      </div>
      <label>Arabic</label>
      <textarea
        className="ar"
        dir="rtl"
        lang="ar"
        value={o.arabic}
        onChange={(e) => set("arabic", e.target.value)}
      />
      <label>English</label>
      <textarea
        rows={4}
        value={o.english}
        onChange={(e) => set("english", e.target.value)}
      />
      <label>Source</label>
      <input
        value={o.source}
        onChange={(e) => set("source", e.target.value)}
        placeholder="e.g. Sūrat Yūsuf 12:82"
      />
      <div
        className="acts"
        style={{ marginTop: 16, justifyContent: "flex-start" }}>
        <button
          className="btn pri"
          onClick={() => save(false)}>
          {item ? "Save changes" : "Save"}
        </button>
        {!item && (
          <button
            className="btn"
            onClick={() => save(true)}>
            Save and add another
          </button>
        )}
        <button
          className="btn"
          onClick={onDone}>
          Cancel
        </button>
      </div>
    </>
  );
}
