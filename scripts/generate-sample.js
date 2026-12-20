/**
 * Script de test : génère une vidéo minimale pour le verset 1:1 (Al-Fatiha)
 * avec Mishary Alafasy, fond noir, texte blanc.
 *
 * Usage : node scripts/generate-sample.js
 * Prérequis : ffmpeg + ffprobe + node >= 20
 */

const { spawn, execFileSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const OUT_DIR = path.join(__dirname, "../storage/samples");
const WORK_DIR = path.join(OUT_DIR, "tmp");

function run(cmd, args) {
  return new Promise((resolve, reject) => {
    const p = spawn(cmd, args, { stdio: ["ignore", "pipe", "pipe"] });
    let err = "";
    p.stderr.on("data", (d) => (err += d.toString()));
    p.on("close", (code) =>
      code === 0 ? resolve() : reject(new Error(err.slice(-1500)))
    );
  });
}

function getDuration(filePath) {
  const out = execFileSync(
    "ffprobe",
    [
      "-v", "error",
      "-show_entries", "format=duration",
      "-of", "default=noprint_wrappers=1:nokey=1",
      filePath,
    ],
    { encoding: "utf-8" }
  );
  return parseFloat(out.trim()) || 5;
}

async function main() {
  console.log("=== Génération d'un échantillon Coran Video ===\n");

  fs.mkdirSync(WORK_DIR, { recursive: true });

  // 1. Récupérer texte
  console.log("1. Récupération des textes...");
  const arRes = await fetch(
    "https://api.alquran.cloud/v1/ayah/1:1/quran-uthmani"
  );
  const frRes = await fetch(
    "https://api.alquran.cloud/v1/ayah/1:1/fr.hamidullah"
  );
  const ar = (await arRes.json()).data.text;
  const fr = (await frRes.json()).data.text;
  console.log("   Arabe :", ar);
  console.log("   FR    :", fr);

  // 2. Audio
  console.log("\n2. Téléchargement audio (Alafasy)...");
  const audioUrl =
    "https://everyayah.com/data/Alafasy_128kbps/001001.mp3";
  const audioPath = path.join(WORK_DIR, "001001.mp3");
  const audioBuf = Buffer.from(await (await fetch(audioUrl)).arrayBuffer());
  fs.writeFileSync(audioPath, audioBuf);

  const duration = getDuration(audioPath);
  console.log(`   Durée : ${duration.toFixed(2)}s`);

  // 3. Sous-titres ASS (positionnement centré approximatif)
  console.log("\n3. Création des sous-titres...");
  const width = 1080;
  const height = 1920;
  // Alignment 5 = centre. MarginV contrôle la distance depuis le bas.
  // Pour centrer verticalement : MarginV ≈ height/2 - fontSize
  const arabicMarginV = Math.round(height / 2 - 80);
  const frenchMarginV = Math.round(height / 2 - 200);

  const ass = `[Script Info]
Title: Coran Sample
PlayResX: ${width}
PlayResY: ${height}
WrapStyle: 1

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Arabic,DejaVu Sans,58,&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,0,0,5,50,50,${arabicMarginV},1
Style: French,DejaVu Sans,34,&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,0,0,5,50,50,${frenchMarginV},1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
Dialogue: 0,0:00:00.00,0:00:${String(Math.ceil(duration)).padStart(2, "0")}.00,Arabic,,0,0,0,,${ar}
Dialogue: 0,0:00:00.00,0:00:${String(Math.ceil(duration)).padStart(2, "0")}.00,French,,0,0,0,,${fr}
`;
  const assPath = path.join(WORK_DIR, "sub.ass");
  fs.writeFileSync(assPath, ass, "utf-8");

  // 4. Rendu FFmpeg
  console.log("\n4. Encodage vidéo (fond noir minimaliste)...");
  const outPath = path.join(OUT_DIR, "fatiha_1_1_alafasy.mp4");

  await run("ffmpeg", [
    "-y",
    "-f", "lavfi",
    "-i", `color=c=black:s=${width}x${height}:d=${duration}:r=30`,
    "-i", audioPath,
    "-vf", `ass=${assPath}`,
    "-c:v", "libx264",
    "-preset", "fast",
    "-crf", "20",
    "-pix_fmt", "yuv420p",
    "-c:a", "aac",
    "-b:a", "192k",
    "-shortest",
    "-movflags", "+faststart",
    outPath,
  ]);

  const stats = fs.statSync(outPath);
  console.log(`\n✅ Vidéo générée : ${outPath}`);
  console.log(`   Taille : ${(stats.size / 1024).toFixed(1)} Ko`);
  console.log(`   Format : 1080×1920 (9:16) – fond #000000 – texte blanc`);
  console.log(`   Audio  : récitation réelle Mishary Alafasy`);
}

main().catch((e) => {
  console.error("\n❌ Erreur :", e.message);
  process.exit(1);
});
