// Correspond à Visite.java — les noms JSON sont ceux définis par @JsonProperty côté backend
export interface Visite {
  id: number;
  creeParId?: string;
  creeParNom?: string;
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
  // Examen clinique
  saignements?: string;
  fievre?: boolean | null;
  febriciteMesure?: number;
  ecoulementLiquide?: string;
  depigmentationPeau?: boolean | null;
  htaSystolique?: number;
  htaDiastolique?: number;
  perimetreBrachial?: number;
  hauteurUterine?: number;
  positionFoetus?: string;
  drepanocytose?: boolean | null;
  diabetePreexistant?: boolean | null;
  diabetePreexistantGlycemie?: string;
  diabeteGestationnel?: boolean | null;
  diabeteGestionnelDesc?: string;
}

export interface CreateVisiteRequest {
  grossesseId: number;
  patienteId?: string;
  creeParId?: string;
  creeParNom?: string;
  titre?: string;
  notes?: string;
  dateVisite?: string;
  mesures?: CreateMesureRequest[];
  // Examen clinique
  saignements?: string;
  fievre?: boolean | null;
  febriciteMesure?: number;
  ecoulementLiquide?: string;
  depigmentationPeau?: boolean | null;
  htaSystolique?: number;
  htaDiastolique?: number;
  perimetreBrachial?: number;
  hauteurUterine?: number;
  positionFoetus?: string;
  drepanocytose?: boolean | null;
  diabetePreexistant?: boolean | null;
  diabetePreexistantGlycemie?: string;
  diabeteGestationnel?: boolean | null;
  diabeteGestionnelDesc?: string;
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
