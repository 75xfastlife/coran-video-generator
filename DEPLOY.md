# Déploiement en 15 minutes – ce que TU dois faire

Le code est déjà préparé (export Cloudflare + Dockerfile Railway).  
Tu n’as qu’à cliquer et coller.

---

## 1. GitHub (2 min)

1. Crée un compte sur https://github.com si besoin
2. **New repository** → nom : `coran-video-generator` → Public → Create
3. Sur ton PC, dans le dossier du projet :

```bash
cd coran-video-generator
git init
git add .
git commit -m "Coran Video Generator ready"
git branch -M main
git remote add origin https://github.com/TON_USERNAME/coran-video-generator.git
git push -u origin main
```

Remplace `TON_USERNAME` par ton pseudo GitHub.

---

## 2. Cloudflare Pages – le site (5 min)

1. https://dash.cloudflare.com → inscris-toi (gratuit)
2. Menu **Workers & Pages** → **Create** → **Pages** → **Connect to Git**
3. Autorise GitHub → choisis `coran-video-generator`
4. Remplis exactement :

| Champ | Valeur |
|-------|--------|
| Root directory | `apps/web` |
| Build command | `npm install && npm run build` |
| Build output directory | `out` |

5. **Environment variables** → Add :

| Variable | Valeur |
|----------|--------|
| `NODE_VERSION` | `20` |
| `NEXT_PUBLIC_API_URL` | `https://change-moi.up.railway.app` |

(Tu mettras la vraie URL Railway à l’étape 3.)

6. **Save and Deploy**  
→ Tu reçois une URL du type `https://xxx.pages.dev`

---

## 3. Railway – le moteur vidéo (5 min)

1. https://railway.app → Login with GitHub
2. **New Project** → **Deploy from GitHub repo** → `coran-video-generator`
3. Railway détecte le **Dockerfile** (déjà dans le repo) → laisse faire le build
4. Quand c’est vert :
   - Clique sur le service → **Settings** → **Networking** → **Generate Domain**
   - Copie l’URL (ex. `https://coran-api-production-xxxx.up.railway.app`)
5. Teste dans le navigateur :  
   `https://TON-URL.up.railway.app/api/health`  
   → doit afficher `{"ok":true,...}`

6. **Variables** (onglet Variables) :

| Variable | Valeur |
|----------|--------|
| `PORT` | `4000` |
| `STORAGE_LOCAL_PATH` | `/tmp/storage` |
| `RATE_LIMIT_GENERATIONS_PER_HOUR` | `10` |

---

## 4. Relier le site à l’API (1 min)

1. Retourne sur **Cloudflare Pages** → ton projet → **Settings** → **Environment variables**
2. Modifie `NEXT_PUBLIC_API_URL` = l’URL Railway (sans `/` à la fin)
3. **Deployments** → **Retry deployment** (ou pousse un petit commit)

---

## 5. Tester (2 min)

1. Ouvre `https://ton-site.pages.dev/generateur`
2. Sourate 1, verset 1 à 1, récitateur Alafasy
3. **Générer ma vidéo** → attends → télécharge

Si erreur : regarde les **Logs** sur Railway.

---

## C’est tout

| Service | Rôle | Coût début |
|---------|------|------------|
| Cloudflare Pages | Site web | Gratuit |
| Railway | Génération FFmpeg | Gratuit puis ~5 €/mois |
| (Plus tard) R2 | Stockage MP4 | Quasi gratuit |

Tu n’as **aucune** commande avancée à inventer : le Dockerfile et l’export Next.js sont déjà dans le projet.
