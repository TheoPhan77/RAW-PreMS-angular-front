// Correspond exactement à Visite.java
export interface Visite {
  id: number;
  grossesseId: number;
  professionnelId: number;
  dateVisite: string;              // LocalDate → string en JSON (format: "YYYY-MM-DD")
  notes?: string;
  mesures?: Mesure[];
}

export interface CreateVisiteRequest {
  grossesseId: number;
  dateVisite?: string;             // optionnel : @PrePersist met LocalDate.now() si absent
  notes?: string;
  mesures?: CreateMesureRequest[];
}

// Correspond exactement à Mesure.java
// Note: visite est @JsonIgnore, elle n'arrive pas dans le JSON
export interface Mesure {
  id: number;
  code: string;                    // ex: "TENSION", "POIDS", "TAILLE", "FREQ_CARDIAQUE"
  valeurNum?: number;              // ex: 70.5 pour le poids
  valeurTexte?: string;            // ex: "120/80" pour la tension
  unite?: string;                  // ex: "kg", "cm", "bpm"
  dateMesure: string;
}

export interface CreateMesureRequest {
  code: string;
  valeurNum?: number;
  valeurTexte?: string;
  unite?: string;
}

// Codes de mesure connus dans ton système
export const CODES_MESURE = {
  POIDS: 'POIDS',
  TAILLE: 'TAILLE',
  TENSION: 'TENSION',
  FREQ_CARDIAQUE: 'FREQ_CARDIAQUE'
} as const;
