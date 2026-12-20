"use client";

import { useState, useEffect, useCallback } from "react";
import { RECITERS, getAyahAudioUrl, type Reciter } from "@coran/reciters";
import { SURAH_NAMES_FR } from "@coran/quran-data";

type Step = 1 | 2 | 3 | 4 | 5 | 6 | 7;

interface GeneratorState {
  surah: number;
  fromAyah: number;
  toAyah: number;
  reciterId: string;
  translation: string;
  format: "16:9" | "9:16" | "1:1";
  mode: "minimal-black" | "landscape";
  arabicFontSize: number;
  frenchFontSize: number;
}

const DEFAULT: GeneratorState = {
  surah: 1,
  fromAyah: 1,
  toAyah: 7,
  reciterId: "alafasy",
  translation: "fr.hamidullah",
  format: "9:16",
  mode: "minimal-black",
  arabicFontSize: 58,
  frenchFontSize: 34,
};

// Métadonnées sourates (nombre de versets) – source AlQuran.cloud
const SURAH_AYAH_COUNTS: Record<number, number> = {
  1: 7, 2: 286, 3: 200, 4: 176, 5: 120, 6: 165, 7: 206, 8: 75, 9: 129,
  10: 109, 11: 123, 12: 111, 13: 43, 14: 52, 15: 99, 16: 128, 17: 111,
  18: 110, 19: 98, 20: 135, 21: 112, 22: 78, 23: 118, 24: 64, 25: 77,
  26: 227, 27: 93, 28: 88, 29: 69, 30: 60, 31: 34, 32: 30, 33: 73,
  34: 54, 35: 45, 36: 83, 37: 182, 38: 88, 39: 75, 40: 85, 41: 54,
  42: 53, 43: 89, 44: 59, 45: 37, 46: 35, 47: 38, 48: 29, 49: 18,
  50: 45, 51: 60, 52: 49, 53: 62, 54: 55, 55: 78, 56: 96, 57: 29,
  58: 22, 59: 24, 60: 13, 61: 14, 62: 11, 63: 11, 64: 18, 65: 12,
  66: 12, 67: 30, 68: 52, 69: 52, 70: 44, 71: 28, 72: 28, 73: 20,
  74: 56, 75: 40, 76: 31, 77: 50, 78: 40, 79: 46, 80: 42, 81: 29,
  82: 19, 83: 36, 84: 25, 85: 22, 86: 17, 87: 19, 88: 26, 89: 30,
  90: 20, 91: 15, 92: 21, 93: 11, 94: 8, 95: 8, 96: 19, 97: 5,
  98: 8, 99: 8, 100: 11, 101: 11, 102: 8, 103: 3, 104: 9, 105: 5,
  106: 4, 107: 7, 108: 3, 109: 6, 110: 3, 111: 5, 112: 4, 113: 5, 114: 6,
};

