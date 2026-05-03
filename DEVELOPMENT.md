# ProjetSante - Frontend Angular

## 📋 Structure du projet

```
src/
├── app/
│   ├── components/          ← Composants réutilisables (login, patient-list, etc.)
│   ├── services/            ← Services pour la communication API
│   ├── models/              ← Interfaces TypeScript (Patient, Visite, etc.)
│   ├── interceptors/        ← Intercepteurs HTTP (JWT, erreurs, etc.)
│   ├── app.component.ts     ← Composant racine
│   ├── app.config.ts        ← Configuration de l'app
│   └── app.routes.ts        ← Définition des routes
├── styles.css               ← Styles globaux
├── main.ts                  ← Point d'entrée
└── index.html               ← Page HTML principale
```

## 🚀 Démarrer le serveur de développement

```bash
cd c:\Users\theo\E4\Projet E4\ProjetSante\angular-front
npm install                 # Installation des dépendances (une fois)
npm start                   # Lance le serveur sur http://localhost:4200
```

## 📝 Concepts clés à comprendre

### 1. **Composants**
Les composants sont les "briques" de votre app. Chaque page ou section est un composant.

**Exemple:** `LoginComponent` dans `src/app/components/login/`

Structure d'un composant:
- `.ts` = logique (TypeScript)
- `.html` = template (HTML)
- `.css` = styles

**Exemple rapide:**
```typescript
@Component({
  selector: 'app-login',        // Nom du composant
  standalone: true,             // Standalone = indépendant
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {
  // Votre code ici
}
```

### 2. **Services**
Les services font les appels HTTP aux APIs Java (Backend).

**Exemple:** `AuthService` récupère les données d'authentification

```typescript
@Injectable({
  providedIn: 'root'
})
export class AuthService {
  constructor(private http: HttpClient) { }

  login(email: string, password: string): Observable<TokenResponse> {
    // Appel HTTP POST vers http://13.62.3.210/api/auth/login
    return this.http.post<TokenResponse>(`${this.apiUrl}/login`, {
      email, password
    });
  }
}
```

### 3. **Models**
Les models sont les interfaces TypeScript qui définissent la structure des données.

```typescript
export interface Patient {
  id: number;
  nom: string;
  prenom: string;
  email: string;
}
```

### 4. **Routes**
Les routes permettent de naviguer entre les pages.

```typescript
export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'patients', component: PatientListComponent },
  { path: '', redirectTo: '/login', pathMatch: 'full' }
];
```

## 🔑 Intercepteur JWT

L'intercepteur **JWT** ajoute automatiquement le token à chaque requête HTTP.

```typescript
// Fichier: src/app/interceptors/jwt.interceptor.ts
// Chaque requête aura: Authorization: Bearer <token>
```

## 📝 Commandes Angular CLI útiles

```bash
# Créer un nouveau composant
ng generate component components/patient-list

# Créer un nouveau service
ng generate service services/patient

# Créer une guard (protection des routes)
ng generate guard guards/auth

# Créer un model (interface)
ng generate interface models/patient
```

## 🎯 Étapes pour développer

### Étape 1: Créer les pages principales
1. **Login** (`LoginComponent`) ✅ Déjà créée
2. **Dashboard** - Page d'accueil après login
3. **Patient List** - Lister tous les patients
4. **Patient Detail** - Détails d'un patient
5. **Visite List** - Lister les visites

### Étape 2: Créer les services
- **AuthService** ✅ Déjà créé
- **PatientService** ✅ Déjà créé
- **VisiteService** ✅ Déjà créé

### Étape 3: Connecter les composants aux services

**Exemple:**
```typescript
export class PatientListComponent {
  patients: Patient[] = [];

  constructor(private patientService: PatientService) { }

  ngOnInit(): void {
    // Au chargement du composant, récupérer les patients
    this.patientService.getPatients().subscribe({
      next: (data) => this.patients = data,
      error: (err) => console.error('Erreur:', err)
    });
  }
}
```

### Étape 4: Ajouter des guards pour protéger les routes
Les guards vérifient que l'utilisateur est authentifié avant d'accéder à une page.

```typescript
// src/app/guards/auth.guard.ts
export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  return authService.isAuthenticated() ? true : false;
};

// Utiliser dans les routes:
{ 
  path: 'patients', 
  component: PatientListComponent,
  canActivate: [authGuard]  // ← Protéger cette route
}
```

## 🐛 Debug et erreurs courantes

### Erreur CORS
**Problème:** "Access to XMLHttpRequest blocked by CORS policy"

**Solution:** Assure-toi que la Gateway/Backend a CORS activé, ou utilise un proxy.

### Token expiré
**Problème:** 401 Unauthorized après un moment

**Solution:** Implémenter la **refresh token** logic dans AuthService

### Composant ne s'affiche pas
**Vérifier:**
1. Est-ce que le composant est dans `imports` du parent?
2. Est-ce que la route est correcte?
3. Est-ce que `selector` est correct?

## 📚 Ressources utiles

- [Documentation Angular](https://angular.dev)
- [RxJS Documentation](https://rxjs.dev)
- [Angular CLI](https://angular.io/cli)
- [HTTP Client Guide](https://angular.dev/guide/http)

## 💡 Conseils

1. **Toujours créer des services** pour la communication API, pas dans les composants
2. **Utiliser des Observable et BehaviorSubject** pour partager l'état
3. **Type tout** en TypeScript, même si c'est optionnel
4. **Tester régulièrement** - `npm start` et ouvre http://localhost:4200
5. **Consulte la console du navigateur** (F12) pour les erreurs

## 📞 Architecture Frontend-Backend

```
Frontend (Angular)          Backend (Java)
  ↓ HTTP Requests    ↓
  ├→ /auth/login     ↔ Authentication Service
  ├→ /patients       ↔ Patient Service
  └→ /visites        ↔ Visites Service
  
  Tout passe par:    ↔ Gateway (port 8080)
```

## 🔗 Prochaines étapes

1. ✅ Installer npm: `npm install`
2. ✅ Lancer le serveur: `npm start`
3. 📝 Créer le composant Dashboard
4. 📝 Créer le composant PatientList
5. 📝 Ajouter les guards d'authentification
6. 📝 Connecter au backend réel

Bonne chance! 🚀
