import { AudioCfg, Exercise, Program, ProgramType } from "./types";

const KEY = "repflow.programs.v1";

export const uid = () =>
  Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

export const defaultExercise = (): Exercise => ({
  id: uid(),
  name: "",
  mode: "reps",
  reps: 10,
  repGap: 2,
  duration: 30,
  repeat: 3,
  rest: 30,
});

export const defaultAudio = (): AudioCfg => ({
  repSound: "beep",
  repDir: "up",
  timeSound: "beep",
  timeCountFrom: 3,
  halfway: "beep",
  announceName: false,
  announceSet: false,
  announceNext: false,
  startSound: "beep",
});

export function newProgram(type: ProgramType): Program {
  const now = Date.now();
  return {
    id: uid(),
    name: type === "circuit" ? "Circuit baru" : "Program baru",
    type,
    sets: 3,
    restBetweenExercises: 10,
    restBetweenSets: 60,
    exercises: [defaultExercise()],
    audio: defaultAudio(),
    createdAt: now,
    updatedAt: now,
  };
}

export function loadAll(): Program[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(KEY);
    const list = raw ? (JSON.parse(raw) as Program[]) : [];
    // lengkapi field audio baru untuk data lama
    return list.map((p) => ({ ...p, audio: { ...defaultAudio(), ...p.audio } }));
  } catch {
    return [];
  }
}

export function saveAll(list: Program[]) {
  localStorage.setItem(KEY, JSON.stringify(list));
}

export const getProgram = (id: string) => loadAll().find((p) => p.id === id);

export function upsert(p: Program) {
  const list = loadAll();
  const i = list.findIndex((x) => x.id === p.id);
  const np = { ...p, updatedAt: Date.now() };
  if (i >= 0) list[i] = np;
  else list.unshift(np);
  saveAll(list);
}

export function remove(id: string) {
  saveAll(loadAll().filter((p) => p.id !== id));
}

export function duplicate(id: string) {
  const p = getProgram(id);
  if (!p) return;
  const now = Date.now();
  upsert({
    ...p,
    id: uid(),
    name: p.name + " (salinan)",
    exercises: p.exercises.map((e) => ({ ...e, id: uid() })),
    createdAt: now,
    updatedAt: now,
  });
}

// ---------- Export / Import ----------
export function exportJson(list: Program[]): string {
  return JSON.stringify({ app: "repflow", version: 1, programs: list }, null, 2);
}

const num = (v: unknown, d: number, min = 0) => {
  const n = Number(v);
  return Number.isFinite(n) ? Math.max(min, n) : d;
};
const snd = (v: unknown, d: AudioCfg["repSound"]) =>
  v === "off" || v === "beep" || v === "voice" ? v : d;

function sanitize(raw: any): Program | null {
  if (!raw || typeof raw !== "object" || !Array.isArray(raw.exercises)) return null;
  if (raw.type !== "traditional" && raw.type !== "circuit") return null;
  const d = defaultExercise();
  const a = raw.audio ?? {};
  const da = defaultAudio();
  const now = Date.now();
  return {
    id: uid(),
    name: String(raw.name ?? "Program impor").slice(0, 80),
    type: raw.type,
    sets: num(raw.sets, 3, 1),
    restBetweenExercises: num(raw.restBetweenExercises, 10),
    restBetweenSets: num(raw.restBetweenSets, 60),
    exercises: raw.exercises.map((e: any) => ({
      id: uid(),
      name: String(e?.name ?? "").slice(0, 80),
      mode: e?.mode === "time" ? "time" : "reps",
      reps: num(e?.reps, d.reps, 1),
      repGap: num(e?.repGap, d.repGap, 0.5),
      duration: num(e?.duration, d.duration, 1),
      repeat: num(e?.repeat, d.repeat, 1),
      rest: num(e?.rest, d.rest),
    })),
    audio: {
      repSound: snd(a.repSound, da.repSound),
      repDir: a.repDir === "down" ? "down" : "up",
      timeSound: snd(a.timeSound, da.timeSound),
      timeCountFrom: num(a.timeCountFrom, da.timeCountFrom),
      halfway: snd(a.halfway, da.halfway),
      announceName: !!a.announceName,
      announceSet: !!a.announceSet,
      announceNext: !!a.announceNext,
      startSound: ["off", "beep", "voice", "whistle"].includes(a.startSound) ? a.startSound : da.startSound,
    },
    createdAt: now,
    updatedAt: now,
  };
}

/** return jumlah program yang berhasil diimpor */
export function importJson(text: string): number {
  const data = JSON.parse(text);
  const arr = Array.isArray(data) ? data : data?.programs;
  if (!Array.isArray(arr)) throw new Error("Format tidak dikenali");
  const ok = arr.map(sanitize).filter(Boolean) as Program[];
  if (!ok.length) throw new Error("Tidak ada program valid");
  saveAll([...ok, ...loadAll()]);
  return ok.length;
}

export function downloadText(filename: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: "application/json" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
