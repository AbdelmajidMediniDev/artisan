# Documentation Technique — Artisan.tn

Ce document décrit l'architecture logicielle, le modèle de données, le routage multilingue, le dispositif SEO/indexation Google, l'API REST backend, l'architecture sécurité/RBAC et les optimisations de performance d'**Artisan.tn**.

---

## 1. Architecture du projet

```text
├── server.ts                       # Serveur Express (API REST, SEO routes, uploads, CORS/headers, Vite dev / dist prod)
├── server/
│   ├── auth.ts                     # JWT HS256, middlewares RBAC, validation stricte, sanitizers & rate limiting
│   ├── ai.ts                       # Service serveur @google/genai (Shopping/Support, Rédaction Vendeur, Copilote Admin)
│   ├── blogData.ts                 # Métadonnées et dates des articles du blog pour /sitemap.xml
│   ├── db.ts                       # Couche d'abstraction DB (MongoDB Mongoose + fallback JSON local)
│   ├── seed.ts                     # Jeu de données initial (utilisateurs, artisans, catégories, produits, commandes)
│   ├── data/store.json             # Stockage local persistant automatique hors MongoDB
│   ├── uploads/                    # Images raster téléversées (servies en sandbox sous /uploads/*)
│   └── models/
│       └── mongooseModels.ts       # Schémas Mongoose pour MongoDB
├── src/
│   ├── App.tsx                     # Routage multilingue FR/AR/EN, code splitting React.lazy & ProtectedRoute
│   ├── main.tsx                    # Point d'entrée React
│   ├── index.css                   # Thème Tailwind CSS v4 & polices (Playfair, Plus Jakarta Sans, Noto Sans Arabic)
│   ├── types/index.ts              # Interfaces TypeScript partagées frontend/backend
│   ├── data/
│   │   └── blogPosts.ts            # Articles patrimoine localisés FR / AR / EN
│   ├── context/
│   │   ├── AuthContext.tsx         # Session JWT en mémoire & profil utilisateur connecté
│   │   ├── CartContext.tsx         # Panier, favoris et notifications toast
│   │   └── LanguageContext.tsx     # Gestion locale FR/AR/EN, bascule RTL (dir="rtl") & dictionnaire UI
│   ├── lib/
│   │   ├── api.ts                  # Client HTTP fetch avec injection du header Bearer JWT
│   │   └── receipt.ts              # Générateur de reçu PDF (jsPDF + jspdf-autotable) & impression HTML
│   ├── components/
│   │   ├── ai/                     # StorefrontAiAgent (boutique) & AdminAiCopilot (dashboard admin)
│   │   ├── layout/                 # Header (sélecteur FR/AR/EN), Footer (MedinaSkylineSvg), DashboardLayout
│   │   ├── seo/SeoHead.tsx         # Titres, meta, canoniques, hreflang, Open Graph, Twitter Cards & JSON-LD
│   │   ├── ui/                     # Button, Input, Badge, Breadcrumb, Modal, PhotoUpload, MedinaSkylineSvg, Table, KpiCard, ChartCard, Logo
│   │   ├── ProductCard.tsx
│   │   └── ArtisanSellerBanner.tsx
│   └── pages/
│       ├── HomePage.tsx, ProductsPage.tsx, ProductDetailPage.tsx
│       ├── ArtisansListPage.tsx, ArtisanStorePage.tsx
│       ├── BlogPages.tsx, InfoPages.tsx, NotFoundPage.tsx
│       ├── CartPage.tsx, CheckoutPage.tsx, PaymentPage.tsx
│       ├── LoginPage.tsx, RegisterPage.tsx
│       ├── account/                # Espace Client (Dashboard, Commandes, Favoris, Adresse, Paramètres)
│       ├── seller/                 # Espace Vendeur (Dashboard, Produits, Commandes, Statistiques, Profil)
│       └── admin/                  # Espace Admin (Dashboard, Utilisateurs, Artisans, Produits, Commandes, Catégories, Commissions, Rapports)
├── index.html                      # Point d'entrée HTML, preload LCP Hero, polices Google Fonts & métas de base
├── vite.config.ts                  # Configuration Vite, copie src/assets & découpage manualChunks
├── walkthrough.md                  # Rapport d'audit de sécurité et vérification PoC
└── .env.example                    # Gabarit des variables d'environnement
```

---

## 2. Données dynamiques vs Données statiques / de démonstration

