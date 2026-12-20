export type VideoFormat = "16:9" | "9:16" | "1:1";

export interface VerseSegment {
  ayah: number;
  arabic: string;
  french: string;
  audioUrl: string;
  startMs: number;
  endMs: number;
  durationMs: number;
}

export interface Timeline {
  verses: VerseSegment[];
  totalDurationMs: number;
  audioFiles: string[]; // chemins locaux après téléchargement
}

export interface RenderOptions {
  format: VideoFormat;
  width: number;
  height: number;
  fps: number;
  mode: "minimal-black" | "landscape";
  backgroundColor: string; // #000000 par défaut
  backgroundImagePath?: string;
  arabicFontSize: number;
  frenchFontSize: number;
  verticalOffset: number; // % from center
  spacing: number; // px between arabic and french
  transitionMs: number;
}

export interface GenerationJob {
  id: string;
  surah: number;
  fromAyah: number;
  toAyah: number;
  reciterId: string;
  translation: string;
  options: RenderOptions;
  status: "queued" | "fetching" | "syncing" | "composing" | "encoding" | "done" | "error";
  progress: number; // 0-100
  message?: string;
  outputPath?: string;
  error?: string;
  createdAt: string;
  updatedAt: string;
}

export const FORMAT_DIMENSIONS: Record<
  VideoFormat,
  { width: number; height: number }
> = {
  "16:9": { width: 1920, height: 1080 },
  "9:16": { width: 1080, height: 1920 },
  "1:1": { width: 1080, height: 1080 },
};

export const DEFAULT_RENDER_OPTIONS: RenderOptions = {
  format: "9:16",
  width: 1080,
  height: 1920,
  fps: 30,
  mode: "minimal-black",
  backgroundColor: "#000000",
  arabicFontSize: 64,
  frenchFontSize: 36,
  verticalOffset: 0,
  spacing: 40,
  transitionMs: 300,
};
