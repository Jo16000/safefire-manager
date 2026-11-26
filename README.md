# SafeFire Manager

Application web de gestion et de contrôle périodique d'extincteurs avec génération et lecture de QR codes, suivi multi-entreprises et gestion des rôles (Admin / Technicien).

## Fonctionnalités principales
- **Gestion multi-sites / entreprises** (coordonnées, SIRET, filtrage par parc)
- **Rôles & accès** : vue Admin (toutes entreprises) et comptes Techniciens (périmètre restreint à leur entreprise)
- **Suivi des contrôles** : statuts (`conforme`, `verifier`, `urgent`), échéances, historique de commentaires et validation annuelle
- **Photos** : génération de photo d'environnement temporaire (SVG), import galerie ou prise photo caméra avec compression canvas
- **QR Code & Scan** : planche d'impression avec QR codes, recherche/saisie manuelle et scanner caméra (`html5-qrcode`)
- **Export CSV** : export des équipements et commentaires du site actif

## Lancement en local
1. Ouvrir le dossier dans **VS Code**.
2. Lancer un serveur local (ex. **Live Server**) sur le port `5500` (en écoutant sur `0.0.0.0` pour tester sur mobile via l'IPv4 locale du PC).
3. Ouvrir l'application dans le navigateur.

## Comptes de démonstration
- **Admin** : `admin` / `admin123`
- **Technicien Bordeaux** : `tech.bdx` / `1234`
- **Technicien Nord** : `tech.nord` / `5678`