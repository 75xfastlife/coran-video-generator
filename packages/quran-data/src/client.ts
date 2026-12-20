/**
 * Client pour AlQuran.cloud – texte arabe Uthmani + traduction française Hamidullah
 * API publique, pas de clé requise.
 */

const DEFAULT_BASE = process.env.ALQURAN_API_BASE || "https://api.alquran.cloud/v1";

export interface Ayah {
  number: number;           // numéro global
  numberInSurah: number;
  text: string;
  juz?: number;
  page?: number;
}

export interface SurahMeta {
  number: number;
  name: string;             // arabe
  englishName: string;
  englishNameTranslation: string;
  revelationType: "Meccan" | "Medinan";
  numberOfAyahs: number;
}

export interface SurahWithAyahs extends SurahMeta {
  ayahs: Ayah[];
}

export interface TranslationEdition {
  identifier: string;
  language: string;
  name: string;
  englishName: string;
}

/** Liste des 114 sourates (métadonnées uniquement) */
export async function getAllSurahs(
  base = DEFAULT_BASE
): Promise<SurahMeta[]> {
  const res = await fetch(`${base}/surah`);
  if (!res.ok) throw new Error(`AlQuran API error: ${res.status}`);
  const json = await res.json();
  return json.data.map((s: any) => ({
    number: s.number,
    name: s.name,
    englishName: s.englishName,
    englishNameTranslation: s.englishNameTranslation,
    revelationType: s.revelationType,
    numberOfAyahs: s.numberOfAyahs,
  }));
}

/** Texte arabe Uthmani d'une sourate */
export async function getArabicSurah(
  surahNumber: number,
  base = DEFAULT_BASE
): Promise<SurahWithAyahs> {
  const res = await fetch(`${base}/surah/${surahNumber}/quran-uthmani`);
  if (!res.ok) throw new Error(`AlQuran API error: ${res.status}`);
  const json = await res.json();
  const d = json.data;
  return {
    number: d.number,
    name: d.name,
    englishName: d.englishName,
    englishNameTranslation: d.englishNameTranslation,
    revelationType: d.revelationType,
    numberOfAyahs: d.numberOfAyahs,
    ayahs: d.ayahs.map((a: any) => ({
      number: a.number,
      numberInSurah: a.numberInSurah,
      text: a.text,
      juz: a.juz,
      page: a.page,
    })),
  };
}

/** Traduction française Hamidullah d'une sourate */
export async function getFrenchSurah(
  surahNumber: number,
  edition = "fr.hamidullah",
  base = DEFAULT_BASE
): Promise<SurahWithAyahs> {
  const res = await fetch(`${base}/surah/${surahNumber}/${edition}`);
  if (!res.ok) throw new Error(`AlQuran API error: ${res.status}`);
  const json = await res.json();
  const d = json.data;
  return {
    number: d.number,
    name: d.name,
    englishName: d.englishName,
    englishNameTranslation: d.englishNameTranslation,
    revelationType: d.revelationType,
    numberOfAyahs: d.numberOfAyahs,
    ayahs: d.ayahs.map((a: any) => ({
      number: a.number,
      numberInSurah: a.numberInSurah,
      text: a.text,
      juz: a.juz,
      page: a.page,
    })),
  };
}

/** Un seul verset arabe */
export async function getArabicAyah(
  surah: number,
  ayah: number,
  base = DEFAULT_BASE
): Promise<Ayah> {
  const res = await fetch(`${base}/ayah/${surah}:${ayah}/quran-uthmani`);
  if (!res.ok) throw new Error(`AlQuran API error: ${res.status}`);
  const json = await res.json();
  const a = json.data;
  return {
    number: a.number,
    numberInSurah: a.numberInSurah,
    text: a.text,
    juz: a.juz,
    page: a.page,
  };
}

