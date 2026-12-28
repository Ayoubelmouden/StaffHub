# StaffHub — Gestion des employés (MERN)

Application complète : tableau de bord, employés, départements, congés, salaires (fiche de paie PDF), paramètres, connexion sécurisée.
**Aucune image, aucun upload** : seules les initiales sont affichées. **Seule variable obligatoire : `MONGO_URI`.**

## Technologies
- **Backend** : Node.js, Express 4, Mongoose 8, JWT (cookie httpOnly), bcryptjs, pdfkit
- **Frontend** : React 19, Vite, React Router, Axios, Tailwind CSS (thème des maquettes Stitch), lucide-react

## Installation (5 minutes)

1. Copier le fichier d'environnement :
   ```bash
   cp backend/.env.example backend/.env
   ```
2. Ouvrir `backend/.env` et renseigner votre URI MongoDB (Atlas ou local) :
   ```
   MONGO_URI=mongodb+srv://utilisateur:motdepasse@cluster0.xxxxx.mongodb.net/staffhub?retryWrites=true&w=majority
   ```
3. Installer toutes les dépendances :
   ```bash
   npm run install-all
   ```
4. (Facultatif) Charger des données de démonstration :
   ```bash
   npm run seed
   ```
5. Lancer l'application :
   ```bash
   npm run dev
   ```
   - Frontend : http://localhost:5173
   - API : http://localhost:5000

## Comptes par défaut
| Rôle | E-mail | Mot de passe |
|---|---|---|
| Administrateur | admin@staffhub.fr | admin123 |
| Responsable RH (après `npm run seed`) | rh@staffhub.fr | rh1234 |

L'administrateur est créé automatiquement au premier démarrage si la base est vide. **Changez ces mots de passe** dans Paramètres > Sécurité.

## Rôles
- **Admin** : tout, y compris suppression des employés/départements, informations de l'entreprise, gestion des utilisateurs.
- **RH** : employés, départements (sans suppression), congés, salaires.

## Production
```bash
npm run build     # compile le frontend dans frontend/dist
npm start         # Express sert l'API + le site sur http://localhost:5000
```
En production, définir aussi `JWT_SECRET` (longue chaîne aléatoire), `COOKIE_SECURE=true` (si HTTPS) et `NODE_ENV=production`.

## Structure
```
staffhub/
├── backend/
│   ├── config/db.js          connexion MongoDB
│   ├── models/               User, Employee, Department, Leave, Salary, Setting
│   ├── controllers/          logique de chaque module (code simple, boucles explicites)
│   ├── routes/               endpoints /api/...
│   ├── middleware/auth.js    protect + authorize (cookie JWT)
│   ├── seed.js               données de démonstration
│   └── server.js
└── frontend/src/
    ├── components/           Layout, Sidebar, TopBar, Modal, Badge, ...
    ├── pages/                Login, Dashboard, Employees, Departments, Leaves, Salaries, Settings
    ├── context/              AuthContext, ToastContext
    └── services/api.js       tous les appels axios
```

## Principaux endpoints
`POST /api/auth/login` · `GET /api/auth/me` · `POST /api/auth/logout`
`/api/employees` (+ `/options`, `/positions`, `/export`) · `/api/departments` · `/api/leaves` (+ `/me`, `/summary`, `PATCH /:id/approve|reject`)
`/api/salaries` (+ `/summary`, `POST /generate`, `PATCH /:id/pay`, `GET /:id/payslip`) · `/api/dashboard/stats` · `/api/settings/...`

## Fonctionnement de la paie
« Générer la paie » crée une fiche par employé actif pour le mois choisi (salaire mensuel brut de l'employé, retenues = taux défini dans Paramètres > Entreprise, 22 % par défaut). On peut ensuite ajuster primes/retenues, marquer payé (verrouille la fiche) et télécharger le PDF.
