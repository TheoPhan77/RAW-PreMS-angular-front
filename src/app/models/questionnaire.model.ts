export interface Questionnaire {
  id?: string;
  patienteId: string;
  dateCreation?: Date;
  dateModification?: Date;
  statut: 'BROUILLON' | 'COMPLET' | 'VALIDE';
  
  // Questions démographiques
  dateAccouchementPrevue?: string;
  dateAccouchementEffective?: string;
  lieuResidence?: string;
  personneTransport?: string;
  
  // Âge et facteurs
  age?: number;
  ageRisque?: boolean;
  
  // Antécédents
  antecedentMedical?: string[];
  antecedentObstetrique?: string[];
  antecedentPsychiatrique?: boolean;
  
  // Grossesse
  grossesseMultiple?: boolean;
  nombreGrossesses?: number;
  coupleStable?: boolean;
  grossesseDesire?: boolean;
  
  // Mode de vie
  milieuVie?: 'PRECAIRE' | 'ZONES_OCCUPEES' | 'NORMAL';
  allaitement?: boolean;
  alcool?: boolean;
  
  // Symptômes et signes
  symptomesMeres?: string[];
  imc?: number;
  saignements?: 'ABSENT' | 'DEBUT' | 'ACTUEL';
  fievre?: boolean;
  febriciteMesure?: number;
  ecoulementLiquide?: 'RUPTURE_POCHE' | 'AUTRE' | 'NON';
  depigmentationPeau?: boolean;
  
  // Examens cliniques
  toucheVaginal?: {
    perimetre?: number;
    hauteurUterine?: number;
  };
  
  // Observations
  observanceMedicaments?: boolean;
  
  // Pathologies (CPPDN)
  hypertencionArterielle?: {
    systolique?: number;
    diastolique?: number;
  };
  dreapanocytose?: boolean;
  
  // Traitements et vaccins
  traitementsMedicaux?: string[];
  vaccinations?: 'A_JOUR' | 'NON_A_JOUR' | 'INCONNU';
  
  // Groupes sanguins et rhésus
  groupeSanguinMere?: string;
  rhesusMere?: string;
  groupeSanguinPere?: string;
  rhesusPere?: string;
  
  // Position du fœtus
  positionFoetus?: 'NORMAL' | 'TROMPE' | 'AMPOULE_UTERINE';
  
  // Diabète
  diabetePreexistant?: {
    present?: boolean;
    jeun?: string;
    post2h?: string;
  };
  diabeteGestationnel?: {
    present?: boolean;
    description?: string;
  };
  
  // Examens biologiques
  bandelette?: {
    present?: boolean;
    observation?: string;
  };
  echographie?: {
    present?: boolean;
    description?: string;
  };
  dosageBHCG?: {
    present?: boolean;
    observation?: string;
  };
  doseAgglutinines?: {
    present?: boolean;
    observation?: string;
  };
  vih?: boolean;
  hepatite?: boolean;
  glycemie?: boolean;
}

export const ANTECEDENTS_MEDICAUX = [
  'Thrombose',
  'Diabète',
  'Hémostat',
  'Autre'
];

export const ANTECEDENTS_OBSTETRIQUE = [
  'Fausse couche',
  'Avortement',
  'Accouchement',
  'Mode d\'accouchement'
];

export const SYMPTOMES_MERES = [
  'Nausées',
  'Vomissements',
  'Fatigue',
  'Fièvre',
  'Maux de tête',
  'Douleurs abdominales',
  'Autre'
];

export const TRAITEMENTS_MEDICAUX = [
  'Antihydertenseurs',
  'Antidiabétiques',
  'Antithrombotiques',
  'Autres'
];

export const ZONES_OCCUPEES = [
  'Zone 1',
  'Zone 2',
  'Zone 3',
  'Autre'
];
