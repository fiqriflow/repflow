let ctx: AudioContext | null = null;

/** panggil dari gesture user (klik Mulai) agar audio diizinkan browser */
export function initAudio() {
  if (typeof window === "undefined") return;
  if (!ctx) {
    const AC = window.AudioContext || (window as any).webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === "suspended") ctx.resume();
}

function tone(freq: number, dur = 0.12, vol = 0.35, delay = 0) {
  if (!ctx) return;
  const t = ctx.currentTime + delay;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = "sine";
  o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(ctx.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}

export type Cue = "tick" | "warn" | "last" | "half" | "start" | "end";

export function beep(cue: Cue) {
  switch (cue) {
    case "tick": return tone(760, 0.08);
    case "warn": return tone(880, 0.12);
    case "last": return tone(1175, 0.35);
    case "half": tone(520, 0.1); return tone(520, 0.1, 0.35, 0.16);
    case "start": return tone(988, 0.22);
    case "end": tone(784, 0.15); tone(988, 0.15, 0.35, 0.18); return tone(1319, 0.4, 0.35, 0.36);
  }
}

export function whistle() {
  if (!ctx) return;
  const t = ctx.currentTime;
  const o = ctx.createOscillator();
  const lfo = ctx.createOscillator();
  const lg = ctx.createGain();
  const g = ctx.createGain();
  o.type = "sine";
  o.frequency.setValueAtTime(2400, t);
  o.frequency.linearRampToValueAtTime(2900, t + 0.08);
  lfo.frequency.value = 32;
  lg.gain.value = 120;
  lfo.connect(lg).connect(o.frequency);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.4, t + 0.03);
  g.gain.setValueAtTime(0.4, t + 0.45);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
  o.connect(g).connect(ctx.destination);
  o.start(t); lfo.start(t);
  o.stop(t + 0.65); lfo.stop(t + 0.65);
}

export function speak(text: string, queue = false) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  if (!queue) window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "id-ID";
  u.rate = 1.15;
  window.speechSynthesis.speak(u);
}

export const stopSpeech = () => {
  if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
};
