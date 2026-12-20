/**
 * Catalogue centralisé des récitateurs.
 * Source audio : EveryAyah (https://everyayah.com/data/)
 * Format fichier : {sss}{aaa}.mp3  (ex: 001001.mp3 pour sourate 1, verset 1)
 *
 * Ne jamais afficher un récitateur comme disponible sans vérification runtime.
 */

export interface Reciter {
  id: string;
  name: string;
  nameAr?: string;
  folder: string;           // Dossier Exact EveryAyah
  bitrate: string;
  style?: "murattal" | "mujawwad" | "muallim";
  available: boolean;       // Mis à jour par le checker
  sampleAyah?: string;      // URL d'exemple pour préécoute
  priority: number;         // Ordre d'affichage (1 = plus populaire)
}

export const RECITERS: Reciter[] = [
  {
    id: "alafasy",
    name: "Mishary Rashid Alafasy",
    nameAr: "مشاري راشد العفاسي",
    folder: "Alafasy_128kbps",
    bitrate: "128kbps",
    style: "murattal",
    available: true,
    priority: 1,
  },
  {
    id: "sudais",
    name: "Abdul Rahman Al-Sudais",
    nameAr: "عبد الرحمن السديس",
    folder: "Abdurrahmaan_As-Sudais_192kbps",
    bitrate: "192kbps",
    style: "murattal",
    available: true,
    priority: 2,
  },
  {
    id: "shuraim",
    name: "Saud Al-Shuraim",
    nameAr: "سعود الشريم",
    folder: "Saood_ash-Shuraym_128kbps",
    bitrate: "128kbps",
    style: "murattal",
    available: true,
    priority: 3,
  },
  {
    id: "muaiqly",
    name: "Maher Al-Muaiqly",
    nameAr: "ماهر المعيقلي",
    folder: "MaherAlMuaiqly128kbps",
    bitrate: "128kbps",
    style: "murattal",
    available: true,
    priority: 4,
  },
  {
    id: "basit_murattal",
    name: "Abdul Basit Abdus Samad (Murattal)",
    nameAr: "عبد الباسط عبد الصمد",
    folder: "Abdul_Basit_Murattal_192kbps",
    bitrate: "192kbps",
    style: "murattal",
    available: true,
    priority: 5,
  },
  {
    id: "basit_mujawwad",
    name: "Abdul Basit Abdus Samad (Mujawwad)",
    nameAr: "عبد الباسط عبد الصمد",
    folder: "Abdul_Basit_Mujawwad_128kbps",
    bitrate: "128kbps",
    style: "mujawwad",
    available: true,
    priority: 6,
  },
  {
    id: "husary",
    name: "Mahmoud Khalil Al-Husary",
    nameAr: "محمود خليل الحصري",
    folder: "Husary_128kbps",
    bitrate: "128kbps",
    style: "murattal",
    available: true,
    priority: 7,
  },
  {
    id: "husary_mujawwad",
    name: "Mahmoud Khalil Al-Husary (Mujawwad)",
    nameAr: "محمود خليل الحصري",
    folder: "Husary_128kbps_Mujawwad",
    bitrate: "128kbps",
    style: "mujawwad",
    available: true,
    priority: 8,
  },
  {
    id: "minshawi",
    name: "Muhammad Siddiq Al-Minshawi",
    nameAr: "محمد صديق المنشاوي",
    folder: "Minshawy_Murattal_128kbps",
    bitrate: "128kbps",
    style: "murattal",
    available: true,
    priority: 9,
  },
  {
    id: "minshawi_mujawwad",
    name: "Muhammad Siddiq Al-Minshawi (Mujawwad)",
    nameAr: "محمد صديق المنشاوي",
    folder: "Minshawy_Mujawwad_192kbps",
    bitrate: "192kbps",
    style: "mujawwad",
    available: true,
    priority: 10,
  },
  {
    id: "ghamdi",
    name: "Saad Al-Ghamidi",
    nameAr: "سعد الغامدي",
    folder: "Ghamadi_40kbps",
    bitrate: "40kbps",
    style: "murattal",
    available: true,
    priority: 11,
  },
  {
    id: "rifai",
    name: "Hani Ar-Rifai",
    nameAr: "هاني الرفاعي",
    folder: "Hani_Rifai_192kbps",
    bitrate: "192kbps",
    style: "murattal",
    available: true,
    priority: 12,
  },
  {
    id: "dosari",
    name: "Yasser Al-Dosari",
    nameAr: "ياسر الدوسري",
    folder: "Yasser_Ad-Dussary_128kbps",
    bitrate: "128kbps",
    style: "murattal",
    available: true,
    priority: 13,
  },
  {
    id: "qatami",
    name: "Nasser Al-Qatami",
    nameAr: "ناصر القطامي",
    folder: "Nasser_Alqatami_128kbps",
    bitrate: "128kbps",
    style: "murattal",
    available: true,
    priority: 14,
  },
  {
    id: "ajmi",
    name: "Ahmed Al-Ajmi",
    nameAr: "أحمد العجمي",
    folder: "Ahmed_ibn_Ali_al-Ajamy_128kbps_ketaballah.net",
    bitrate: "128kbps",
    style: "murattal",
    available: true,
    priority: 15,
  },
  {
    id: "juhany",
    name: "Abdullah Awad Al-Juhany",
    nameAr: "عبدالله عواد الجهني",
    folder: "Abdullaah_3awwaad_Al-Juhaynee_128kbps",
    bitrate: "128kbps",
    style: "murattal",
    available: true,
    priority: 16,
  },
  {
    id: "ali_jaber",
    name: "Ali Jaber",
    nameAr: "علي جابر",
    folder: "Ali_Jaber_64kbps",
    bitrate: "64kbps",
    style: "murattal",
    available: true,
    priority: 17,
  },
  {
    id: "basfar",
    name: "Abdullah Basfar",
    nameAr: "عبدالله بصفر",
    folder: "Abdullah_Basfar_192kbps",
    bitrate: "192kbps",
    style: "murattal",
    available: true,
    priority: 18,
  },
  {
    id: "shatri",
    name: "Abu Bakr Al-Shatri",
    nameAr: "أبو بكر الشاطري",
    folder: "Abu_Bakr_Ash-Shaatree_128kbps",
    bitrate: "128kbps",
    style: "murattal",
    available: true,
    priority: 19,
  },
  {
    id: "fares_abbad",
    name: "Fares Abbad",
    nameAr: "فارس عباد",
    folder: "Fares_Abbad_64kbps",
    bitrate: "64kbps",
    style: "murattal",
    available: true,
    priority: 20,
  },
  {
    id: "akhdar",
    name: "Ibrahim Al-Akhdar",
    nameAr: "إبراهيم الأخضر",
    folder: "Ibrahim_Akhdar_64kbps",
    bitrate: "64kbps",
    style: "murattal",
    available: true,
    priority: 21,
  },
  {
    id: "hudhaify",
    name: "Ali Al-Hudhaify",
    nameAr: "علي الحذيفي",
    folder: "Hudhaify_128kbps",
    bitrate: "128kbps",
    style: "murattal",
    available: true,
    priority: 22,
  },
  {
    id: "tablawi",
    name: "Mohammad Al-Tablawi",
    nameAr: "محمد الطبلاوي",
    folder: "Mohammad_al_Tablaway_128kbps",
    bitrate: "128kbps",
    style: "murattal",
    available: true,
    priority: 23,
  },
  {
    id: "matroud",
    name: "Abdullah Matroud",
    nameAr: "عبدالله مطرود",
    folder: "Abdullah_Matroud_128kbps",
    bitrate: "128kbps",
    style: "murattal",
    available: true,
    priority: 24,
  },
  {
    id: "qahtani",
    name: "Khalid Al-Qahtani",
    nameAr: "خالد القحطاني",
    folder: "Khaalid_Abdullaah_al-Qahtaanee_192kbps",
    bitrate: "192kbps",
    style: "murattal",
    available: true,
    priority: 25,
  },
  {
    id: "sowaid",
    name: "Ayman Sowaid",
    nameAr: "أيمن سويد",
    folder: "Ayman_Sowaid_64kbps",
    bitrate: "64kbps",
    style: "murattal",
    available: true,
    priority: 26,
  },
  {
    id: "husary_muallim",
    name: "Mahmoud Khalil Al-Husary (Muallim)",
    nameAr: "محمود خليل الحصري",
    folder: "Husary_Muallim_128kbps",
    bitrate: "128kbps",
    style: "muallim",
    available: true,
    priority: 27,
  },
  {
    id: "neana",
    name: "Ahmed Neana",
    nameAr: "أحمد نعينع",
    folder: "Ahmed_Neana_128kbps",
    bitrate: "128kbps",
    style: "murattal",
    available: true,
    priority: 28,
  },
  {
    id: "suesy",
    name: "Ali Hajjaj Al-Suesy",
    nameAr: "علي حجاج السويسي",
    folder: "Ali_Hajjaj_AlSuesy_128kbps",
    bitrate: "128kbps",
    style: "murattal",
    available: true,
    priority: 29,
  },
  {
    id: "karim_mansoori",
    name: "Karim Mansoori",
    nameAr: "كريم منصوري",
    folder: "Karim_Mansoori_40kbps",
    bitrate: "40kbps",
    style: "murattal",
    available: true,
    priority: 30,
  },
];

/** Construit l'URL audio d'un verset pour un récitateur */
export function getAyahAudioUrl(
  reciter: Reciter | string,
  surah: number,
  ayah: number,
  everyAyahBase = "https://everyayah.com/data"
): string {
  const folder =
    typeof reciter === "string"
      ? RECITERS.find((r) => r.id === reciter)?.folder ?? reciter
      : reciter.folder;

  const s = String(surah).padStart(3, "0");
  const a = String(ayah).padStart(3, "0");
  return `${everyAyahBase}/${folder}/${s}${a}.mp3`;
}

/** Liste triée par popularité, uniquement les disponibles */
export function getAvailableReciters(): Reciter[] {
  return RECITERS.filter((r) => r.available).sort(
    (a, b) => a.priority - b.priority
  );
}

export function getReciterById(id: string): Reciter | undefined {
  return RECITERS.find((r) => r.id === id);
}
