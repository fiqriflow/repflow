"use client";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Exercise, ProgramType } from "@/lib/types";
import { NumField, Seg } from "./ui";

export default function ExerciseCard({
  ex, index, type, onChange, onDelete, onDuplicate,
}: {
  ex: Exercise; index: number; type: ProgramType;
  onChange: (patch: Partial<Exercise>) => void;
  onDelete: () => void; onDuplicate: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: ex.id });
  const style = { transform: CSS.Transform.toString(transform), transition, zIndex: isDragging ? 10 : undefined };

  return (
    <div ref={setNodeRef} style={style} className={`card ${isDragging ? "shadow-lg ring-2 ring-sage/40" : ""}`}>
      <div className="mb-3 flex items-center gap-2">
        <button
          type="button"
          aria-label="Geser urutan"
          className="cursor-grab select-none rounded-lg px-2 py-2 text-lg leading-none text-mute hover:bg-black/5"
          style={{ touchAction: "none" }}
          {...attributes}
          {...listeners}
        >
          ⠿
        </button>
        <span className="text-xs text-mute">{index + 1}</span>
        <input
          className="input"
          placeholder="Nama gerakan (mis. Push up)"
          value={ex.name}
          onChange={(e) => onChange({ name: e.target.value })}
        />
      </div>

      <Seg
        value={ex.mode}
        onChange={(mode) => onChange({ mode })}
        options={[{ v: "reps", t: "Repetisi" }, { v: "time", t: "Waktu" }]}
      />

      <div className="mt-3 grid grid-cols-2 gap-3">
        {ex.mode === "reps" ? (
          <>
            <NumField label="Jumlah reps" min={1} value={ex.reps} onChange={(reps) => onChange({ reps })} />
            <NumField label="Jeda antar rep" unit="dtk" min={0.5} step={0.5} value={ex.repGap} onChange={(repGap) => onChange({ repGap })} />
          </>
        ) : (
          <NumField label="Durasi" unit="dtk" min={1} value={ex.duration} onChange={(duration) => onChange({ duration })} />
        )}
        {type === "traditional" && (
          <>
            <NumField label="Repeat (set)" min={1} value={ex.repeat} onChange={(repeat) => onChange({ repeat })} />
            <NumField label="Rest tiap set" unit="dtk" value={ex.rest} onChange={(rest) => onChange({ rest })} />
          </>
        )}
      </div>

      <div className="mt-3 flex justify-end gap-1">
        <button className="btn-ghost !py-1.5 !text-xs" onClick={onDuplicate}>Duplikat</button>
        <button className="btn-danger !py-1.5 !text-xs" onClick={onDelete}>Hapus</button>
      </div>
    </div>
  );
}
