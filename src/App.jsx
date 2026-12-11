import { useEffect, useState, useMemo } from "react";
import { onAuthStateChanged } from "firebase/auth";
import {
  collection,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  writeBatch,
} from "firebase/firestore";
import { auth, db } from "./firebase";
import Auth from "./Auth";
import Home from "./Home";
import Library from "./Library";
import Revise from "./Revise";
import Form from "./Form";
import More from "./More";

const ICON = {
  home: "M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z",
  library:
    "M4 4h6a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4zM20 4h-6a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h7z",
  revise:
    "M3 12a9 9 0 0 1 15.5-6.2L21 8M21 3v5h-5M21 12a9 9 0 0 1-15.5 6.2L3 16M3 21v-5h5",
  add: "M12 5v14M5 12h14",
  more: "M5 12h.01M12 12h.01M19 12h.01",
};
const TABS = [
  ["home", "Home"],
  ["library", "Library"],
  ["add", "Add"],
  ["revise", "Revise"],
  ["more", "More"],
];

export default function App() {
  const [user, setUser] = useState(undefined),
    [items, setItems] = useState([]),
    [tab, setTab] = useState("home");
  const [edit, setEdit] = useState(null),
    [preset, setPreset] = useState({});
  useEffect(() => onAuthStateChanged(auth, setUser), []);
  useEffect(() => {
    const t = localStorage.getItem("theme");
    if (t) document.documentElement.dataset.theme = t;
  }, []);
  useEffect(() => {
    if (!user) {
      setItems([]);
      return;
    }
    return onSnapshot(collection(db, "users", user.uid, "items"), (s) =>
      setItems(s.docs.map((d) => ({ id: d.id, ...d.data() }))),
    );
  }, [user]);
  const ops = useMemo(() => {
    if (!user) return {};
    const col = collection(db, "users", user.uid, "items");
    return {
      add: (o) =>
        addDoc(col, {
          status: "Not Started",
          ease: 2.5,
          interval: 0,
          reps: 0,
          due: 0,
          added: Date.now(),
          history: [],
          ...o,
        }),
      update: (id, p) => updateDoc(doc(db, "users", user.uid, "items", id), p),
      remove: (id) => deleteDoc(doc(db, "users", user.uid, "items", id)),
      many: async (list) => {
        for (let i = 0; i < list.length; i += 400) {
          const b = writeBatch(db);
          list.slice(i, i + 400).forEach((o) => b.set(doc(col), o));
          await b.commit();
        }
      },
    };
  }, [user]);
  if (user === undefined) return <div className="empty">Loading…</div>;
  if (!user) return <Auth />;
  const go = (t) => {
    if (t === "add") setEdit(null);
    setTab(t);
  };
  const props = { items, ops, user };
  return (
    <>
      <main>
        {tab === "home" && (
          <Home
            {...props}
            onBook={(b) => {
              setPreset({ book: b });
              setTab("library");
            }}
            onEdit={(i) => {
              setEdit(i);
              setTab("add");
            }}
          />
        )}
        {tab === "library" && (
          <Library
            key={JSON.stringify(preset)}
            {...props}
            preset={preset}
            onEdit={(i) => {
              setEdit(i);
              setTab("add");
            }}
          />
        )}
        {tab === "add" && (
          <Form
            key={edit?.id || "new"}
            {...props}
            item={edit}
            onDone={() => {
              setEdit(null);
              setPreset({});
              setTab("library");
            }}
          />
        )}
        {tab === "revise" && <Revise {...props} />}
        {tab === "more" && <More {...props} />}
      </main>
      <nav className="dock">
        {TABS.map(([k, l]) => (
          <button
            key={k}
            className={`${tab === k ? "on" : ""} ${k === "add" ? "plus" : ""}`}
            onClick={() => go(k)}
            aria-label={l}>
            <svg
              viewBox="0 0 24 24"
              width="22"
              height="22"
              fill="none"
              stroke="currentColor"
              strokeWidth={k === "more" ? 3 : 1.9}
              strokeLinecap="round"
              strokeLinejoin="round">
              <path d={ICON[k]} />
            </svg>
            {k !== "add" && <span>{l}</span>}
          </button>
        ))}
      </nav>
    </>
  );
}