### Données 100 % dynamiques (persistées en MongoDB ou `server/data/store.json`)
- **Comptes & Authentification** : inscription client/vendeur (avec création automatique de l'atelier vendeur), connexion JWT, mise à jour du profil, avatar et adresse.
- **Médias & Uploads** : téléversement d'images produits, avatars client/vendeur et bannières d'atelier via `/api/uploads`, persistés dans `server/uploads/` et référencés en base.
- **Catalogue Produits & Catégories** : recherche, filtrage, tri, CRUD produits côté vendeur, modération/approbation côté admin, décrémentation automatique du stock lors des commandes.
- **Avis clients** : publication d'avis authentifiés sur les fiches produits avec recalcul immédiat de la note moyenne et du compteur d'avis.
- **Commandes & Commissions** : validation serveur des stocks (agrégation des lignes identiques) et montants, frais de livraison (`0 DT` retrait atelier, `8 DT` livraison à domicile), calcul de commission, suivi et mise à jour des statuts (`En attente`, `En préparation`, `Expédiée`, `Livrée`, `Annulée`).
- **Administration** : activation/suspension et rôles utilisateurs, validation/suspension des boutiques artisans, règles de commission globales/par catégorie/par artisan, export CSV des performances.
- **Newsletter & Contact** : enregistrement des abonnements newsletter et messages de contact.

### Données initiales ou simulées
- **Jeu de données initial (`server/seed.ts`)** : injecté au premier démarrage si la base est vide (3 comptes démo, 4 ateliers artisans, 8 catégories, produits et commandes historiques).
- **Séries historiques de graphiques (`server.ts`)** : `/api/seller/dashboard`, `/api/admin/dashboard` et `/api/admin/reports` combinent les commandes réelles avec une base indicative semestrielle (`Juil–Déc`) afin d'afficher des graphiques exploitables dès le lancement.
- **Panier & Favoris (`src/context/CartContext.tsx`)** : gérés côté client en mémoire React (avec articles/favoris initiaux de démonstration).
- **Paiement en ligne (`src/pages/PaymentPage.tsx`)** : simulation du parcours Carte bancaire et e-Dinar / D17 (OTP de démonstration `123456`) avant enregistrement réel de la commande via `POST /api/orders` et génération du reçu PDF.
- **Contenu éditorial** : articles du blog (`src/data/blogPosts.ts`), pages `/about` et `/faq`, et visuels sous `src/assets/images/`.

---

## 3. Routage Frontend & Support Multilingue (FR / AR / EN)

La langue active est déterminée par le préfixe d'URL via `LanguageContext.tsx` :
- **Français (défaut)** : `/`
- **Arabe (RTL automatique `dir="rtl"` + `lang="ar"`)** : `/ar/*`
- **Anglais** : `/en/*`

### Routes publiques indexables *(disponibles sous `/`, `/ar/*` et `/en/*`)*
| Route | Page | Schémas JSON-LD & SEO |
| :--- | :--- | :--- |
| `/` | `HomePage` | `Organization` + `WebSite` (`SearchAction`) |
| `/products` | `ProductsPage` | `CollectionPage` + `BreadcrumbList` |
| `/products/:id` | `ProductDetailPage` | `Product` (`TND`, stock, marque, `AggregateRating`) + `BreadcrumbList` |
| `/artisans` | `ArtisansListPage` | `CollectionPage` + `BreadcrumbList` |
| `/artisans/:id` | `ArtisanStorePage` | `Store` + `BreadcrumbList` |
| `/blog` | `BlogListPage` | `Blog` + `BreadcrumbList` |
| `/blog/:slug` | `BlogDetailPage` | `BlogPosting` + `BreadcrumbList` |
| `/about`, `/faq`, `/contact` | `InfoPages` | `AboutPage`, `FAQPage`, `ContactPage` + `BreadcrumbList` |

### Routes transactionnelles, auth & 404 *(balisées `noindex, nofollow`)*
- `/cart` (`CartPage`), `/checkout` (`CheckoutPage`), `/checkout/payment` (`PaymentPage`)
- `/login` (`LoginPage`), `/register` (`RegisterPage`)
- `*` (`NotFoundPage`)

### Routes protégées par rôle *(balisées `noindex, nofollow` via `DashboardLayout`)*
- **Client (`customer`, `seller`, `admin`)** : `/account`, `/account/orders`, `/account/favorites`, `/account/address`, `/account/settings`
- **Vendeur (`seller`, `admin`)** : `/seller/dashboard`, `/seller/products`, `/seller/orders`, `/seller/analytics`, `/seller/settings`
- **Administrateur (`admin`)** : `/admin/dashboard`, `/admin/users`, `/admin/artisans`, `/admin/products`, `/admin/orders`, `/admin/categories`, `/admin/commissions`, `/admin/reports`

---

## 4. SEO Technique & Google Indexing

- **`SeoHead.tsx`** : met à jour dynamiquement `<title>`, `<meta name="description">`, `<meta name="robots">`, `<link rel="canonical">`, les balises `<link rel="alternate" hreflang="fr|ar|en|x-default">`, Open Graph (`og:*`), Twitter Cards (`twitter:*`) et les scripts JSON-LD.
- **`GET /robots.txt`** : autorise la boutique, les fiches produits, les artisans, le blog et les versions `/ar/` et `/en/`; bloque `/api/`, `/account`, `/seller`, `/admin`, `/cart`, `/checkout`, `/login`, `/register` ; pointe vers `Sitemap: <baseUrl>/sitemap.xml`.
- **`GET /sitemap.xml`** : généré dynamiquement à partir des catégories, produits approuvés, artisans approuvés et articles de blog (`server/blogData.ts`), avec liens `xhtml:link` multilingues pour chaque URL.
- **Redirections `301`** :
  - `/boutique` → `/products`
  - `/produit/:id` → `/products/:id`
  - `/artisan/:id` → `/artisans/:id`
  - `/fr` et `/fr/*` → `/` et `/*` (prévention du contenu dupliqué)

---

## 5. API REST Backend (`/api/*`)

### Santé & Médias
- `GET /api/health` — État du serveur et moteur DB actif (`mongodb` ou `local-store`)
- `POST /api/uploads` — Upload d'image base64 JPG/PNG/WEBP (max 2,5 Mo, vérification des octets magiques, écriture UUID dans `server/uploads/`) *(Auth)*

### Authentification & Profil
- `POST /api/auth/register` — Inscription (`customer` ou `seller` uniquement ; attribution forcée côté serveur)
- `POST /api/auth/login` — Connexion et émission d'un token JWT (`HS256`, validité 7 jours)
- `GET /api/auth/me` — Profil connecté et atelier associé *(Auth)*
- `PUT /api/auth/profile` — Mise à jour nom, téléphone, adresse et avatar sécurisé *(Auth)*

### Catalogue & Public
- `GET /api/categories` — Liste des catégories avec compteur de produits approuvés
- `GET /api/products` — Liste filtrable (`q`, `category`, `artisanId`, `featured`, `promo`, `minPrice`, `maxPrice`, `minRating`, `sort`)
- `GET /api/products/:id` — Détail produit (expurgé des `userId` d'avis), artisan et produits similaires
- `POST /api/products/:id/reviews` — Ajouter un avis *(Auth)*
- `GET /api/artisans` / `GET /api/artisans/:id` — Liste et détail des ateliers approuvés (expurgés des `commissionRate` et `userId`)
- `POST /api/newsletter` / `POST /api/contact` — Inscription newsletter et message de contact

### Commandes
- `POST /api/orders` — Création de commande avec agrégation des quantités, contrôle de stock, calcul des totaux/commissions côté serveur et numéro aléatoire sécurisé
- `GET /api/orders/my` — Commandes du client connecté *(Auth)*
- `GET /api/orders/:id` — Détail d'une commande (autorisé uniquement pour l'acheteur propriétaire, le vendeur concerné ou l'administrateur) *(Auth)*

### Vendeur *(Rôle `seller` ou `admin`, strictement cloisonné à l'atelier de l'utilisateur)*
- `GET /api/seller/dashboard` — KPIs, série mensuelle et top produits
- `GET /api/seller/products` / `POST /api/seller/products` / `PUT /api/seller/products/:id` / `DELETE /api/seller/products/:id` — CRUD produits de l'atelier
- `GET /api/seller/orders` / `PATCH /api/seller/orders/:id/status` — Commandes contenant au moins un article de l'atelier et mise à jour du statut
- `GET /api/seller/settings` / `PUT /api/seller/settings` — Paramètres, avatar et bannière de l'atelier

### Administrateur *(Rôle `admin` uniquement)*
- `GET /api/admin/dashboard` — KPIs globaux, graphiques et commandes récentes
- `GET /api/admin/users` / `PATCH /api/admin/users/:id` — Liste, activation/suspension et changement de rôle (protection contre l'auto-suspension/auto-rétrogradation)
- `GET /api/admin/artisans` / `PATCH /api/admin/artisans/:id` — Approbation/suspension, visuels et taux de commission individuel
- `GET /api/admin/products` / `PATCH /api/admin/products/:id` / `DELETE /api/admin/products/:id` — Modération catalogue
- `GET /api/admin/orders` / `PATCH /api/admin/orders/:id` — Gestion globale des commandes
- `GET /api/admin/categories` / `POST /api/admin/categories` / `PUT /api/admin/categories/:id` / `DELETE /api/admin/categories/:id` — CRUD catégories
- `GET /api/admin/commissions` / `PUT /api/admin/commissions` — Règles de commission globale et par catégorie
- `GET /api/admin/reports` — Données financières et performances par atelier

### Agents IA Gemini *(`/server/ai.ts`, modèle `gemini-4-hydrogen`, rate limiter dédié `aiLimiter` 20 req/min)*
- `POST /api/ai/assistant` — Conseiller Shopping, Cadeaux & Support Client multilingue (catalogue en direct + commandes du seul utilisateur connecté si authentifié via `optionalAuth`)
- `POST /api/ai/seller/generate-listing` — Génération structurée de fiche produit (titre, description, dimensions, mots-clés SEO, traductions AR & EN) *(Rôle `seller` ou `admin`)*
- `POST /api/ai/admin/insights` — Copilote Business, Modération, Campagne saisonnière & Kit Marketing/Prospection basé sur les métriques temps réel *(Rôle `admin` uniquement)*

---

## 6. Sécurité & Contrôle d'Accès (RBAC)

- **Authentification & Sessions** : mots de passe hachés via `bcryptjs` ; tokens JWT signés en `HS256` avec vérifications d'émetteur (`artisan.tn`) et de statut actif en base à chaque requête (`requireAuth`). Le token reste uniquement en mémoire applicative dans `AuthContext`.
- **Cloisonnement des rôles (`requireRole`)** :
  - Un client (`customer`) reçoit HTTP `403` sur toutes les routes `/api/seller/*` et `/api/admin/*`.
  - Un vendeur (`seller`) ne peut consulter ou modifier que son propre atelier (`resolveSellerArtisan` vérifie `artisan.userId === req.auth.userId`), ses propres produits et ses propres commandes.
  - Les privilèges `admin` ne peuvent jamais être obtenus via `/api/auth/register`.
- **Défense contre les injections & abus** :
  - Validation stricte des IDs (`isSafeId`), e-mails (`isValidEmail`), nombres (`asPositiveNumber` rejetant les objets), et URLs d'images (`asSafeImageUrl` autorisant uniquement `/uploads/...`, `/src/assets/images/...` ou `https://`).
  - Rate limiting glissant (`apiLimiter` 300 req/min, `authLimiter` 30 req/15min, `mutationLimiter` 60 req/min, `aiLimiter` 20 req/min) et limite JSON (`250kb` global, `4mb` sur `/api/uploads`).
  - **Clé API IA côté serveur** : `GEMINI_API_KEY` est lue uniquement côté serveur via `process.env` dans `server/ai.ts` et n'est jamais exposée aux bundles clients.
  - CORS strict par liste blanche d'origines sur `/api/*` (`403` pour toute origine non autorisée).
  - En-têtes de sécurité : suppression de `X-Powered-By`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy`, HSTS sur HTTPS, et `Content-Security-Policy: default-src 'none'; sandbox` sur `/uploads`.
  - Protection contre l'injection de formules CSV dans `AdminReportsPage.tsx` (`csvCell`).

---

## 7. Reçus PDF & Performance

- **Reçus de paiement (`src/lib/receipt.ts`)** :
  - Téléchargement PDF généré côté client via `jsPDF` + `jspdf-autotable` avec police embarquée `Courgette-Regular.ttf`, référence de transaction (`TXN-...`), détails client/livraison, tableau des articles et totaux en DT.
  - Impression native via fenêtre dédiée échappant tous les champs HTML (`escapeHtml`).
- **Optimisation Core Web Vitals & Caching** :
  - Préchargement LCP de l'image hero principale (`<link rel="preload" as="image" fetchpriority="high">` dans `index.html` + `loading="eager"` dans `HomePage.tsx`).
  - Chargement différé (`loading="lazy"`, `decoding="async"`) sur les images secondaires, fiches produits et annuaire artisans.
  - Découpage de code par routes (`React.lazy` + `Suspense` dans `src/App.tsx`) et séparation des dépendances lourdes (`vendor-react`, `vendor-charts`, `vendor-pdf`, `vendor-motion` dans `vite.config.ts`).
  - En-têtes HTTP `Cache-Control` différenciés : `no-store` sur l'auth, les commandes et les tableaux de bord ; `public, max-age=60, stale-while-revalidate=300` sur le catalogue public ; `max-age=1y, immutable` sur les assets compilés et `/uploads`.