/** Un seul verset en français (Hamidullah) */
export async function getFrenchAyah(
  surah: number,
  ayah: number,
  edition = "fr.hamidullah",
  base = DEFAULT_BASE
): Promise<Ayah> {
  const res = await fetch(`${base}/ayah/${surah}:${ayah}/${edition}`);
  if (!res.ok) throw new Error(`AlQuran API error: ${res.status}`);
  const json = await res.json();
  const a = json.data;
  return {
    number: a.number,
    numberInSurah: a.numberInSurah,
    text: a.text,
    juz: a.juz,
    page: a.page,
  };
}

/** Récupère arabe + français pour une plage de versets */
export async function getVerseRange(
  surah: number,
  fromAyah: number,
  toAyah: number
): Promise<
  {
    ayah: number;
    arabic: string;
    french: string;
  }[]
> {
  if (fromAyah > toAyah) {
    throw new Error("Le verset de début doit être ≤ verset de fin");
  }

  const [arabicSurah, frenchSurah] = await Promise.all([
    getArabicSurah(surah),
    getFrenchSurah(surah),
  ]);

  if (toAyah > arabicSurah.numberOfAyahs) {
    throw new Error(
      `La sourate ${surah} ne contient que ${arabicSurah.numberOfAyahs} versets`
    );
  }

  const result = [];
  for (let i = fromAyah; i <= toAyah; i++) {
    const ar = arabicSurah.ayahs.find((a) => a.numberInSurah === i);
    const fr = frenchSurah.ayahs.find((a) => a.numberInSurah === i);
    if (!ar || !fr) throw new Error(`Verset ${surah}:${i} introuvable`);
    result.push({
      ayah: i,
      arabic: ar.text,
      french: fr.text,
    });
  }
  return result;
}