export default function GenerateurPage() {
  const [step, setStep] = useState<Step>(1);
  const [state, setState] = useState<GeneratorState>(DEFAULT);
  const [surahSearch, setSurahSearch] = useState("");
  const [reciterSearch, setReciterSearch] = useState("");
  const [previewArabic, setPreviewArabic] = useState("");
  const [previewFrench, setPreviewFrench] = useState("");
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [audioEl, setAudioEl] = useState<HTMLAudioElement | null>(null);
  const [jobId, setJobId] = useState<string | null>(null);
  const [jobProgress, setJobProgress] = useState(0);
  const [jobStatus, setJobStatus] = useState<string>("");
  const [jobError, setJobError] = useState<string | null>(null);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);

  const maxAyah = SURAH_AYAH_COUNTS[state.surah] || 1;

  // Charger aperçu texte
  useEffect(() => {
    if (step < 5) return;
    let cancelled = false;
    (async () => {
      try {
        const [arRes, frRes] = await Promise.all([
          fetch(`https://api.alquran.cloud/v1/ayah/${state.surah}:${state.fromAyah}/quran-uthmani`),
          fetch(`https://api.alquran.cloud/v1/ayah/${state.surah}:${state.fromAyah}/fr.hamidullah`),
        ]);
        const ar = await arRes.json();
        const fr = await frRes.json();
        if (!cancelled) {
          setPreviewArabic(ar.data?.text || "");
          setPreviewFrench(fr.data?.text || "");
        }
      } catch {
        // ignore
      }
    })();
    return () => { cancelled = true; };
  }, [step, state.surah, state.fromAyah]);

  const filteredSurahs = Object.entries(SURAH_NAMES_FR).filter(([num, name]) => {
    const q = surahSearch.toLowerCase();
    return num.includes(q) || name.toLowerCase().includes(q);
  });

  const filteredReciters = RECITERS.filter((r) =>
    r.available &&
    (r.name.toLowerCase().includes(reciterSearch.toLowerCase()) ||
      r.id.includes(reciterSearch.toLowerCase()))
  ).sort((a, b) => a.priority - b.priority);

  const playSample = useCallback((reciter: Reciter) => {
    if (audioEl) {
      audioEl.pause();
    }
    const url = getAyahAudioUrl(reciter, 1, 1);
    const a = new Audio(url);
    a.play().catch(() => {});
    setAudioEl(a);
    setAudioPlaying(true);
    a.onended = () => setAudioPlaying(false);
  }, [audioEl]);

  const startGeneration = async () => {
    setJobError(null);
    setDownloadUrl(null);
    setJobProgress(5);
    setJobStatus("Création de la tâche...");

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
      const res = await fetch(`${apiUrl}/api/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          surah: state.surah,
          fromAyah: state.fromAyah,
          toAyah: state.toAyah,
          reciterId: state.reciterId,
          translation: state.translation,
          format: state.format,
          mode: state.mode,
          arabicFontSize: state.arabicFontSize,
          frenchFontSize: state.frenchFontSize,
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || `Erreur ${res.status}`);
      }

      const data = await res.json();
      setJobId(data.jobId);
      setJobStatus("Tâche créée – synchronisation en cours...");
      setJobProgress(15);

      // Polling
      const poll = setInterval(async () => {
        try {
          const st = await fetch(`${apiUrl}/api/jobs/${data.jobId}`);
          if (!st.ok) return;
          const job = await st.json();
          setJobProgress(job.progress || 0);
          setJobStatus(job.message || job.status);

          if (job.status === "done") {
            clearInterval(poll);
            setDownloadUrl(job.downloadUrl || `${apiUrl}/api/download/${data.jobId}`);
            setJobProgress(100);
            setJobStatus("Vidéo prête !");
          }
          if (job.status === "error") {
            clearInterval(poll);
            setJobError(job.error || "Erreur inconnue");
          }
        } catch {
          // ignore transient
        }
      }, 2000);
    } catch (e: any) {
      setJobError(e.message || "Impossible de contacter le serveur de génération");
      setJobProgress(0);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold text-coran-dark mb-2">Générateur de vidéos</h1>
      <p className="text-coran-text/70 mb-8">
        Suivez les étapes pour créer votre vidéo coranique.
      </p>

      {/* Stepper */}
      <div className="flex flex-wrap gap-2 mb-10">
        {[1, 2, 3, 4, 5, 6, 7].map((s) => (
          <button
            key={s}
            onClick={() => setStep(s as Step)}
            className={`px-3 py-1.5 rounded-full text-sm font-medium transition ${
              step === s
                ? "bg-coran-dark text-white"
                : step > s
                ? "bg-coran-mid text-coran-dark"
                : "bg-gray-100 text-gray-500"
            }`}
          >
            {s}. {["Sourate", "Versets", "Récitateur", "Traduction", "Rendu", "Aperçu", "Générer"][s - 1]}
          </button>
        ))}
      </div>

      {/* Step 1 – Sourate */}
      {step === 1 && (
        <section className="space-y-4">
          <h2 className="text-xl font-semibold text-coran-dark">Choisir la sourate</h2>
          <input
            type="search"
            placeholder="Rechercher par nom ou numéro..."
            value={surahSearch}
            onChange={(e) => setSurahSearch(e.target.value)}
            className="w-full border border-coran-mid rounded-lg px-4 py-2 focus:ring-2 focus:ring-coran-accent"
          />
          <div className="max-h-80 overflow-y-auto border border-coran-mid rounded-lg divide-y">
            {filteredSurahs.map(([num, name]) => (
              <button
                key={num}
                onClick={() => {
                  const n = Number(num);
                  setState((s) => ({
                    ...s,
                    surah: n,
                    fromAyah: 1,
                    toAyah: SURAH_AYAH_COUNTS[n] || 1,
                  }));
                  setStep(2);
                }}
                className={`w-full text-left px-4 py-3 hover:bg-coran-light transition flex justify-between ${
                  state.surah === Number(num) ? "bg-coran-light" : ""
                }`}
              >
                <span>
                  <span className="font-medium text-coran-dark">{num}.</span> {name}
                </span>
                <span className="text-sm text-coran-text/60">
                  {SURAH_AYAH_COUNTS[Number(num)]} versets
                </span>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Step 2 – Versets */}
      {step === 2 && (
        <section className="space-y-6">
          <h2 className="text-xl font-semibold text-coran-dark">
            Sourate {state.surah} – {SURAH_NAMES_FR[state.surah]}
          </h2>
          <p className="text-sm text-coran-text/70">
            {maxAyah} versets disponibles
          </p>
          <div className="grid grid-cols-2 gap-4">
            <label className="block">
              <span className="text-sm font-medium">Du verset</span>
              <input
                type="number"
                min={1}
                max={maxAyah}
                value={state.fromAyah}
                onChange={(e) => {
                  const v = Math.min(Math.max(1, Number(e.target.value)), maxAyah);
                  setState((s) => ({
                    ...s,
                    fromAyah: v,
                    toAyah: Math.max(v, s.toAyah),
                  }));
                }}
                className="mt-1 w-full border border-coran-mid rounded-lg px-3 py-2"
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium">Au verset</span>
              <input
                type="number"
                min={1}
                max={maxAyah}
                value={state.toAyah}
                onChange={(e) => {
                  const v = Math.min(Math.max(1, Number(e.target.value)), maxAyah);
                  setState((s) => ({
                    ...s,
                    toAyah: v,
                    fromAyah: Math.min(s.fromAyah, v),
                  }));
                }}
                className="mt-1 w-full border border-coran-mid rounded-lg px-3 py-2"
              />
            </label>
          </div>
          {state.fromAyah > state.toAyah && (
            <p className="text-red-600 text-sm">Le verset de début doit être ≤ verset de fin.</p>
          )}
          <p className="text-sm">
            Sélection : versets {state.fromAyah} à {state.toAyah} (
            {state.toAyah - state.fromAyah + 1} verset
            {state.toAyah - state.fromAyah + 1 > 1 ? "s" : ""})
          </p>
          <div className="flex gap-3">
            <button
              onClick={() => setStep(1)}
              className="px-4 py-2 border border-coran-mid rounded-lg hover:bg-coran-light"
            >
              Retour
            </button>
            <button
              onClick={() => setStep(3)}
              disabled={state.fromAyah > state.toAyah}
              className="px-4 py-2 bg-coran-dark text-white rounded-lg hover:bg-coran-accent disabled:opacity-50"
            >
              Continuer
            </button>
          </div>
        </section>
      )}

      {/* Step 3 – Récitateur */}
      {step === 3 && (
        <section className="space-y-4">
          <h2 className="text-xl font-semibold text-coran-dark">Choisir le récitateur</h2>
          <input
            type="search"
            placeholder="Rechercher un récitateur..."
            value={reciterSearch}
            onChange={(e) => setReciterSearch(e.target.value)}
            className="w-full border border-coran-mid rounded-lg px-4 py-2"
          />
          <div className="max-h-96 overflow-y-auto space-y-2">
            {filteredReciters.map((r) => (
              <div
                key={r.id}
                className={`flex items-center justify-between border rounded-lg px-4 py-3 ${
                  state.reciterId === r.id
                    ? "border-coran-dark bg-coran-light"
                    : "border-coran-mid"
                }`}
              >
                <button
                  onClick={() => setState((s) => ({ ...s, reciterId: r.id }))}
                  className="text-left flex-1"
                >
                  <p className="font-medium text-coran-dark">{r.name}</p>
                  {r.nameAr && (
                    <p className="arabic-text text-sm text-coran-text/70">{r.nameAr}</p>
                  )}
                  <p className="text-xs text-coran-text/50">{r.bitrate} · {r.style}</p>
                </button>
                <button
                  onClick={() => playSample(r)}
                  className="ml-3 px-3 py-1.5 text-sm border border-coran-accent text-coran-dark rounded-lg hover:bg-coran-light"
                  aria-label={`Écouter un extrait de ${r.name}`}
                >
                  ▶ Écouter
                </button>
              </div>
            ))}
          </div>
          <div className="flex gap-3 pt-2">
            <button
              onClick={() => setStep(2)}
              className="px-4 py-2 border border-coran-mid rounded-lg"
            >
              Retour
            </button>
            <button
              onClick={() => setStep(4)}
              className="px-4 py-2 bg-coran-dark text-white rounded-lg"
            >
              Continuer
            </button>
          </div>
        </section>
      )}

      {/* Step 4 – Traduction */}
      {step === 4 && (
        <section className="space-y-4">
          <h2 className="text-xl font-semibold text-coran-dark">Traduction française</h2>
          <label className="flex items-start gap-3 border border-coran-dark bg-coran-light rounded-lg p-4 cursor-pointer">
            <input
              type="radio"
              name="translation"
              checked={state.translation === "fr.hamidullah"}
              onChange={() => setState((s) => ({ ...s, translation: "fr.hamidullah" }))}
              className="mt-1"
            />
            <div>
              <p className="font-medium">Muhammad Hamidullah</p>
              <p className="text-sm text-coran-text/70">
                Traduction classique et largement reconnue. Source AlQuran.cloud.
              </p>
            </div>
          </label>
          <p className="text-xs text-coran-text/50">
            D&apos;autres traductions françaises pourront être ajoutées dès que les licences le permettront.
          </p>
          <div className="flex gap-3">
            <button onClick={() => setStep(3)} className="px-4 py-2 border rounded-lg">
              Retour
            </button>
            <button
              onClick={() => setStep(5)}
              className="px-4 py-2 bg-coran-dark text-white rounded-lg"
            >
              Continuer
            </button>
          </div>
        </section>
      )}

      {/* Step 5 – Rendu */}
      {step === 5 && (
        <section className="space-y-6">
          <h2 className="text-xl font-semibold text-coran-dark">Personnaliser le rendu</h2>

          <div>
            <p className="font-medium mb-2">Mode visuel</p>
            <div className="flex gap-3">
              <button
                onClick={() => setState((s) => ({ ...s, mode: "minimal-black" }))}
                className={`flex-1 border rounded-lg p-4 text-left ${
                  state.mode === "minimal-black"
                    ? "border-coran-dark bg-coran-light"
                    : "border-coran-mid"
                }`}
              >
                <p className="font-medium">Minimaliste noir</p>
                <p className="text-sm text-coran-text/70">Fond #000 – texte blanc (recommandé)</p>
              </button>
              <button
                onClick={() => setState((s) => ({ ...s, mode: "landscape" }))}
                className={`flex-1 border rounded-lg p-4 text-left ${
                  state.mode === "landscape"
                    ? "border-coran-dark bg-coran-light"
                    : "border-coran-mid"
                }`}
              >
                <p className="font-medium">Paysage</p>
                <p className="text-sm text-coran-text/70">Arrière-plan image (à venir)</p>
              </button>
            </div>
          </div>

          <div>
            <p className="font-medium mb-2">Format</p>
            <div className="flex gap-3">
              {(["9:16", "16:9", "1:1"] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setState((s) => ({ ...s, format: f }))}
                  className={`px-4 py-2 border rounded-lg ${
                    state.format === f ? "border-coran-dark bg-coran-light" : "border-coran-mid"
                  }`}
                >
                  {f === "9:16" ? "Vertical (Reels/Shorts)" : f === "16:9" ? "Horizontal (YouTube)" : "Carré"}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <label>
              <span className="text-sm">Taille texte arabe</span>
              <input
                type="range"
                min={40}
                max={80}
                value={state.arabicFontSize}
                onChange={(e) =>
                  setState((s) => ({ ...s, arabicFontSize: Number(e.target.value) }))
                }
                className="w-full"
              />
              <span className="text-xs">{state.arabicFontSize}px</span>
            </label>
            <label>
              <span className="text-sm">Taille traduction</span>
              <input
                type="range"
                min={24}
                max={48}
                value={state.frenchFontSize}
                onChange={(e) =>
                  setState((s) => ({ ...s, frenchFontSize: Number(e.target.value) }))
                }
                className="w-full"
              />
              <span className="text-xs">{state.frenchFontSize}px</span>
            </label>
          </div>

          <div className="flex gap-3">
            <button onClick={() => setStep(4)} className="px-4 py-2 border rounded-lg">
              Retour
            </button>
            <button
              onClick={() => setStep(6)}
              className="px-4 py-2 bg-coran-dark text-white rounded-lg"
            >
              Continuer
            </button>
          </div>
        </section>
      )}

      {/* Step 6 – Aperçu */}
      {step === 6 && (
        <section className="space-y-6">
          <h2 className="text-xl font-semibold text-coran-dark">Aperçu</h2>
          <div
            className="mx-auto rounded-xl overflow-hidden shadow-lg"
            style={{
              width: state.format === "16:9" ? 480 : 270,
              height: state.format === "16:9" ? 270 : state.format === "1:1" ? 270 : 480,
              background: "#000",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              padding: 24,
              textAlign: "center",
            }}
          >
            <p
              className="arabic-text text-white"
              style={{ fontSize: state.arabicFontSize * 0.45, lineHeight: 1.6 }}
            >
              {previewArabic || "…"}
            </p>
            <p
              className="text-white mt-4"
              style={{ fontSize: state.frenchFontSize * 0.45, lineHeight: 1.4 }}
            >
              {previewFrench || "…"}
            </p>
          </div>
          <p className="text-sm text-center text-coran-text/70">
            Sourate {state.surah}, versets {state.fromAyah}–{state.toAyah} ·{" "}
            {RECITERS.find((r) => r.id === state.reciterId)?.name}
          </p>
          <div className="flex gap-3 justify-center">
            <button onClick={() => setStep(5)} className="px-4 py-2 border rounded-lg">
              Retour
            </button>
            <button
              onClick={() => setStep(7)}
              className="px-4 py-2 bg-coran-dark text-white rounded-lg"
            >
              Continuer vers la génération
            </button>
          </div>
        </section>
      )}

      {/* Step 7 – Générer */}
      {step === 7 && (
        <section className="space-y-6">
          <h2 className="text-xl font-semibold text-coran-dark">Générer ma vidéo</h2>
          <div className="bg-coran-light border border-coran-mid rounded-xl p-6 space-y-2 text-sm">
            <p><strong>Sourate :</strong> {state.surah} – {SURAH_NAMES_FR[state.surah]}</p>
            <p><strong>Versets :</strong> {state.fromAyah} à {state.toAyah}</p>
            <p><strong>Récitateur :</strong> {RECITERS.find((r) => r.id === state.reciterId)?.name}</p>
            <p><strong>Traduction :</strong> Muhammad Hamidullah</p>
            <p><strong>Format :</strong> {state.format} · Mode {state.mode}</p>
          </div>

          {!downloadUrl && !jobError && (
            <button
              onClick={startGeneration}
              disabled={jobProgress > 0 && jobProgress < 100}
              className="w-full py-4 bg-coran-dark hover:bg-coran-accent text-white font-semibold rounded-xl text-lg disabled:opacity-60 transition"
            >
              {jobProgress > 0 && jobProgress < 100
                ? "Génération en cours…"
                : "Générer ma vidéo"}
            </button>
          )}

          {jobProgress > 0 && (
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span>{jobStatus}</span>
                <span>{jobProgress}%</span>
              </div>
              <div className="h-3 bg-coran-mid rounded-full overflow-hidden">
                <div
                  className="h-full bg-coran-dark transition-all duration-500"
                  style={{ width: `${jobProgress}%` }}
                />
              </div>
              {jobId && (
                <p className="text-xs text-coran-text/50 mt-2">
                  Identifiant de tâche : {jobId} (conservez-le pour retrouver votre vidéo)
                </p>
              )}
            </div>
          )}

          {jobError && (
            <div className="bg-red-50 border border-red-200 text-red-800 rounded-lg p-4">
              <p className="font-medium">Erreur</p>
              <p className="text-sm">{jobError}</p>
              <p className="text-xs mt-2">
                Vérifiez que le serveur API est démarré (<code>npm run dev:api</code>).
              </p>
            </div>
          )}

          {downloadUrl && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-6 text-center">
              <p className="font-semibold text-green-800 mb-3">Votre vidéo est prête !</p>
              <a
                href={downloadUrl}
                download
                className="inline-flex bg-coran-dark text-white px-6 py-3 rounded-lg font-medium hover:bg-coran-accent"
              >
                Télécharger le MP4
              </a>
            </div>
          )}

          <button onClick={() => setStep(6)} className="text-sm text-coran-text/70 hover:underline">
            ← Modifier les paramètres
          </button>
        </section>
      )}
    </div>
  );
}
