// Correspond à Visite.java — les noms JSON sont ceux définis par @JsonProperty côté backend
export interface Visite {
  id: number;
  grossesseId: number;
  patienteId: string;
  professionnelId: string;
  typeConsultationId: number;
  dateVisite: string;
  statut: string;
  titre?: string;
  notes?: string;
  creeLe?: string;
  modifieLe?: string;
  mesures?: Mesure[];
}

export interface CreateVisiteRequest {
  grossesseId: number;
  patienteId?: string;
  titre?: string;
  notes?: string;
  dateVisite?: string;
  mesures?: CreateMesureRequest[];
}

// Correspond à Mesure.java — code/unite viennent des getters @JsonProperty
export interface Mesure {
  id: number;
  code: string;
  valeurNum?: number;
  valeurTexte?: string;
  unite?: string;
  dateMesure: string;
}

export interface CreateMesureRequest {
  code: string;
  valeurNum?: number;
  valeurTexte?: string;
  unite?: string;
}

export const CODES_MESURE = {
  POIDS:          'POIDS',
  TAILLE:         'TAILLE',
  TENSION:        'TENSION',
  FREQ_CARDIAQUE: 'FREQ_CARDIAQUE'
} as const;
