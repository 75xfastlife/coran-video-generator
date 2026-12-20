/**
 * Backend API – Coran Video Generator
 * Endpoints :
 *   POST /api/generate     → crée une tâche de génération
 *   GET  /api/jobs/:id     → statut + progression
 *   GET  /api/download/:id → télécharge le MP4
 *   GET  /api/health
 */

import Fastify from "fastify";
import cors from "@fastify/cors";
import rateLimit from "@fastify/rate-limit";
import { v4 as uuidv4 } from "uuid";
import * as path from "path";
import * as fs from "fs/promises";
import { spawn, execFileSync } from "child_process";
import { getAyahAudioUrl, getReciterById } from "../../../packages/reciters/src/catalog";
import { getVerseRange } from "../../../packages/quran-data/src/client";

const PORT = Number(process.env.PORT) || 4000;
const STORAGE = process.env.STORAGE_LOCAL_PATH || path.join(__dirname, "../../../storage");
const RATE_LIMIT = Number(process.env.RATE_LIMIT_GENERATIONS_PER_HOUR) || 5;

interface Job {
  id: string;
  status: "queued" | "fetching" | "syncing" | "composing" | "encoding" | "done" | "error";
  progress: number;
  message: string;
  error?: string;
  outputPath?: string;
  downloadUrl?: string;
  params: any;
  createdAt: string;
  updatedAt: string;
}

const jobs = new Map<string, Job>();

function updateJob(id: string, patch: Partial<Job>) {
  const j = jobs.get(id);
  if (!j) return;
  Object.assign(j, patch, { updatedAt: new Date().toISOString() });
}

function runFfmpeg(args: string[]): Promise<void> {
  return new Promise((resolve, reject) => {
    const p = spawn("ffmpeg", ["-y", ...args], { stdio: ["ignore", "pipe", "pipe"] });
    let err = "";
    p.stderr.on("data", (d) => (err += d.toString()));
    p.on("close", (code) =>
      code === 0 ? resolve() : reject(new Error(err.slice(-2000)))
    );
  });
}

function getDuration(filePath: string): number {
  const out = execFileSync(
    "ffprobe",
    ["-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", filePath],
    { encoding: "utf-8" }
  );
  return parseFloat(out.trim()) || 5;
}

