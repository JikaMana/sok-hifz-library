import { useState } from "react";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
} from "firebase/auth";
import { auth } from "./firebase";
export default function Auth() {
  const [e, setE] = useState(""),
    [p, setP] = useState(""),
    [n, setN] = useState(false),
    [err, setErr] = useState("");
  const submit = async (ev) => {
    ev.preventDefault();
    setErr("");
    try {
      await (n ? createUserWithEmailAndPassword : signInWithEmailAndPassword)(
        auth,
        e,
        p,
      );
    } catch (x) {
      setErr((x.code || "error").replace("auth/", "").replace(/-/g, " "));
    }
  };
  return (
    <form
      className="auth"
      onSubmit={submit}>
      <img
        className="logo big"
        src="/icon-192.png"
        alt=""
      />
      <h1>Hifz Library</h1>
      <input
        type="email"
        placeholder="Email"
        value={e}
        onChange={(x) => setE(x.target.value)}
        required
      />
      <input
        type="password"
        placeholder="Password"
        value={p}
        onChange={(x) => setP(x.target.value)}
        minLength={6}
        required
      />
      {err && <div className="warn">{err}</div>}
      <button className="btn pri">{n ? "Create account" : "Sign in"}</button>
      <button
        type="button"
        className="link"
        onClick={() => setN(!n)}>
        {n
          ? "I already have an account"
          : "Create my account (first time only)"}
      </button>
    </form>
  );
}
