import { Mode, Program } from "./types";

export interface Step {
  kind: "prep" | "work" | "rest";
  label: string;
  sub: string;
  mode: Mode;
  reps: number;
  repGap: number;
  duration: number;
  spoken?: string; // ucapan info set (rest)
  next?: string;
}

export const stepDur = (s: Step) => (s.kind === "work" && s.mode === "reps" ? s.reps * s.repGap : s.duration);

export function buildSteps(p: Program): Step[] {
  const steps: Step[] = [
    { kind: "prep", label: "Bersiap", sub: "", mode: "time", reps: 0, repGap: 0, duration: 5 },
  ];
  const work = (i: number, sub: string): Step => {
    const e = p.exercises[i];
    return {
      kind: "work",
      label: e.name || `Gerakan ${i + 1}`,
      sub,
      mode: e.mode,
      reps: e.reps,
      repGap: e.repGap,
      duration: e.duration,
    };
  };
  const rest = (sec: number, sub = "", spoken?: string): Step => ({
    kind: "rest", label: "Istirahat", sub, spoken, mode: "time", reps: 0, repGap: 0, duration: sec,
  });

  if (p.type === "traditional") {
    p.exercises.forEach((e, i) => {
      for (let s = 1; s <= e.repeat; s++) {
        steps.push(work(i, `Set ${s}/${e.repeat}`));
        const last = i === p.exercises.length - 1 && s === e.repeat;
        if (!last && e.rest > 0) steps.push(rest(e.rest, `Set ${s}/${e.repeat} selesai`, `Set ke ${s} selesai`));
      }
    });
  } else {
    for (let r = 1; r <= p.sets; r++) {
      p.exercises.forEach((_, i) => {
        steps.push(work(i, `Putaran ${r}/${p.sets}`));
        const lastEx = i === p.exercises.length - 1;
        if (!lastEx && p.restBetweenExercises > 0) steps.push(rest(p.restBetweenExercises));
        if (lastEx && r < p.sets && p.restBetweenSets > 0) steps.push(rest(p.restBetweenSets, `Putaran ${r}/${p.sets} selesai`, `Putaran ke ${r} selesai`));
      });
    }
  }
  // "berikutnya"
  steps.forEach((s, i) => {
    const n = steps.slice(i + 1).find((x) => x.kind === "work");
    if (s.kind !== "work" && n) s.next = n.label;
  });
  return steps;
}

export const totalSeconds = (steps: Step[]) => steps.reduce((a, s) => a + stepDur(s), 0);

export function fmt(sec: number) {
  const s = Math.max(0, Math.round(sec));
  const m = Math.floor(s / 60);
  return m > 0 ? `${m}:${String(s % 60).padStart(2, "0")}` : String(s);
}

export function fmtMin(sec: number) {
  const m = Math.round(sec / 60);
  return m < 1 ? "<1 mnt" : `${m} mnt`;
}
