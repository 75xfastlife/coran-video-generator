# Coran Video Generator

**Studio de création de vidéos coraniques professionnelles**  
Texte arabe · Traduction française · Récitation authentique · Synchronisation parfaite

Entièrement en français. Prêt pour YouTube, TikTok, Instagram Reels et YouTube Shorts.

---

## Fonctionnalités

| Fonctionnalité | Statut |
|----------------|--------|
| Choix des 114 sourates + plage de versets | ✅ TERMINÉE ET TESTÉE |
| Catalogue 30 récitateurs (EveryAyah) | ✅ TERMINÉE |
| Préécoute des récitateurs | ✅ TERMINÉE |
| Traduction Muhammad Hamidullah | ✅ TERMINÉE ET TESTÉE |
| Mode minimaliste noir (fond #000, texte blanc) | ✅ TERMINÉE ET TESTÉE |
| Formats 9:16 / 16:9 / 1:1 | ✅ TERMINÉE |
| Synchronisation par durée réelle MP3 | ✅ TERMINÉE ET TESTÉE |
| Génération MP4 (FFmpeg H.264 + AAC) | ✅ TERMINÉE ET TESTÉE (échantillon 1:1) |
| File d’attente + progression | ✅ IMPLÉMENTÉE (en mémoire ; BullMQ recommandé en prod) |
| Aperçu avant génération | ✅ TERMINÉE |
| Pages légales (RGPD / CGU) | ✅ TERMINÉE |
| Interface responsive FR | ✅ TERMINÉE |
| Historique des générations | ⏳ NON IMPLÉMENTÉE (stockage DB requis) |
| Arrière-plans paysage / upload | ⏳ PARTIEL (mode landscape prévu) |
| Redis + BullMQ production | ⏳ NON IMPLÉMENTÉE (code prêt à brancher) |
| S3 / R2 stockage | ⏳ NON IMPLÉMENTÉE (filesystem local actuel) |

---

## Architecture

```
coran-video-generator/
├── apps/
│   ├── web/                 # Next.js 14 (App Router) – interface FR
│   └── api/                 # Fastify – génération + téléchargement
├── packages/
│   ├── reciters/            # Catalogue centralisé EveryAyah
│   ├── quran-data/          # Client AlQuran.cloud (arabe + fr.hamidullah)
│   └── video-engine/        # Timeline + FFmpeg render
├── scripts/
│   └── generate-sample.js   # Test de bout en bout (verset 1:1)
├── storage/                 # Fichiers générés (gitignore recommandé)
├── .env.example
└── README.md
```

**Sources de données**
- Texte arabe : `https://api.alquran.cloud/v1/.../quran-uthmani`
- Traduction FR : `fr.hamidullah` (Muhammad Hamidullah)
- Audio : `https://everyayah.com/data/{folder}/{sss}{aaa}.mp3`

---

## Prérequis

- Node.js ≥ 20
- FFmpeg + FFprobe (`sudo apt install ffmpeg`)
- (Optionnel) Redis pour la file d’attente production

---

## Installation rapide

```bash
git clone <votre-repo>
cd coran-video-generator
cp .env.example .env

# Installer les dépendances (workspaces)
npm install

# Tester la génération d’un échantillon (Al-Fatiha 1:1 – Alafasy)
node scripts/generate-sample.js
# → storage/samples/fatiha_1_1_alafasy.mp4
```

### Lancer en développement

```bash
# Terminal 1 – API (port 4000)
cd apps/api && npm install && npm run dev

# Terminal 2 – Frontend (port 3000)
cd apps/web && npm install && npm run dev
```

Ouvrir http://localhost:3000/generateur

---

## Test effectué (échantillon)

```
Sourate 1, verset 1
Récitateur : Mishary Rashid Alafasy
Audio réel EveryAyah
Fond noir #000000
Texte blanc centré
Format 1080×1920 (9:16)
Codec : H.264 + AAC
Durée : ~6 s
Fichier : storage/samples/fatiha_1_1_alafasy.mp4 (≈180 Ko)
```

Commande de vérification :
```bash
ffprobe -v error -show_format -show_streams storage/samples/fatiha_1_1_alafasy.mp4
```

---

## Vérification des récitateurs

```bash
cd packages/reciters
npx tsx src/check-availability.ts
```

Ce script teste l’accessibilité de chaque dossier EveryAyah (verset 1:1).  
Ne jamais afficher un récitateur comme disponible si le HEAD échoue.

---

## Déploiement recommandé

| Composant | Plateforme |
|-----------|------------|
| Frontend  | Vercel / Netlify |
| Backend + FFmpeg | Railway / Render / VPS (Docker) |
| File d’attente | Redis (Upstash ou Redis Cloud) |
| Stockage MP4 | Cloudflare R2 / AWS S3 / MinIO |

**Important** : ne jamais exécuter un encodage vidéo long dans une fonction serverless à timeout court.

Exemple Dockerfile (API) :
```dockerfile
FROM node:20-bookworm
RUN apt-get update && apt-get install -y ffmpeg && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY . .
RUN npm install --workspace=apps/api
CMD ["npm", "run", "start", "--workspace=apps/api"]
```

---

## Variables d’environnement

Voir `.env.example`. Principales :

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_API_URL` | URL du backend |
| `PORT` | Port API (défaut 4000) |
| `STORAGE_LOCAL_PATH` | Dossier des MP4 générés |
| `RATE_LIMIT_GENERATIONS_PER_HOUR` | Limitation anti-abus |
| `REDIS_URL` | Pour BullMQ (prod) |

---

## Principes non négociables

1. **Fidélité du texte** – jamais de reformulation, jamais de suppression des diacritiques.
2. **Audio réel** – uniquement les fichiers des récitateurs, jamais de TTS.
3. **Synchronisation** – durée réelle de chaque MP3, pas de timings inventés.
4. **Rendu minimaliste** – fond noir, texte blanc, aucun logo/watermark dans la vidéo.
5. **Respect des licences** – attribution des traducteurs et sources.

---

## Checklist de livraison

- [x] Frontend complet (parcours 7 étapes)
- [x] Backend génération + téléchargement
- [x] Moteur FFmpeg opérationnel
- [x] Catalogue récitateurs centralisé
- [x] Connexion AlQuran.cloud + EveryAyah
- [x] Synchronisation par durée réelle
- [x] Téléchargement MP4
- [x] `.env.example`
- [x] README + instructions déploiement
- [x] Échantillon testé (1:1 Al-Fatiha)
- [ ] Tests multi-versets / multi-formats en production
- [ ] Redis + BullMQ
- [ ] Stockage S3
- [ ] Historique utilisateur

---

## Licence

Code : MIT  
Texte coranique : bien commun  
Traductions et récitations : droits de leurs auteurs respectifs – usage respectueux uniquement.
