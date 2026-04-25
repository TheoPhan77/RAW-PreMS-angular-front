// Correspond exactement à Patiente.java
export interface Patiente {
  id: string;
  nomComplet: string;
  dateNaissance: string;
  dateNaissanceEstimee?: string;
  sexe?: string;
  telephone?: string;
  dateCreation: string;
  archivee?: boolean;   // Statut d'archivage
  grossesses?: Grossesse[];
}

export interface CreatePatienteRequest {
  nomComplet: string;
  dateNaissance?: string;
  dateNaissanceEstimee?: string;
  sexe?: string;
  telephone?: string;
}

// Correspond exactement à Grossesse.java
// Statuts possibles : EN_COURS | TERMINEE | COMPLICATION
export interface Grossesse {
  id: number;
  dateDebut?: string;
  dateAccouchementPrevue?: string;
  niveauRisque?: string;
  statut: 'EN_COURS' | 'TERMINEE' | 'COMPLICATION' | string;
}

export interface CreateGrossesseRequest {
  dateDebut?: string;
  dateAccouchementPrevue?: string;
  niveauRisque?: string;
}
