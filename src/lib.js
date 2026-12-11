export const norm = (s) =>
  (s || "")
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
export const catName = (c) => (c === "must" ? "Must Memorise" : "Optional");
export const STATUS = ["Not Started", "Learning", "Memorised"];
const D = 864e5;
export const isDue = (i) => (i.due || 0) <= Date.now();
// Manually setting a status from the library
export const manual = (s) =>
  s === "Memorised"
    ? { status: s, reps: 2, interval: 7, due: Date.now() + 7 * D }
    : { status: s, reps: 0, interval: 0, due: 0 };
// Spaced repetition (SM-2 style). g: 0 Again, 1 Hard, 2 Good, 3 Easy
export function grade(i, g) {
  let ease = i.ease ?? 2.5,
    interval = i.interval || 0,
    reps = i.reps || 0,
    due;
  if (g === 0) {
    reps = 0;
    interval = 0;
    ease = Math.max(1.3, ease - 0.2);
    due = Date.now() + 6e5;
  } else {
    reps++;
    ease = Math.max(1.3, ease + [0, -0.15, 0, 0.15][g]);
    interval =
      g === 1
        ? Math.max(1, Math.round(interval * 1.2))
        : reps === 1
          ? g === 3
            ? 3
            : 1
          : reps === 2
            ? g === 3
              ? 7
              : 3
            : Math.round(interval * ease * (g === 3 ? 1.3 : 1));
    due = Date.now() + interval * D;
  }
  return {
    ease,
    interval,
    reps,
    due,
    status: g > 0 && interval >= 21 ? "Memorised" : "Learning",
    history: [...(i.history || []).slice(-49), { t: Date.now(), g }],
  };
}
