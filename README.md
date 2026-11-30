# Site web de l'AEB uOttawa

Site de l'**Association des étudiants burkinabè de l'Université d'Ottawa**.
Projet de groupe du cours **SED2515 — Applications web et mobiles** (projet réalisé seul par Yann Bayala).

Le site présente l'association et ses activités. Le bureau exécutif gère le contenu depuis un espace d'administration.

## Fonctionnalités

- Présentation de l'association (textes modifiables depuis l'admin)
- Événements à venir et passés, filtrés par catégorie
- Présentation des membres du bureau
- Galerie de photos par album, avec agrandissement
- Formulaire d'adhésion avec validation
- Site en **français** et en **anglais** (bouton de langue)
- Affichage adapté au **mobile**
- **Espace admin** : demandes d'adhésion (accepter, refuser, exporter en CSV), événements, membres, photos et réglages

## Architecture

| Partie | Technologie | Rôle |
|---|---|---|
| Frontend | HTML, CSS, JavaScript | Les pages que l'utilisateur voit (`public/`) |
| API | Routes `/api/...` en JSON | Lien entre le frontend et le backend |
| Backend | Node.js + Express | Vérifie les données et gère les connexions (`server/`) |
| Base de données | MySQL | Garde toutes les informations (`database/`) |

```
aebuo-site/
├── database/
│   ├── schema.sql          # 6 tables : users, members, events, photos, applications, settings
│   └── seed.sql            # données d'exemple
├── server/
│   ├── server.js           # point d'entrée Express
│   ├── db.js               # connexion MySQL
│   ├── upload.js           # téléversement d'images (multer)
│   ├── validate.js         # fonctions de validation
│   ├── middleware/auth.js  # protection des routes admin (JWT en cookie httpOnly)
│   └── routes/             # auth, events, members, photos, applications, settings
├── scripts/
│   └── create-admin.js     # crée un compte du bureau
├── public/
│   ├── index.html          # Accueil
│   ├── evenements.html     # Événements
│   ├── bureau.html         # Le bureau
│   ├── galerie.html        # Galerie
│   ├── adhesion.html       # Formulaire d'adhésion
│   ├── 404.html
│   ├── admin/              # login.html + index.html (tableau de bord)
│   ├── css/                # style.css, admin.css
│   ├── js/                 # i18n.js (traductions), main.js, une page = un script, admin.js
│   ├── img/                # favicon
│   └── uploads/            # photos téléversées (ignorées par Git)
├── .env.example
└── package.json
```

## Installation

Prérequis : **Node.js 18+** et **MySQL 8** (ou MariaDB).

```bash
# 1. Installer les dépendances
npm install

# 2. Créer la base et les données d'exemple
mysql -u root -p < database/schema.sql
mysql -u root -p < database/seed.sql

# 3. Configurer l'environnement
cp .env.example .env
# puis ouvrir .env et remplir DB_PASSWORD et JWT_SECRET

# 4. Créer un compte pour le bureau
npm run create-admin -- courriel@exemple.com UnMotDePasseSolide

# 5. Lancer le site
npm start
```

Ouvrir ensuite <http://localhost:3000>. L'espace admin se trouve sur <http://localhost:3000/admin/login>.

Pour le développement, `npm run dev` redémarre le serveur à chaque modification.

## Mise en ligne (Railway)

1. Sur [railway.com](https://railway.com), créer un projet : **Deploy from GitHub repo** → choisir ce dépôt.
2. Dans le même projet : **+ New → Database → MySQL**.
3. Dans le service du site, onglet **Variables**, ajouter :
   - `MYSQL_URL` = `${{MySQL.MYSQL_URL}}` (référence vers la base)
   - `JWT_SECRET` = une longue chaîne aléatoire
   - `NODE_ENV` = `production`
   - `ADMIN_EMAIL` et `ADMIN_PASSWORD` = le premier compte du bureau
4. Onglet **Settings → Networking → Generate Domain** pour obtenir le lien public en https.

Au premier démarrage, le serveur crée les tables et les données d'exemple tout seul, puis le compte admin.
Les démarrages suivants ne touchent pas aux données.

> Les photos téléversées sont gardées sur le disque du serveur. Sur Railway, ajoutez un **Volume** monté sur
> `/app/public/uploads` pour qu'elles ne disparaissent pas à chaque redéploiement.

## Où vont les inscriptions ?

1. Une personne remplit le formulaire de la page **Adhérer**.
2. Le frontend envoie les données à `POST /api/applications`.
3. Le backend les vérifie puis les enregistre dans la table **`applications`** de la base MySQL `aebuo`, avec le statut `en_attente`.
4. Le bureau voit la demande dans l'admin, onglet **Demandes**, et l'accepte ou la refuse.
5. Les demandes acceptées forment la liste des membres de l'association : onglet **Adhérents**, avec recherche et export CSV pour Excel.

Pour voir les données directement dans MySQL :

```sql
USE aebuo;
SELECT first_name, last_name, email, student_number, program, created_at
FROM applications WHERE status = 'acceptee' ORDER BY last_name;
```

## API

| Méthode | Route | Accès | Description |
|---|---|---|---|
| POST | `/api/auth/login` | public | Connexion du bureau |
| POST | `/api/auth/logout` | public | Déconnexion |
| GET | `/api/auth/me` | admin | Utilisateur connecté |
| PUT | `/api/auth/password` | admin | Changer son mot de passe |
| GET | `/api/events?when=upcoming\|past` | public | Liste des événements |
| GET | `/api/events/:id` | public | Un événement |
| POST / PUT / DELETE | `/api/events[/:id]` | admin | Gérer les événements |
| GET | `/api/members` | public | Membres du bureau (**sans** numéro étudiant) |
| GET | `/api/members/admin` | admin | Membres avec numéro étudiant |
| POST / PUT / DELETE | `/api/members[/:id]` | admin | Gérer les membres (photo en multipart) |
| GET | `/api/photos?album=...` | public | Galerie |
| POST / DELETE | `/api/photos[/:id]` | admin | Ajouter / supprimer une photo |
| POST | `/api/applications` | public | Envoyer une demande d'adhésion |
| GET / PATCH / DELETE | `/api/applications[/:id]` | admin | Gérer les demandes |
| GET | `/api/settings` | public | Textes et liens du site |
| PUT | `/api/settings` | admin | Modifier les réglages |

## Sécurité

- Mots de passe hachés avec **bcrypt**; session dans un cookie **httpOnly** (JWT, 8 h).
- Toutes les requêtes SQL sont **paramétrées** (protection contre l'injection SQL).
- Le texte affiché est échappé côté client (protection XSS).
- Le **numéro étudiant** (VARCHAR, pour garder les zéros au début) n'est jamais renvoyé par l'API publique.
- Images limitées à JPG, PNG ou WEBP, 5 Mo maximum.
- Limite d'essais de connexion et champ piège anti-robot dans le formulaire d'adhésion.
- Le fichier `.env` n'est **jamais** mis sur GitHub (voir `.gitignore`).