async function processJob(jobId: string) {
  const job = jobs.get(jobId);
  if (!job) return;

  const { surah, fromAyah, toAyah, reciterId, format, arabicFontSize, frenchFontSize } = job.params;
  const workDir = path.join(STORAGE, "jobs", jobId);
  await fs.mkdir(workDir, { recursive: true });

  try {
    // 1. Textes
    updateJob(jobId, { status: "fetching", progress: 10, message: "Récupération des textes..." });
    const verses = await getVerseRange(surah, fromAyah, toAyah);

    // 2. Audio
    updateJob(jobId, { status: "syncing", progress: 25, message: "Téléchargement et synchronisation audio..." });
    const reciter = getReciterById(reciterId);
    if (!reciter) throw new Error("Récitateur introuvable");

    const audioPaths: string[] = [];
    const segments: { start: number; end: number; arabic: string; french: string }[] = [];
    let current = 0;

    for (const v of verses) {
      const url = getAyahAudioUrl(reciter, surah, v.ayah);
      const local = path.join(workDir, `a${String(v.ayah).padStart(3, "0")}.mp3`);
      const buf = Buffer.from(await (await fetch(url)).arrayBuffer());
      await fs.writeFile(local, buf);
      const dur = getDuration(local);
      audioPaths.push(local);
      segments.push({
        start: current,
        end: current + dur,
        arabic: v.arabic,
        french: v.french,
      });
      current += dur;
    }

    // Concat audio
    updateJob(jobId, { progress: 45, message: "Assemblage audio..." });
    const listFile = path.join(workDir, "list.txt");
    await fs.writeFile(
      listFile,
      audioPaths.map((p) => `file '${p.replace(/'/g, "'\\''")}'`).join("\n")
    );
    const fullAudio = path.join(workDir, "audio.m4a");
    await runFfmpeg([
      "-f", "concat", "-safe", "0", "-i", listFile,
      "-c:a", "aac", "-b:a", "192k", fullAudio,
    ]);

    // 3. Sous-titres ASS
    updateJob(jobId, { status: "composing", progress: 60, message: "Composition visuelle..." });
    const dims =
      format === "16:9"
        ? { w: 1920, h: 1080 }
        : format === "1:1"
        ? { w: 1080, h: 1080 }
        : { w: 1080, h: 1920 };

    const arabicMV = Math.round(dims.h / 2 - 90);
    const frenchMV = Math.round(dims.h / 2 - 220);

    function toAssTime(sec: number) {
      const h = Math.floor(sec / 3600);
      const m = Math.floor((sec % 3600) / 60);
      const s = Math.floor(sec % 60);
      const cs = Math.floor((sec % 1) * 100);
      return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}.${String(cs).padStart(2, "0")}`;
    }

    let events = "";
    for (const seg of segments) {
      events += `Dialogue: 0,${toAssTime(seg.start)},${toAssTime(seg.end)},Arabic,,0,0,0,,${seg.arabic}\n`;
      events += `Dialogue: 0,${toAssTime(seg.start)},${toAssTime(seg.end)},French,,0,0,0,,${seg.french}\n`;
    }

    const ass = `[Script Info]
PlayResX: ${dims.w}
PlayResY: ${dims.h}
WrapStyle: 1

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Arabic,DejaVu Sans,${arabicFontSize || 56},&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,0,0,5,50,50,${arabicMV},1
Style: French,DejaVu Sans,${frenchFontSize || 32},&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,0,0,5,50,50,${frenchMV},1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
${events}`;

    const assPath = path.join(workDir, "sub.ass");
    await fs.writeFile(assPath, ass, "utf-8");

    // 4. Encode
    updateJob(jobId, { status: "encoding", progress: 75, message: "Encodage MP4..." });
    const outPath = path.join(workDir, "output.mp4");
    await runFfmpeg([
      "-f", "lavfi",
      "-i", `color=c=black:s=${dims.w}x${dims.h}:d=${current}:r=30`,
      "-i", fullAudio,
      "-vf", `ass=${assPath}`,
      "-c:v", "libx264",
      "-preset", "medium",
      "-crf", "20",
      "-pix_fmt", "yuv420p",
      "-c:a", "aac",
      "-b:a", "192k",
      "-shortest",
      "-movflags", "+faststart",
      outPath,
    ]);

    updateJob(jobId, {
      status: "done",
      progress: 100,
      message: "Vidéo prête",
      outputPath: outPath,
      downloadUrl: `/api/download/${jobId}`,
    });
  } catch (e: any) {
    console.error(`[job ${jobId}]`, e);
    updateJob(jobId, {
      status: "error",
      progress: 0,
      message: "Échec",
      error: e.message || "Erreur inconnue",
    });
  }
}

async function main() {
  const app = Fastify({ logger: true });

  await app.register(cors, { origin: true });
  await app.register(rateLimit, {
    max: RATE_LIMIT,
    timeWindow: "1 hour",
  });

  app.get("/api/health", async () => ({ ok: true, time: new Date().toISOString() }));

  app.post("/api/generate", async (req, reply) => {
    const body = req.body as any;
    if (!body?.surah || !body?.fromAyah || !body?.toAyah || !body?.reciterId) {
      return reply.status(400).send({ message: "Paramètres manquants" });
    }
    if (body.fromAyah > body.toAyah) {
      return reply.status(400).send({ message: "fromAyah doit être ≤ toAyah" });
    }

    const id = uuidv4();
    const job: Job = {
      id,
      status: "queued",
      progress: 0,
      message: "En file d'attente",
      params: body,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    jobs.set(id, job);

    // Traitement asynchrone (en prod → BullMQ)
    setImmediate(() => processJob(id));

    return { jobId: id };
  });

  app.get("/api/jobs/:id", async (req, reply) => {
    const { id } = req.params as { id: string };
    const job = jobs.get(id);
    if (!job) return reply.status(404).send({ message: "Tâche introuvable" });
    return {
      id: job.id,
      status: job.status,
      progress: job.progress,
      message: job.message,
      error: job.error,
      downloadUrl: job.downloadUrl,
    };
  });

  app.get("/api/download/:id", async (req, reply) => {
    const { id } = req.params as { id: string };
    const job = jobs.get(id);
    if (!job || job.status !== "done" || !job.outputPath) {
      return reply.status(404).send({ message: "Fichier non disponible" });
    }
    const buf = await fs.readFile(job.outputPath);
    return reply
      .header("Content-Type", "video/mp4")
      .header("Content-Disposition", `attachment; filename="coran_${id.slice(0, 8)}.mp4"`)
      .send(buf);
  });

  await app.listen({ port: PORT, host: "0.0.0.0" });
  console.log(`API Coran Video Generator écoute sur http://localhost:${PORT}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
