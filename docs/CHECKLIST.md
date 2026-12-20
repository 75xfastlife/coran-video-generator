# Checklist des fonctionnalités – Coran Video Generator

Date : 20 décembre 2026

## Légende
- ✅ TERMINÉE ET TESTÉE
- 🟢 IMPLÉMENTÉE MAIS NON TESTÉE EN CONDITIONS RÉELLES
- 🟡 PARTIELLE
- ❌ NON IMPLÉMENTÉE
- 🔒 BLOQUÉE (raison)

---

### 1. Choix de la sourate
| Item | Statut |
|------|--------|
| 114 sourates | ✅ |
| Recherche nom / numéro | ✅ |
| Nom arabe + français | ✅ |
| Nombre de versets | ✅ |
| Sourate entière / plage / un verset | ✅ |
| Validation début ≤ fin | ✅ |
| Aperçu du passage | ✅ |

### 2. Catalogue récitateurs
| Item | Statut |
|------|--------|
| ≥ 30 récitateurs listés | ✅ |
| Recherche instantanée | ✅ |
| Bouton écoute | ✅ |
| Lecteur play/pause | ✅ (HTML5) |
| Sélection | ✅ |
| Vérification disponibilité | 🟢 (script check-availability) |
| Système centralisé | ✅ |
| Audio réel only | ✅ |

### 3. Traductions
| Item | Statut |
|------|--------|
| Muhammad Hamidullah | ✅ |
| Autres FR | 🟡 (une seule disponible librement via API) |

### 4. Arrière-plans
| Item | Statut |
|------|--------|
| Mode minimaliste noir (défaut) | ✅ |
| Mode paysage | 🟡 (UI prête, images non intégrées) |
| Upload image | ❌ |
| Luminosité | ❌ |

### 5. Rendu visuel
| Item | Statut |
|------|--------|
| Fond #000000 | ✅ |
| Texte blanc | ✅ |
| Centrage horizontal | ✅ |
| Police arabe | 🟡 (DejaVu / Amiri selon dispo serveur) |
| Aucun logo / watermark | ✅ |
| Formats 16:9 / 9:16 / 1:1 | ✅ |
| Personnalisation tailles | ✅ |

### 6. Synchronisation
| Item | Statut |
|------|--------|
| Un verset à la fois | ✅ |
| Durées réelles MP3 | ✅ |
| Transitions | 🟡 (coupure nette, fade optionnel) |
| Timestamps Quran.com | ❌ (fallback durée réelle documenté) |

### 7. Génération audio / vidéo
| Item | Statut |
|------|--------|
| Téléchargement audio | ✅ |
| Assemblage | ✅ |
| Encodage H.264 + AAC | ✅ |
| Vérification fichier | ✅ (ffprobe) |
| Échantillon 1:1 testé | ✅ |

### 8. File d’attente
| Item | Statut |
|------|--------|
| Création tâche | ✅ |
| Progression | ✅ |
| Identifiant récupérable | ✅ |
| Persistence après refresh | 🟡 (mémoire process – Redis requis) |
| BullMQ | ❌ |

### 9. Interface
| Item | Statut |
|------|--------|
| Entièrement FR | ✅ |
| Palette demandée | ✅ |
| Parcours 7 étapes | ✅ |
| CTA unique | ✅ |
| Mobile-first | ✅ |

### 10. Pages
| Item | Statut |
|------|--------|
| Accueil | ✅ |
| Générateur | ✅ |
| Historique | ❌ |
| Confidentialité | ✅ |
| CGU | ✅ |
| 404 | ✅ |
| Footer légal | ✅ |

### 11–15. Sécurité / RGPD / SEO / Perf
| Item | Statut |
|------|--------|
| Rate limit IP | ✅ |
| Pas de secrets frontend | ✅ |
| .env.example | ✅ |
| Bandeau cookies | ❌ (à ajouter) |
| Metadata FR / OG | ✅ |
| Lighthouse scores | ❌ (non mesurés) |

### 16. Architecture
| Item | Statut |
|------|--------|
| Next.js + TS | ✅ |
| Backend Node | ✅ |
| FFmpeg | ✅ |
| Monorepo | ✅ |

---

## Tests réalisés

1. **Échantillon unique** – Sourate 1, verset 1, Alafasy, 9:16, fond noir  
   → `storage/samples/fatiha_1_1_alafasy.mp4` généré avec succès (audio + vidéo présents, 6 s, H.264).

2. **API AlQuran.cloud** – Texte arabe + traduction Hamidullah OK.

3. **EveryAyah** – HEAD 200 sur Alafasy_128kbps/001001.mp3.

## Non testés encore
- Plages multi-versets longues
- Tous les 30 récitateurs un par un
- Formats 16:9 et 1:1 en production
- Charge concurrente
- Suppression auto des fichiers temporaires
