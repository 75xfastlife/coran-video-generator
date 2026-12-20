/**
 * Vérifie la disponibilité réelle des fichiers audio EveryAyah
 * pour chaque récitateur (teste le verset 1:1).
 * Usage : npx tsx src/check-availability.ts
 */
import { RECITERS, getAyahAudioUrl } from "./catalog";

async function checkReciter(reciter: (typeof RECITERS)[0]): Promise<boolean> {
  const url = getAyahAudioUrl(reciter, 1, 1);
  try {
    const res = await fetch(url, { method: "HEAD" });
    return res.ok && (res.headers.get("content-type")?.includes("audio") ?? false);
  } catch {
    return false;
  }
}

async function main() {
  console.log("Vérification de la disponibilité des récitateurs EveryAyah...\n");

  const results: { id: string; name: string; ok: boolean; url: string }[] = [];

  for (const r of RECITERS) {
    process.stdout.write(`  ${r.name.padEnd(45)} `);
    const ok = await checkReciter(r);
    results.push({ id: r.id, name: r.name, ok, url: getAyahAudioUrl(r, 1, 1) });
    console.log(ok ? "✅ OK" : "❌ INDISPONIBLE");
  }

  const available = results.filter((r) => r.ok);
  const unavailable = results.filter((r) => !r.ok);

  console.log(`\n--- Résumé ---`);
  console.log(`Disponibles   : ${available.length}/${results.length}`);
  console.log(`Indisponibles : ${unavailable.length}`);

  if (unavailable.length > 0) {
    console.log("\nRécitateurs à corriger ou retirer :");
    unavailable.forEach((r) => console.log(`  - ${r.id} (${r.name})`));
  }
}

main().catch(console.error);
