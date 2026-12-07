"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Page } from "@/components/ui";
import { buildSteps, fmtMin, totalSeconds } from "@/lib/plan";
import {
  downloadText, duplicate, exportJson, importJson, loadAll, newProgram, remove, upsert,
} from "@/lib/storage";
import { Program, ProgramType } from "@/lib/types";

export default function Home() {
  const router = useRouter();
  const [list, setList] = useState<Program[] | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const refresh = () => setList(loadAll());
  useEffect(refresh, []);

  const create = (t: ProgramType) => {
    const p = newProgram(t);
    upsert(p);
    router.push(`/edit?id=${p.id}`);
  };

  const onImport = async (f?: File) => {
    if (!f) return;
    try {
      const n = importJson(await f.text());
      alert(`${n} program berhasil diimpor`);
      refresh();
    } catch (e: any) {
      alert("Gagal impor: " + e.message);
    }
    if (fileRef.current) fileRef.current.value = "";
  };

  return (
    <Page>
      <header className="mb-5 flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Repflow</h1>
          <p className="text-sm text-mute">Timer set, reps &amp; circuit</p>
        </div>
        <div className="flex gap-1">
          <button className="btn-ghost !px-3" onClick={() => fileRef.current?.click()}>Impor</button>
          <button
            className="btn-ghost !px-3"
            disabled={!list?.length}
            onClick={() => list && downloadText("repflow-semua.json", exportJson(list))}
          >
            Ekspor
          </button>
          <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={(e) => onImport(e.target.files?.[0])} />
        </div>
      </header>

      <div className="mb-5 grid grid-cols-2 gap-2">
        <button className="btn-primary" onClick={() => create("traditional")}>+ Tradisional</button>
        <button className="btn-soft" onClick={() => create("circuit")}>+ Circuit</button>
      </div>

      {list && list.length === 0 && (
        <div className="card text-center text-sm text-mute">
          Belum ada program. Buat card tradisional atau circuit di atas.
        </div>
      )}

      <div className="space-y-3">
        {list?.map((p) => {
          const steps = buildSteps(p);
          return (
            <div key={p.id} className="card">
              <div className="mb-3 flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h2 className="truncate font-medium">{p.name || "Tanpa nama"}</h2>
                  <p className="text-xs text-mute">
                    {p.exercises.length} gerakan
                    {p.type === "circuit" ? ` · ${p.sets} putaran` : ""} · ±{fmtMin(totalSeconds(steps))}
                  </p>
                </div>
                <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs ${p.type === "circuit" ? "bg-sky-soft text-[#4E7391]" : "bg-peach-soft text-[#B9694A]"}`}>
                  {p.type === "circuit" ? "Circuit" : "Tradisional"}
                </span>
              </div>
              <div className="flex flex-wrap gap-1">
                <Link href={`/run?id=${p.id}`} className={`btn-primary !py-2 ${p.exercises.length ? "" : "pointer-events-none opacity-40"}`}>Mulai</Link>
                <Link href={`/edit?id=${p.id}`} className="btn-soft !py-2">Edit</Link>
                <button className="btn-ghost !py-2" onClick={() => { duplicate(p.id); refresh(); }}>Duplikat</button>
                <button className="btn-ghost !py-2" onClick={() => downloadText(`${(p.name || "program").replace(/\W+/g, "-")}.json`, exportJson([p]))}>Ekspor</button>
                <button className="btn-danger !py-2 ml-auto" onClick={() => { if (confirm(`Hapus "${p.name}"?`)) { remove(p.id); refresh(); } }}>Hapus</button>
              </div>
            </div>
          );
        })}
      </div>
    </Page>
  );
}
