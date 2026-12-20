/**
 * Construction de la timeline de synchronisation.
 * Méthode principale : durée réelle de chaque fichier MP3 (ffprobe / music-metadata).
 * Ne jamais inventer de timestamps.
 */

import { parseBuffer } from "music-metadata";
import { getAyahAudioUrl, getReciterById, type Reciter } from "@coran/reciters";
import { getVerseRange } from "@coran/quran-data";
import type { Timeline, VerseSegment } from "./types";

async function getMp3DurationMs(url: string): Promise<number> {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Impossible de télécharger l'audio : ${url} (${res.status})`);
  }
  const buffer = Buffer.from(await res.arrayBuffer());
  const metadata = await parseBuffer(buffer, { mimeType: "audio/mpeg" });
  const seconds = metadata.format.duration;
  if (!seconds || seconds <= 0) {
    throw new Error(`Durée invalide pour ${url}`);
  }
  return Math.round(seconds * 1000);
}

/**
 * Construit la timeline complète pour une plage de versets.
 */
export async function buildTimeline(
  surah: number,
  fromAyah: number,
  toAyah: number,
  reciterId: string
): Promise<Timeline> {
  const reciter = getReciterById(reciterId);
  if (!reciter) {
    throw new Error(`Récitateur inconnu : ${reciterId}`);
  }
  if (!reciter.available) {
    throw new Error(`Récitateur non disponible : ${reciter.name}`);
  }

  const versesText = await getVerseRange(surah, fromAyah, toAyah);
  const verses: VerseSegment[] = [];
  let currentMs = 0;
  const audioFiles: string[] = [];

  for (const v of versesText) {
    const audioUrl = getAyahAudioUrl(reciter, surah, v.ayah);
    const durationMs = await getMp3DurationMs(audioUrl);

    verses.push({
      ayah: v.ayah,
      arabic: v.arabic,
      french: v.french,
      audioUrl,
      startMs: currentMs,
      endMs: currentMs + durationMs,
      durationMs,
    });

    audioFiles.push(audioUrl);
    currentMs += durationMs;
  }

  return {
    verses,
    totalDurationMs: currentMs,
    audioFiles,
  };
}

/**
 * Version optimisée : télécharge les métadonnées en parallèle (par lots).
 */
export async function buildTimelineParallel(
  surah: number,
  fromAyah: number,
  toAyah: number,
  reciterId: string,
  concurrency = 4
): Promise<Timeline> {
  const reciter = getReciterById(reciterId);
  if (!reciter || !reciter.available) {
    throw new Error(`Récitateur invalide ou indisponible : ${reciterId}`);
  }

  const versesText = await getVerseRange(surah, fromAyah, toAyah);
  const results: VerseSegment[] = new Array(versesText.length);

  // Traitement par lots pour éviter de saturer le réseau
  for (let i = 0; i < versesText.length; i += concurrency) {
    const batch = versesText.slice(i, i + concurrency);
    await Promise.all(
      batch.map(async (v, batchIdx) => {
        const idx = i + batchIdx;
        const audioUrl = getAyahAudioUrl(reciter, surah, v.ayah);
        const durationMs = await getMp3DurationMs(audioUrl);
        results[idx] = {
          ayah: v.ayah,
          arabic: v.arabic,
          french: v.french,
          audioUrl,
          startMs: 0, // sera recalculé
          endMs: 0,
          durationMs,
        };
      })
    );
  }

  // Calcul des offsets cumulés
  let currentMs = 0;
  for (const seg of results) {
    seg.startMs = currentMs;
    seg.endMs = currentMs + seg.durationMs;
    currentMs += seg.durationMs;
  }

  return {
    verses: results,
    totalDurationMs: currentMs,
    audioFiles: results.map((r) => r.audioUrl),
  };
}