/** Noms français des sourates (affichage UI) */
export const SURAH_NAMES_FR: Record<number, string> = {
  1: "Al-Fatiha (L'Ouverture)",
  2: "Al-Baqara (La Vache)",
  3: "Al-Imran (La Famille d'Imran)",
  4: "An-Nisa (Les Femmes)",
  5: "Al-Maida (La Table servie)",
  6: "Al-An'am (Les Bestiaux)",
  7: "Al-A'raf (Les Murailles)",
  8: "Al-Anfal (Le Butin)",
  9: "At-Tawba (Le Repentir)",
  10: "Yunus (Jonas)",
  11: "Hud",
  12: "Yusuf (Joseph)",
  13: "Ar-Ra'd (Le Tonnerre)",
  14: "Ibrahim (Abraham)",
  15: "Al-Hijr",
  16: "An-Nahl (Les Abeilles)",
  17: "Al-Isra (Le Voyage nocturne)",
  18: "Al-Kahf (La Caverne)",
  19: "Maryam (Marie)",
  20: "Ta-Ha",
  21: "Al-Anbiya (Les Prophètes)",
  22: "Al-Hajj (Le Pèlerinage)",
  23: "Al-Mu'minun (Les Croyants)",
  24: "An-Nur (La Lumière)",
  25: "Al-Furqan (Le Discernement)",
  26: "Ash-Shu'ara (Les Poètes)",
  27: "An-Naml (Les Fourmis)",
  28: "Al-Qasas (Le Récit)",
  29: "Al-Ankabut (L'Araignée)",
  30: "Ar-Rum (Les Romains)",
  31: "Luqman",
  32: "As-Sajda (La Prosternation)",
  33: "Al-Ahzab (Les Coalisés)",
  34: "Saba (Saba)",
  35: "Fatir (Le Créateur)",
  36: "Ya-Sin",
  37: "As-Saffat (Les Rangés)",
  38: "Sad",
  39: "Az-Zumar (Les Groupes)",
  40: "Ghafir (Le Pardonneur)",
  41: "Fussilat (Les Versets détaillés)",
  42: "Ash-Shura (La Consultation)",
  43: "Az-Zukhruf (L'Ornement)",
  44: "Ad-Dukhan (La Fumée)",
  45: "Al-Jathiya (L'Agenouillée)",
  46: "Al-Ahqaf (Les Dunes)",
  47: "Muhammad",
  48: "Al-Fath (La Victoire éclatante)",
  49: "Al-Hujurat (Les Appartements)",
  50: "Qaf",
  51: "Adh-Dhariyat (Qui éparpillent)",
  52: "At-Tur (Le Mont)",
  53: "An-Najm (L'Étoile)",
  54: "Al-Qamar (La Lune)",
  55: "Ar-Rahman (Le Tout Miséricordieux)",
  56: "Al-Waqi'a (L'Événement)",
  57: "Al-Hadid (Le Fer)",
  58: "Al-Mujadila (La Discussion)",
  59: "Al-Hashr (L'Exode)",
  60: "Al-Mumtahina (L'Éprouvée)",
  61: "As-Saff (Le Rang)",
  62: "Al-Jumu'a (Le Vendredi)",
  63: "Al-Munafiqun (Les Hypocrites)",
  64: "At-Taghabun (La Grande perte)",
  65: "At-Talaq (Le Divorce)",
  66: "At-Tahrim (L'Interdiction)",
  67: "Al-Mulk (La Royauté)",
  68: "Al-Qalam (La Plume)",
  69: "Al-Haqqa (Celle qui montre la vérité)",
  70: "Al-Ma'arij (Les Voies d'ascension)",
  71: "Nuh (Noé)",
  72: "Al-Jinn (Les Djinns)",
  73: "Al-Muzzammil (L'Enveloppé)",
  74: "Al-Muddaththir (Le Revêtu d'un manteau)",
  75: "Al-Qiyama (La Résurrection)",
  76: "Al-Insan (L'Homme)",
  77: "Al-Mursalat (Les Envoyés)",
  78: "An-Naba (La Nouvelle)",
  79: "An-Nazi'at (Les Anges qui arrachent les âmes)",
  80: "Abasa (Il s'est renfrogné)",
  81: "At-Takwir (L'Obscurcissement)",
  82: "Al-Infitar (La Rupture)",
  83: "Al-Mutaffifin (Les Fraudeurs)",
  84: "Al-Inshiqaq (La Déchirure)",
  85: "Al-Buruj (Les Constellations)",
  86: "At-Tariq (L'Astre nocturne)",
  87: "Al-A'la (Le Très-Haut)",
  88: "Al-Ghashiya (L'Enveloppante)",
  89: "Al-Fajr (L'Aube)",
  90: "Al-Balad (La Cité)",
  91: "Ash-Shams (Le Soleil)",
  92: "Al-Layl (La Nuit)",
  93: "Ad-Duha (Le Jour montant)",
  94: "Ash-Sharh (L'Ouverture)",
  95: "At-Tin (Le Figuier)",
  96: "Al-Alaq (L'Adhérence)",
  97: "Al-Qadr (La Destinée)",
  98: "Al-Bayyina (La Preuve)",
  99: "Az-Zalzala (La Secousse)",
  100: "Al-Adiyat (Les Coursiers)",
  101: "Al-Qari'a (Le Fracas)",
  102: "At-Takathur (La Course aux richesses)",
  103: "Al-Asr (Le Temps)",
  104: "Al-Humaza (Les Calomniateurs)",
  105: "Al-Fil (L'Éléphant)",
  106: "Quraysh",
  107: "Al-Ma'un (L'Ustensile)",
  108: "Al-Kawthar (L'Abondance)",
  109: "Al-Kafirun (Les Mécréants)",
  110: "An-Nasr (Les Secours)",
  111: "Al-Masad (Les Fibres)",
  112: "Al-Ikhlas (Le Monothéisme pur)",
  113: "Al-Falaq (L'Aube naissante)",
  114: "An-Nas (Les Hommes)",
};
