export interface Questionnaire {
  id?: string;
  patienteId: string;
  grossesseId: number;
  statut?: 'BROUILLON' | 'COMPLET' | 'VALIDE';
  niveauRisqueCalcule?: 'BAS' | 'MOYEN' | 'HAUT';
  dateCreation?: string;
  dateModification?: string;

  // Démographique
  dateAccouchementPrevue?: string;
  lieuResidence?: string;
  personneTransport?: string;
  lieuPrevuAccouchement?: string;
  dateDerniereRegles?: string;
  semainesAmenorrhees?: number;
  age?: number;
  ageRisque?: boolean;

  // Grossesse
  grossesseMultiple?: boolean;
  nombreGrossesses?: number;
  coupleStable?: boolean;
  grossesseDesiree?: boolean;

  // Mode de vie
  milieuVie?: string;
  allaitement?: string;
  alcool?: boolean;
  drogues?: boolean;
  mutilations?: boolean;
  maltraitance?: boolean;
  addictionsAutres?: string;

  // Groupe sanguin
  groupeSanguinMere?: string;
  rhesusMere?: string;
  groupeSanguinPere?: string;
  rhesusPere?: string;

  // Fraterie
  nbEnfantsTotal?: number;
  nbEnfantsDecedes?: number;
  causesDeces?: string;

  // Mesures
  poids?: number;
  taille?: number;
  imc?: number;

  // Symptômes
  saignements?: string;
  fievre?: boolean;
  febriciteMesure?: number;
  ecoulementLiquide?: string;
  depigmentationPeau?: boolean;

  // Examen clinique
  examenClinique?: { perimetre?: number; hauteurUterine?: number };
  positionFoetus?: string;

  // Observance médicamenteuse
  traitementsAPrendre?: string;

  // Antécédents
  antecedentMedical?: string[];
  antecedentObstetrique?: string[];
  antecedentPsychiatrique?: boolean;
  antecedentPsychiatriqueDesc?: string;
  traitementsMedicaux?: string[];

  // Pathologies CPDPN
  hypertensionArterielle?: { systolique?: number; diastolique?: number };
  drepanocytose?: boolean;
  diabetePreexistant?: { present?: boolean; jeun?: string; post2h?: string };
  diabeteGestationnel?: { present?: boolean; description?: string };

  // Examens biologiques
  bandelette?: { present?: boolean; observation?: string };
  echographie?: { present?: boolean; observation?: string };
  dosageBHCG?: { present?: boolean; observation?: string };
  doseAgglutinines?: { present?: boolean; observation?: string };
  vih?: boolean;
  hepatite?: boolean;
  glycemie?: boolean;

  // Vaccinations
  vaccinAntitetanique?: string;
  vaccinAntipalludique?: string;
  vaccinCoqueluche?: string;
  vaccinsAdditionnels?: string;

  // Conclusion
  notesMedecin?: string;
  suiviIntensifConseille?: boolean;
  suiviIntensifPrecisions?: string;
  modifieParId?: string;
  modifieParNom?: string;
}

export const ANTECEDENTS_MEDICAUX = ['HTA', 'Diabète', 'Drépanocytose', 'Paludisme', 'Thrombose', 'Hémostase'];
export const ANTECEDENTS_OBSTETRICAUX = ['Césarienne', 'Fausse couche', 'Avortement', 'Accouchement prématuré'];
export const STATUT_VACCIN_LABELS: Record<string, string> = {
  NON_RECU: 'Non reçu', EN_COURS: 'En cours', RAPPEL_A_FAIRE: 'Rappel à faire', A_JOUR: 'À jour'
};
