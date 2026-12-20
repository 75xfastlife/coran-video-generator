/**
 * Moteur de rendu vidéo avec FFmpeg.
 * Mode minimaliste noir (référence utilisateur) :
 * - Fond #000000
 * - Texte arabe blanc centré
 * - Traduction française blanche centrée en dessous
 * - Aucun logo / watermark / UI
 */

import { spawn } from "child_process";
import * as fs from "fs/promises";
import * as path from "path";
import type { Timeline, RenderOptions, VerseSegment } from "./types";

function runFfmpeg(args: string[]): Promise<void> {
  return new Promise((resolve, reject) => {
    const proc = spawn("ffmpeg", ["-y", ...args], {
      stdio: ["ignore", "pipe", "pipe"],
    });
    let stderr = "";
    proc.stderr.on("data", (d) => (stderr += d.toString()));
    proc.on("close", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`FFmpeg exit ${code}: ${stderr.slice(-2000)}`));
    });
  });
}

/** Échappe le texte pour les filtres FFmpeg drawtext */
function escapeDrawtext(text: string): string {
  return text
    .replace(/\\/g, "\\\\")
    .replace(/:/g, "\\:")
    .replace(/'/g, "\\'")
    .replace(/%/g, "\\%")
    .replace(/\n/g, "\\n");
}

/**
 * Génère un fichier ASS (Advanced SubStation Alpha) pour un rendu texte de qualité.
 * Meilleure gestion du RTL arabe que drawtext seul.
 */
function buildAssSubtitles(
  verses: VerseSegment[],
  options: RenderOptions
): string {
  const { width, height, arabicFontSize, frenchFontSize, spacing } = options;
  // Position verticale centrée
  const centerY = Math.round(height / 2 + (options.verticalOffset / 100) * height);
  const arabicY = centerY - Math.round(spacing / 2) - Math.round(arabicFontSize / 2);
  const frenchY = centerY + Math.round(spacing / 2) + Math.round(frenchFontSize / 2);

  const header = `[Script Info]
Title: Coran Video
ScriptType: v4.00+
PlayResX: ${width}
PlayResY: ${height}
WrapStyle: 1

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Arabic,Amiri Quran,${arabicFontSize},&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,0,0,5,40,40,0,1
Style: French,Georgia,${frenchFontSize},&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,0,0,5,40,40,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
`;

  function msToAss(ms: number): string {
    const h = Math.floor(ms / 3600000);
    const m = Math.floor((ms % 3600000) / 60000);
    const s = Math.floor((ms % 60000) / 1000);
    const cs = Math.floor((ms % 1000) / 10);
    return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}.${String(cs).padStart(2, "0")}`;
  }

  const events: string[] = [];
  for (const v of verses) {
    const start = msToAss(v.startMs);
    const end = msToAss(v.endMs);
    // Alignment 5 = center middle. On ajuste via \pos si besoin.
    // Pour simplicité on utilise MarginV et Alignment.
    const arabicText = v.arabic.replace(/\n/g, "\\N");
    const frenchText = v.french.replace(/\n/g, "\\N");

    events.push(
      `Dialogue: 0,${start},${end},Arabic,,0,0,${height - arabicY},,${arabicText}`
    );
    events.push(
      `Dialogue: 0,${start},${end},French,,0,0,${height - frenchY},,${frenchText}`
    );
  }

  return header + events.join("\n");
}

/**
 * Télécharge les fichiers audio et les concatène.
 */
export async function downloadAndConcatAudio(
  timeline: Timeline,
  workDir: string
): Promise<string> {
  await fs.mkdir(workDir, { recursive: true });
  const listFile = path.join(workDir, "concat.txt");
  const lines: string[] = [];

  for (let i = 0; i < timeline.verses.length; i++) {
    const v = timeline.verses[i];
    const localPath = path.join(workDir, `ayah_${String(v.ayah).padStart(3, "0")}.mp3`);
    const res = await fetch(v.audioUrl);
    if (!res.ok) throw new Error(`Téléchargement audio échoué : ${v.audioUrl}`);
    const buf = Buffer.from(await res.arrayBuffer());
    await fs.writeFile(localPath, buf);
    lines.push(`file '${localPath.replace(/'/g, "'\\''")}'`);
  }

  await fs.writeFile(listFile, lines.join("\n"));
  const outputAudio = path.join(workDir, "full_audio.m4a");

  await runFfmpeg([
    "-f", "concat",
    "-safe", "0",
    "-i", listFile,
    "-c:a", "aac",
    "-b:a", "192k",
    outputAudio,
  ]);

  return outputAudio;
}

