# Artisan.tn — Marketplace d'Artisanat Tunisien

**Artisan.tn** est une plateforme e-commerce multi-vendeurs dédiée aux créations faites main des artisans tunisiens (poterie de Nabeul, tapis de Kairouan, bijoux berbères, vannerie, céramique et décoration). L'application est multilingue (**Français**, **Arabe RTL**, **Anglais**) avec tarification en **Dinar Tunisien (DT / TND)**, optimisée pour le référencement Google, les performances web et la sécurité applicative.

---

## Captures d'écran

![Page d'accueil Artisan.tn (FR)](docs/screenshots/01_home_fr.jpg)

| | |
| :---: | :---: |
| ![Pied de page Médina](docs/screenshots/02_footer_medina.jpg) | ![Catalogue et filtres](docs/screenshots/03_catalog.jpg) |
| **Bannière vendeur, newsletter & footer Médina SVG** | **Catalogue multi-filtres (Promotions, catégories, prix, note)** |
| ![Promotions actives](docs/screenshots/04_promotions.jpg) | ![Fiche produit](docs/screenshots/05_product_detail.jpg) |
| **Vue Promotions synchronisée avec compteurs dynamiques** | **Fiche produit détaillée & vitrine atelier** |
| ![Version Arabe RTL](docs/screenshots/06_home_ar_rtl.jpg) | ![Journal patrimoine](docs/screenshots/07_blog.jpg) |
| **Interface multilingue Arabe RTL (`/ar`)** | **Journal du Patrimoine Tunisien (`/blog`)** |
| ![Conseiller IA boutique](docs/screenshots/08_ai_storefront.jpg) | ![Espace vendeur](docs/screenshots/09_seller_dashboard.jpg) |
| **Agent IA Conseiller Shopping & Support 24/7** | **Tableau de bord Artisan / Vendeur (`/seller/dashboard`)** |

![Tableau de bord Administrateur & Copilote IA](docs/screenshots/10_admin_dashboard.jpg)
*Tableau de bord Administrateur (`/admin/dashboard`) avec graphiques de ventes et Copilote IA Marketing & Prospection.*

---

## Aperçu des fonctionnalités

- **Boutique multilingue (FR / AR RTL / EN)** :
  - Routes localisées : `/` (Français par défaut), `/ar/*` (Arabe avec `dir="rtl"` et police *Noto Sans Arabic*), `/en/*` (Anglais).
  - Page d'accueil éditoriale avec carrousel hero, catégories artisanales, produits populaires, garanties, bannière vendeur, blog patrimoine et newsletter.
  - Catalogue multi-filtres (`q`, catégorie, prix, note, promotions, favoris, tri), fiches produits détaillées avec galerie multi-photos et avis clients, et vitrines individuelles par atelier artisan.
- **Journal / Blog Patrimoine (`/blog`, `/blog/:slug`)** : articles éditoriaux localisés sur le savoir-faire tunisien reliés directement aux produits associés.
- **Upload sécurisé d'images (`/api/uploads`)** : téléversement de photos pour les produits, avatars client, avatars/bannières d'atelier vendeur et modération administrateur (validation base64 + octets magiques JPG/PNG/WEBP, limite 2,5 Mo).
- **Paiement & Reçus PDF** :
  - Paiement à la livraison (COD), Carte bancaire (Visa / Mastercard) ou e-Dinar / Mobile (D17, Flouci).
  - Génération de reçu de paiement **PDF professionnel** (`jsPDF` + `jspdf-autotable` avec typographie *Courgette*) et impression directe (`window.print`).
- **Espace Client (`/account`)** : tableau de bord, historique et détail des commandes avec téléchargement/impression de reçu, favoris, adresse de livraison, photo de profil et paramètres.
- **Espace Vendeur / Artisan (`/seller`)** : KPIs et graphiques de ventes, gestion CRUD des produits avec upload photo, suivi et mise à jour des statuts de commandes, statistiques (3 / 6 mois), et personnalisation de l'atelier (avatar, bannière, bio).
- **Espace Administrateur (`/admin`)** : supervision globale (GMV, commissions, graphiques), gestion des utilisateurs (rôles, activation/suspension), validation des ateliers artisans, modération catalogue, gestion des commandes et catégories, règles de commission et export CSV sécurisé.
- **SEO Technique & Google Indexing** : métadonnées dynamiques par route, URLs canoniques, balises `hreflang`, Open Graph, Twitter Cards, données structurées Schema.org JSON-LD, `/robots.txt`, `/sitemap.xml` multilingue dynamique, redirections `301` et `noindex` sur les pages privées/transactionnelles.
- **Agents IA intégrés (`@google/genai`)** :
  - **Conseiller Shopping & Support Client 24/7** : widget conversationnel multilingue (FR/AR RTL/EN) sur la boutique pour recommander des produits et suivre les commandes du client connecté.
  - **Assistant Rédaction, SEO & Traduction Vendeur** : génération automatique de titres, descriptions, dimensions, mots-clés SEO et traductions FR/AR/EN dans l'espace Vendeur.
  - **Copilote Business, Marketing & Prospection Admin** : diagnostic temps réel, priorités d'actions, campagnes saisonnières et scripts Instagram/TikTok/WhatsApp/Blog prêts à copier sur le tableau de bord Administrateur.

---

## Stack technique

- **Frontend** : React 19, TypeScript, Vite 8, React Router DOM 7, Tailwind CSS v4, Lucide Icons, Recharts, Motion (`framer-motion`), `jsPDF` & `jspdf-autotable`
- **Backend & IA** : Node.js, Express 4, `@google/genai` (appels serveur uniquement, modèle `gemini-4-hydrogen`), JWT (`jsonwebtoken`, `HS256`), `bcryptjs`
- **Base de données** :
  - **MongoDB (Mongoose)** lorsqu'une URI valide (`mongodb://` ou `mongodb+srv://`) est configurée dans `MONGODB_URI`.
  - **Stockage JSON persistant local (`server/data/store.json`)** en repli automatique si MongoDB n'est pas configuré ou joignable.

---

## Installation & Démarrage local

### 1. Prérequis
- Node.js >= 20
- (Optionnel) Une instance MongoDB locale ou MongoDB Atlas

### 2. Installation des dépendances
```bash
npm install
```

### 3. Variables d'environnement
Copier `.env.example` vers `.env` et configurer selon l'environnement :
```env
APP_URL="https://votre-domaine.tn"
MONGODB_URI="mongodb://127.0.0.1:27017/artisan_tn"
JWT_SECRET="votre_cle_secrete_jwt"
GEMINI_API_KEY=""
```
> Si `MONGODB_URI` est absent ou injoignable, l'application démarre automatiquement avec le stockage local persistant `server/data/store.json` initialisé depuis `server/seed.ts`. Si `JWT_SECRET` est omis en local, un secret aléatoire est généré à chaque démarrage du serveur. La clé `GEMINI_API_KEY` est configurée côté serveur (**Settings > Secrets**) pour activer les trois agents IA.

### 4. Lancer en développement
```bash
npm run dev
```
Le serveur Express + Vite démarre sur `http://localhost:3000`.

### 5. Build, Vérification & Production
```bash
npm run lint     # Vérification TypeScript (tsc --noEmit)
npm run build    # Build Vite optimisé dans dist/
npm run start    # Lancement serveur en production
```

---

## Comptes de démonstration

Mot de passe commun pour tous les comptes de démo : **`Artisan2026!`**

| Rôle | E-mail | Espace |
| :--- | :--- | :--- |
| **Client** | `client@artisan.tn` | `/account` |
| **Artisan Vendeur** | `vendeur@artisan.tn` | `/seller/dashboard` |
| **Administrateur** | `admin@artisan.tn` | `/admin/dashboard` |

---

## Documentation technique

- [`DOCUMENTATION.md`](./DOCUMENTATION.md) : architecture complète, routes multilingues, endpoints API REST, SEO & Google Indexing, upload de fichiers, sécurité/RBAC et optimisation des performances.
- [`walkthrough.md`](./walkthrough.md) : synthèse d'audit de sécurité et vérification des correctifs.
