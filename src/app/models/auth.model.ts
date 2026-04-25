// Modèle pour le login — champs exacts attendus par le backend
export interface LoginRequest {
  identifiant: string;
  motDePasse: string;
}

// Modèle pour la réponse de token
export interface TokenResponse {
  token: string;
}

// Modèle pour les informations du médecin (décodées depuis le JWT)
export interface Medecin {
  id: number;
  nom: string;
  identifiant: string;
  role?: string;
  profession?: string;
}

// Modèle pour créer un médecin — champs exacts attendus par le backend
export interface CreateMedecinRequest {
  identifiant: string;
  motDePasse: string;
  role: string;          // "PRINCIPAL" ou "VISITEUR"
  nomComplet: string;
  profession?: string;
}