/**
 * Rendu principal : vidéo noire + sous-titres ASS + audio.
 */
export async function renderVideo(
  timeline: Timeline,
  options: RenderOptions,
  workDir: string,
  outputPath: string
): Promise<string> {
  await fs.mkdir(workDir, { recursive: true });

  // 1. Audio concaténé
  const audioPath = await downloadAndConcatAudio(timeline, workDir);

  // 2. Fichier ASS
  const assContent = buildAssSubtitles(timeline.verses, options);
  const assPath = path.join(workDir, "subtitles.ass");
  await fs.writeFile(assPath, assContent, "utf-8");

  // 3. Génération vidéo
  // Fond noir + sous-titres + audio
  const durationSec = (timeline.totalDurationMs / 1000).toFixed(3);

  const args = [
    "-f", "lavfi",
    "-i", `color=c=${options.backgroundColor}:s=${options.width}x${options.height}:d=${durationSec}:r=${options.fps}`,
    "-i", audioPath,
    "-vf", `ass=${assPath}`,
    "-c:v", "libx264",
    "-preset", "medium",
    "-crf", "20",
    "-pix_fmt", "yuv420p",
    "-c:a", "aac",
    "-b:a", "192k",
    "-shortest",
    "-movflags", "+faststart",
    outputPath,
  ];

  await runFfmpeg(args);
  return outputPath;
}

/**
 * Version simplifiée pour tests rapides (un seul verset).
 */
export async function renderSingleAyahTest(
  arabic: string,
  french: string,
  audioUrl: string,
  outputPath: string,
  width = 1080,
  height = 1920
): Promise<void> {
  const workDir = path.dirname(outputPath) + "/tmp_test";
  await fs.mkdir(workDir, { recursive: true });

  const audioLocal = path.join(workDir, "audio.mp3");
  const res = await fetch(audioUrl);
  await fs.writeFile(audioLocal, Buffer.from(await res.arrayBuffer()));

  // Durée
  const { parseFile } = await import("music-metadata");
  const meta = await parseFile(audioLocal);
  const duration = meta.format.duration || 5;

  const ass = `[Script Info]
PlayResX: ${width}
PlayResY: ${height}

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, OutlineColour, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Arabic,Amiri Quran,56,&H00FFFFFF,&H00000000,1,0,0,5,50,50,0,1
Style: French,Georgia,32,&H00FFFFFF,&H00000000,1,0,0,5,50,50,0,1

[Events]
Format: Layer, Start, End, Style, Text
Dialogue: 0,0:00:00.00,0:00:${String(Math.ceil(duration)).padStart(2,"0")}.00,Arabic,${arabic}
Dialogue: 0,0:00:00.00,0:00:${String(Math.ceil(duration)).padStart(2,"0")}.00,French,${french}
`;

  const assPath = path.join(workDir, "sub.ass");
  await fs.writeFile(assPath, ass);

  await runFfmpeg([
    "-f", "lavfi",
    "-i", `color=c=black:s=${width}x${height}:d=${duration}:r=30`,
    "-i", audioLocal,
    "-vf", `ass=${assPath}`,
    "-c:v", "libx264",
    "-preset", "fast",
    "-crf", "23",
    "-pix_fmt", "yuv420p",
    "-c:a", "aac",
    "-shortest",
    "-movflags", "+faststart",
    outputPath,
  ]);
}
