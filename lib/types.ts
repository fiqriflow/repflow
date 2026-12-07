export type Mode = "reps" | "time";
export type Sound = "off" | "beep" | "voice";
export type StartSound = "off" | "beep" | "voice" | "whistle";
export type ProgramType = "traditional" | "circuit";

export interface Exercise {
  id: string;
  name: string;
  mode: Mode;
  reps: number; // jumlah repetisi (mode reps)
  repGap: number; // detik per repetisi (mode reps)
  duration: number; // detik (mode time)
  repeat: number; // jumlah set gerakan (tradisional)
  rest: number; // detik rest setelah tiap set (tradisional)
}

export interface AudioCfg {
  repSound: Sound; // suara tiap hitungan repetisi
  repDir: "up" | "down"; // naik 1..N atau turun N..1
  timeSound: Sound; // suara hitung mundur waktu
  timeCountFrom: number; // mulai bunyi di detik ke-N tersisa (0 = mati)
  halfway: Sound; // pemberitahuan setengah jalan
  announceName: boolean; // sebut nama gerakan (suara)
  announceSet: boolean; // sebut "Set ke N selesai" saat rest
  announceNext: boolean; // umumkan "gerakan selanjutnya" saat rest/bersiap
  startSound: StartSound; // bunyi tanda mulai gerakan
}

export interface Program {
  id: string;
  name: string;
  type: ProgramType;
  sets: number; // circuit: jumlah putaran
  restBetweenExercises: number; // circuit
  restBetweenSets: number; // circuit
  exercises: Exercise[];
  audio: AudioCfg;
  createdAt: number;
  updatedAt: number;
}
