import { signOut } from "firebase/auth";
import { auth } from "./firebase";
import { norm, catName } from "./lib";
const save = (name, text) => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
  a.download = name;
  a.click();
};
export default function More({ items, ops, user }) {
  const theme = () => {
    const d = document.documentElement,
      dark =
        d.dataset.theme === "dark" ||
        (!d.dataset.theme &&
          matchMedia("(prefers-color-scheme: dark)").matches);
    d.dataset.theme = dark ? "light" : "dark";
    localStorage.setItem("theme", d.dataset.theme);
  };
  const backup = () =>
    save(
      "hifz-backup-" + new Date().toISOString().slice(0, 10) + ".json",
      JSON.stringify(
        items.map(({ id, ...r }) => r),
        null,
        1,
      ),
    );
  const anki = () =>
    save(
      "hifz-anki.txt",
      items
        .map((i) =>
          [
            i.arabic,
            `${i.english}<br><small>${i.source}</small>`,
            [i.book, catName(i.cat), i.lesson].join(" ").replace(/\s+/g, "_"),
          ]
            .map((x) => x.replace(/[\t\n]/g, " "))
            .join("\t"),
        )
        .join("\n"),
    );
  const restore = async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    try {
      const a = JSON.parse(await f.text());
      const have = new Set(items.map((i) => norm(i.arabic)));
      const fresh = a
        .filter((o) => o && o.arabic && !have.has(norm(o.arabic)))
        .map(({ id, ...o }) => ({
          status: "Not Started",
          ease: 2.5,
          interval: 0,
          reps: 0,
          due: 0,
          added: Date.now(),
          history: [],
          ...o,
        }));
      await ops.many(fresh);
      alert(fresh.length + " new item(s) added.");
    } catch {
      alert("That is not a valid backup file.");
    }
    e.target.value = "";
  };
  return (
    <>
      <header className="top">
        <h2>More</h2>
      </header>
      <div className="row">
        <b>Account</b>
        <div className="meta">{user.email}</div>
        <div
          className="acts"
          style={{ justifyContent: "flex-start" }}>
          <button
            className="btn sm"
            onClick={() => signOut(auth)}>
            Sign out
          </button>
        </div>
      </div>
      <div className="row">
        <b>Appearance</b>
        <div
          className="acts"
          style={{ justifyContent: "flex-start" }}>
          <button
            className="btn sm"
            onClick={theme}>
            Switch light / dark
          </button>
        </div>
      </div>
      <div className="row">
        <b>Backup and export</b>
        <div className="meta">
          Your data is already synced to the cloud. Backups are an extra safety
          copy.
        </div>
        <div
          className="acts"
          style={{ justifyContent: "flex-start" }}>
          <button
            className="btn sm"
            onClick={backup}>
            Download JSON
          </button>
          <button
            className="btn sm"
            onClick={anki}>
            Anki text file
          </button>
          <label className="btn sm">
            Restore / import JSON
            <input
              type="file"
              accept=".json"
              hidden
              onChange={restore}
            />
          </label>
        </div>
      </div>
    </>
  );
}
