"use client";
import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors, DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext, arrayMove, sortableKeyboardCoordinates, verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import ExerciseCard from "@/components/ExerciseCard";
import { NumField, Page, SelectField } from "@/components/ui";
import { defaultExercise, getProgram, uid, upsert } from "@/lib/storage";
import { AudioCfg, Exercise, Program, Sound, StartSound } from "@/lib/types";

const START: { v: StartSound; t: string }[] = [
  { v: "off", t: "Mati" },
  { v: "beep", t: "Beep" },
  { v: "voice", t: "Suara \"Mulai\"" },
  { v: "whistle", t: "Peluit" },
];

const SOUND: { v: Sound; t: string }[] = [
  { v: "off", t: "Mati" },
  { v: "beep", t: "Beep" },
  { v: "voice", t: "Suara manusia" },
];

function Editor() {
  const id = useSearchParams().get("id") || "";
  const [p, setP] = useState<Program | null | undefined>(undefined);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  useEffect(() => { setP(getProgram(id) ?? null); }, [id]);
  useEffect(() => { if (p) upsert(p); }, [p]);

  if (p === undefined) return <Page><p className="text-sm text-mute">Memuat…</p></Page>;
  if (p === null) return <Page><p className="text-sm">Program tidak ditemukan. <Link className="underline" href="/">Kembali</Link></p></Page>;

  const set = (patch: Partial<Program>) => setP({ ...p, ...patch });
  const setEx = (exId: string, patch: Partial<Exercise>) =>
    set({ exercises: p.exercises.map((e) => (e.id === exId ? { ...e, ...patch } : e)) });
  const setAudio = (patch: Partial<AudioCfg>) => set({ audio: { ...p.audio, ...patch } });

  const onDragEnd = (e: DragEndEvent) => {
    if (!e.over || e.active.id === e.over.id) return;
    const from = p.exercises.findIndex((x) => x.id === e.active.id);
    const to = p.exercises.findIndex((x) => x.id === e.over!.id);
    set({ exercises: arrayMove(p.exercises, from, to) });
  };

  const circuit = p.type === "circuit";

  return (
    <Page>
      <div className="mb-4 flex items-center justify-between">
        <Link href="/" className="btn-ghost !px-2">← Kembali</Link>
        <Link
          href={`/run?id=${p.id}`}
          className={`btn-primary ${p.exercises.length ? "" : "pointer-events-none opacity-40"}`}
        >
          Mulai ▶
        </Link>
      </div>

      <div className="card mb-4 space-y-3">
        <label className="block">
          <span className="label">Nama program · {circuit ? "Circuit" : "Tradisional"}</span>
          <input className="input !text-base font-medium" value={p.name} onChange={(e) => set({ name: e.target.value })} />
        </label>
        {circuit && (
          <div className="grid grid-cols-3 gap-3">
            <NumField label="Jumlah set" min={1} value={p.sets} onChange={(sets) => set({ sets })} />
            <NumField label="Rest gerakan" unit="dtk" value={p.restBetweenExercises} onChange={(restBetweenExercises) => set({ restBetweenExercises })} />
            <NumField label="Rest set" unit="dtk" value={p.restBetweenSets} onChange={(restBetweenSets) => set({ restBetweenSets })} />
          </div>
        )}
      </div>

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
        <SortableContext items={p.exercises.map((e) => e.id)} strategy={verticalListSortingStrategy}>
          <div className="space-y-3">
            {p.exercises.map((ex, i) => (
              <ExerciseCard
                key={ex.id}
                ex={ex}
                index={i}
                type={p.type}
                onChange={(patch) => setEx(ex.id, patch)}
                onDelete={() => set({ exercises: p.exercises.filter((x) => x.id !== ex.id) })}
                onDuplicate={() => {
                  const arr = [...p.exercises];
                  arr.splice(i + 1, 0, { ...ex, id: uid() });
                  set({ exercises: arr });
                }}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>

      <button className="btn-soft mt-3 w-full" onClick={() => set({ exercises: [...p.exercises, defaultExercise()] })}>
        + Tambah gerakan
      </button>

      <details className="card mt-5">
        <summary className="cursor-pointer text-sm font-medium">Suara &amp; bunyi</summary>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <SelectField label="Hitungan repetisi" value={p.audio.repSound} options={SOUND} onChange={(repSound) => setAudio({ repSound })} />
          <SelectField label="Arah hitungan" value={p.audio.repDir} options={[{ v: "up", t: "Naik 1→N" }, { v: "down", t: "Turun N→1" }]} onChange={(repDir) => setAudio({ repDir })} />
          <SelectField label="Hitung mundur waktu" value={p.audio.timeSound} options={SOUND} onChange={(timeSound) => setAudio({ timeSound })} />
          <NumField label="Mulai bunyi di sisa" unit="dtk" value={p.audio.timeCountFrom} onChange={(timeCountFrom) => setAudio({ timeCountFrom })} />
          <SelectField label="Tanda setengah jalan" value={p.audio.halfway} options={SOUND} onChange={(halfway) => setAudio({ halfway })} />
          <SelectField label="Bunyi mulai gerakan" value={p.audio.startSound} options={START} onChange={(startSound) => setAudio({ startSound })} />
          <div className="space-y-2 self-end pb-2 text-sm">
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={p.audio.announceName} onChange={(e) => setAudio({ announceName: e.target.checked })} />
              Sebut nama gerakan
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={p.audio.announceNext} onChange={(e) => setAudio({ announceNext: e.target.checked })} />
              Umumkan gerakan selanjutnya
            </label>
          </div>
        </div>
        <p className="mt-3 text-xs text-mute">Setengah jalan hanya untuk gerakan berbasis waktu ≥ 8 detik. Suara memakai bahasa Indonesia bawaan perangkat.</p>
      </details>
    </Page>
  );
}

export default function EditPage() {
  return <Suspense fallback={null}><Editor /></Suspense>;
}
