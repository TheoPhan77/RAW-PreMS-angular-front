# ProjetSante - Application Frontend Angular

## Description

Application Angular pour la gestion des patients développée dans le contexte d'un projet de microservices.

**Fonctionnalités principales:**
- ✅ Authentification des médecins (Login avec JWT)
- 📝 Gestion des patients (CRUD)
- 🏥 Gestion des visites médicales
- 📋 Dossiers médicaux des patients

## Configuration requise

- **Node.js** v20.19+ ou v22.12+
- **npm** v8.0+
- **Angular CLI** v19+

## Installation & Démarrage

### 1️⃣ Installation des dépendances

```bash
npm install
```

### 2️⃣ Démarrer le serveur de développement

```bash
npm start
```

Le serveur sera accessible à **http://localhost:4200**

### 3️⃣ Arrêter le serveur

Appuie sur `Ctrl + C` dans le terminal

## 🏗️ Architecture du Projet

```
src/
├── app/
│   ├── components/          ← Composants (Login, PatientList, etc.)
│   ├── services/            ← Services (communication API)
│   ├── models/              ← Interfaces TypeScript
│   ├── interceptors/        ← Intercepteurs HTTP (JWT)
│   ├── app.component.ts     ← Composant principal
│   ├── app.config.ts        ← Configuration
│   └── app.routes.ts        ← Routes de navigation
├── styles.css               ← Styles globaux
└── main.ts                  ← Point d'entrée
```

## 📡 API Backend (Microservices)

L'application communique avec les services Java via une **API Gateway** sur `http://13.62.3.210/api`

**Services disponibles:**
- `/auth` - Authentification
- `/patients` - Gestion patients
- `/visites` - Gestion visites

**Configuration:** Voir [src/app/services/](src/app/services/)

## 🛠️ Commandes utiles

```bash
# Créer un nouveau composant
ng generate component components/mon-composant

# Créer un nouveau service
ng generate service services/mon-service

# Builder pour la production
ng build

# Lancer les tests
ng test
```

## 📚 Documentation & Guides

Voir le fichier **[DEVELOPMENT.md](DEVELOPMENT.md)** pour:
- Guide complet du développement
- Concepts Angular (composants, services, routes)
- Exemples de code
- Résolution de problèmes

## 🔐 Authentification JWT

- Chaque requête HTTP ajoute automatiquement le header `Authorization: Bearer <token>`
- Token stocké dans `localStorage`
- Voir: [src/app/interceptors/jwt.interceptor.ts](src/app/interceptors/jwt.interceptor.ts)

## 🚀 Workflow de développement

1. **Créer un composant** (page)
2. **Créer un service** pour la communication API
3. **Ajouter la route** dans `app.routes.ts`
4. **Tester** sur http://localhost:4200

## 📖 Ressources

- [Angular Documentation](https://angular.dev)
- [RxJS Guide](https://rxjs.dev)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [MDN Web Docs](https://developer.mozilla.org)

## 👥 Équipe

- **Frontend:** Theo (Angular)
- **Backend:** [Équipe Java]

## 📝 Prochaines étapes

- [ ] Dashboard
- [ ] Patient List & Detail
- [ ] Visite Management
- [ ] Guards & Protections
- [ ] Validation de formulaires
- [ ] Gestion des erreurs
- [ ] Tests unitaires

## 🐛 Problèmes courants

### CORS Error
Si tu reçois une erreur CORS, assure-toi que le backend a CORS activé.

### Token expiré
L'app doit gérer les tokens expirés et faire un logout automatique.

### Port 4200 déjà utilisé
```bash
ng serve --port 4201
```

## 📧 Support

Pour des questions sur le développement, consulte [DEVELOPMENT.md](DEVELOPMENT.md)

---

**Bon développement! 🚀**
