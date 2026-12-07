"use client";
import Link from "next/link";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Page } from "@/components/ui";
import { beep, initAudio, speak, stopSpeech, whistle } from "@/lib/audio";
import { Step, buildSteps, fmt, stepDur, totalSeconds } from "@/lib/plan";
import { getProgram } from "@/lib/storage";
import { AudioCfg, Program } from "@/lib/types";

const KIND = {
  prep: { bg: "bg-peach-soft", ring: "#F2BFA7", text: "Bersiap" },
  work: { bg: "bg-sage-soft", ring: "#8FB3A0", text: "Gerak" },
  rest: { bg: "bg-sky-soft", ring: "#A9C6DD", text: "Istirahat" },
};

function Runner() {
  const router = useRouter();
  const id = useSearchParams().get("id") || "";
  const [program, setProgram] = useState<Program | null | undefined>(undefined);
  const [started, setStarted] = useState(false);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const [view, setView] = useState({ idx: 0, elapsed: 0 });

  const steps = useMemo(() => (program ? buildSteps(program) : []), [program]);
  const stepsRef = useRef<Step[]>([]);
  const cfgRef = useRef<AudioCfg | null>(null);
  stepsRef.current = steps;
  cfgRef.current = program?.audio ?? null;

  const idxRef = useRef(0);
  const elRef = useRef(0);
  const lastRef = useRef(0);
  const runRef = useRef(false);
  const fired = useRef(new Set<string>());
  const lastRem = useRef(-1);
  const wake = useRef<any>(null);

  useEffect(() => { setProgram(getProgram(id) ?? null); }, [id]);

  const repCue = (i: number, n: number, a: AudioCfg) => {
    if (a.repSound === "off") return;
    if (a.repSound === "beep") return beep(i === n ? "last" : "tick");
    speak(String(a.repDir === "up" ? i : n - i + 1), i === 1 && (a.announceName || a.startSound === "voice"));
  };

  const begin = (i: number) => {
    idxRef.current = i;
    elRef.current = 0;
    fired.current = new Set();
    lastRem.current = -1;
    setView({ idx: i, elapsed: 0 });
    const st = stepsRef.current[i];
    const a = cfgRef.current!;
    if (st.kind === "work") {
      if (a.startSound === "beep") beep("start");
      else if (a.startSound === "whistle") whistle();
      const words: string[] = [];
      if (a.announceName) words.push(st.label);
      if (a.startSound === "voice") words.push("Mulai");
      if (words.length) speak(words.join(", "), a.startSound === "beep" || a.startSound === "whistle");
    } else if (st.kind === "rest") {
      const words: string[] = [];
      if (a.announceSet && st.spoken) words.push(st.spoken);
      if (a.announceNext && st.next) words.push(`Gerakan selanjutnya, ${st.next}`);
      if (words.length) speak(["Istirahat", ...words].join(". "));
      else if (a.announceName) speak("Istirahat");
    } else if (a.announceNext && st.next) {
      speak(`Gerakan selanjutnya, ${st.next}`);
    }
  };

  const finish = () => {
    runRef.current = false;
    setRunning(false);
    setDone(true);
    const a = cfgRef.current!;
    if (a.repSound === "voice" || a.timeSound === "voice") speak("Selesai");
    else beep("end");
    wake.current?.release?.().catch(() => {});
  };

  const next = () => (idxRef.current + 1 >= stepsRef.current.length ? finish() : begin(idxRef.current + 1));

  const tick = () => {
    if (!runRef.current) return;
    const now = performance.now();
    elRef.current += now - lastRef.current;
    lastRef.current = now;
    const st = stepsRef.current[idxRef.current];
    const a = cfgRef.current;
    if (!st || !a) return;
    const total = stepDur(st) * 1000;
    const el = elRef.current;

    if (st.kind === "work" && st.mode === "reps") {
      const cur = Math.min(st.reps, Math.floor(el / (st.repGap * 1000)) + 1);
      for (let i = 1; i <= cur; i++) {
        const k = "r" + i;
        if (!fired.current.has(k)) { fired.current.add(k); repCue(i, st.reps, a); }
      }
    } else {
      const rem = Math.ceil((total - el) / 1000);
      const from = st.kind === "work" ? a.timeCountFrom : 3;
      if (rem !== lastRem.current) {
        lastRem.current = rem;
        if (rem >= 1 && rem <= from && a.timeSound !== "off") {
          if (a.timeSound === "voice") speak(String(rem));
          else beep(rem === 1 ? "last" : "warn");
        }
      }
      if (st.kind === "work" && a.halfway !== "off" && total >= 8000 && el >= total / 2 && !fired.current.has("half")) {
        fired.current.add("half");
        if (a.halfway === "voice") speak("Setengah");
        else beep("half");
      }
    }

    if (el >= total) { next(); return; }
    setView({ idx: idxRef.current, elapsed: el });
  };

  useEffect(() => {
    const t = setInterval(tick, 100);
    return () => { clearInterval(t); stopSpeech(); wake.current?.release?.().catch(() => {}); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const start = async () => {
    initAudio();
    setStarted(true);
    setDone(false);
    runRef.current = true;
    lastRef.current = performance.now();
    begin(0);
    setRunning(true);
    try { wake.current = await (navigator as any).wakeLock?.request("screen"); } catch {}
  };

  const toggle = () => {
    if (runRef.current) { runRef.current = false; setRunning(false); stopSpeech(); }
    else { lastRef.current = performance.now(); runRef.current = true; setRunning(true); }
  };

  const prev = () => (elRef.current > 2000 || idxRef.current === 0 ? begin(idxRef.current) : begin(idxRef.current - 1));

  if (program === undefined) return <Page><p className="text-sm text-mute">Memuat…</p></Page>;
  if (program === null || !steps.length)
    return <Page><p className="text-sm">Program tidak ditemukan. <Link className="underline" href="/">Kembali</Link></p></Page>;

  const st = steps[Math.min(view.idx, steps.length - 1)];
  const k = KIND[st.kind];
  const total = stepDur(st);
  const progress = Math.min(1, view.elapsed / 1000 / total);
  const repMode = st.kind === "work" && st.mode === "reps";
  const curRep = repMode ? Math.min(st.reps, Math.floor(view.elapsed / (st.repGap * 1000)) + 1) : 0;
  const shown = repMode ? (program.audio.repDir === "up" ? curRep : st.reps - curRep + 1) : fmt(Math.ceil(total - view.elapsed / 1000));
  const all = totalSeconds(steps);
  const before = steps.slice(0, view.idx).reduce((s, x) => s + stepDur(x), 0);
  const overall = Math.min(1, (before + view.elapsed / 1000) / all);

  const R = 120, C = 2 * Math.PI * R;

  if (!started)
    return (
      <Page>
        <div className="flex min-h-[70dvh] flex-col items-center justify-center text-center">
          <h1 className="text-xl font-semibold">{program.name}</h1>
          <p className="mb-6 mt-1 text-sm text-mute">{steps.filter((s) => s.kind === "work").length} langkah gerak · ±{Math.round(all / 60)} mnt</p>
          <button className="btn-primary !px-10 !py-3 text-base" onClick={start}>Mulai ▶</button>
          <Link href="/" className="btn-ghost mt-3">Batal</Link>
        </div>
      </Page>
    );

  if (done)
    return (
      <Page>
        <div className="flex min-h-[70dvh] flex-col items-center justify-center text-center">
          <div className="mb-3 text-5xl">✓</div>
          <h1 className="text-xl font-semibold">Selesai</h1>
          <p className="mb-6 mt-1 text-sm text-mute">{program.name}</p>
          <button className="btn-primary" onClick={start}>Ulangi</button>
          <Link href="/" className="btn-ghost mt-2">Ke beranda</Link>
        </div>
      </Page>
    );

  return (
    <Page>
      <div className="mb-4 h-1.5 overflow-hidden rounded-full bg-line">
        <div className="h-full bg-sage transition-[width]" style={{ width: `${overall * 100}%` }} />
      </div>

      <div className={`rounded-3xl ${k.bg} px-4 py-8 text-center`}>
        <p className="text-xs uppercase tracking-widest text-mute">{k.text}{st.sub ? ` · ${st.sub}` : ""}</p>
        <h1 className="mt-1 text-2xl font-semibold">{st.label}</h1>

        <div className="relative mx-auto my-6 h-64 w-64">
          <svg viewBox="0 0 280 280" className="h-full w-full -rotate-90">
            <circle cx="140" cy="140" r={R} fill="none" stroke="white" strokeWidth="12" />
            <circle
              cx="140" cy="140" r={R} fill="none" stroke={k.ring} strokeWidth="12" strokeLinecap="round"
              strokeDasharray={C} strokeDashoffset={C * (1 - progress)}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-7xl font-semibold tabular-nums">{shown}</span>
            {repMode && <span className="text-sm text-mute">dari {st.reps} reps</span>}
            {!repMode && <span className="text-sm text-mute">detik</span>}
          </div>
        </div>

        {st.next && <p className="text-sm text-mute">Berikutnya: <span className="text-ink">{st.next}</span></p>}
      </div>

      <div className="mt-5 grid grid-cols-4 gap-2">
        <button className="btn-soft" onClick={prev} aria-label="Sebelumnya">⏮</button>
        <button className="btn-primary col-span-2" onClick={toggle}>{running ? "Jeda" : "Lanjut"}</button>
        <button className="btn-soft" onClick={next} aria-label="Lewati">⏭</button>
      </div>
      <button className="btn-ghost mt-2 w-full" onClick={() => { stopSpeech(); router.push("/"); }}>Akhiri</button>
    </Page>
  );
}

export default function RunPage() {
  return <Suspense fallback={null}><Runner /></Suspense>;
}
