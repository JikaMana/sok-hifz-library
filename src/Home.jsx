import { isDue } from "./lib";
import { ItemCard } from "./Library";
export default function Home({ items, ops, onBook, onEdit }) {
  const memo = items.filter((i) => i.status === "Memorised").length;
  const stats = [
    [new Set(items.map((i) => i.book)).size, "Books"],
    [new Set(items.map((i) => i.book + "|" + i.lesson)).size, "Lessons"],
    [items.length, "Items"],
    [items.filter((i) => i.cat === "must").length, "Must"],
    [items.filter((i) => i.cat === "optional").length, "Optional"],
    [memo, "Memorised"],
    [items.length - memo, "Not memorised"],
    [items.filter(isDue).length, "Due now"],
  ];
  const books = [...new Set(items.map((i) => i.book))].sort();
  return (
    <>
      <header className="top">
        <img
          className="logo"
          src="/icon-192.png"
          alt=""
        />
        <h2>Overview</h2>
      </header>
      <div className="grid">
        {stats.map(([n, l]) => (
          <div
            className="stat"
            key={l}>
            <b>{n}</b>
            <span>{l}</span>
          </div>
        ))}
      </div>
      <h3>Books</h3>
      {books.map((b) => {
        const x = items.filter((i) => i.book === b);
        return (
          <div
            className="row tap"
            key={b}
            onClick={() => onBook(b)}>
            <b>{b}</b>
            <div className="meta">
              <span>{x.filter((i) => i.cat === "must").length} must</span>
              <span>
                {x.filter((i) => i.cat === "optional").length} optional
              </span>
              <span>
                {x.filter((i) => i.status === "Memorised").length} memorised
              </span>
            </div>
          </div>
        );
      })}
      {!books.length && (
        <div className="empty">Nothing yet. Tap + to add your first item.</div>
      )}
      <h3>Recently added</h3>
      {[...items]
        .sort((a, b) => (b.added || 0) - (a.added || 0))
        .slice(0, 3)
        .map((i) => (
          <ItemCard
            key={i.id}
            i={i}
            ops={ops}
            onEdit={onEdit}
          />
        ))}
    </>
  );
}
