export interface MembreFamille {
  id: string;
  prenom: string;
  nom: string;
  lienParente: string;
  cote: 'MATERNEL' | 'PATERNEL' | 'CONJOINT' | 'AUTRE';
  dateNaissance?: string;
  risquesBiologiques: RisqueBiologique[];
  parentId?: string;
}

export interface RisqueBiologique {
  id: string;
  nom: string;
  gravite: 'FAIBLE' | 'MODERE' | 'ELEVE';
  modeTransmission?: ModeTransmission;
}

export type ModeTransmission = 'DOMINANT' | 'RECESSIF' | 'X_LIE' | 'MULTIFACTORIEL' | 'CHROMOSOMIQUE';

// ─── Résultat de l'analyse héréditaire pour la patiente ────────────────────
export interface RisqueHereditaire {
  maladie: string;
  transmission: ModeTransmission;
  transmissionLabel: string;
  niveau: 'ELEVE' | 'MODERE' | 'FAIBLE';
  pourcentageEstime: number;
  membresAtteints: Array<{ lien: string; gravite: string }>;
  explication: string;
  recommandation: string;
}

// ─── Base de données de référence des maladies héréditaires ────────────────
export interface MaladieRef {
  nom: string;
  transmission: ModeTransmission;
  description: string;
}

export const MALADIES_HEREDITAIRES: MaladieRef[] = [
  // Autosomiques dominantes
  { nom: 'Maladie de Huntington',         transmission: 'DOMINANT',       description: 'Neurodégénérative progressive' },
  { nom: 'Cancer du sein (BRCA1/2)',       transmission: 'DOMINANT',       description: 'Prédisposition génétique au cancer' },
  { nom: 'Cancer colorectal (Lynch)',      transmission: 'DOMINANT',       description: 'Syndrome de Lynch / HNPCC' },
  { nom: 'Polykystose rénale',             transmission: 'DOMINANT',       description: 'Kystes rénaux héréditaires' },
  { nom: 'Hypercholestérolémie familiale', transmission: 'DOMINANT',       description: 'Excès de cholestérol héréditaire' },
  { nom: 'Neurofibromatose type 1',        transmission: 'DOMINANT',       description: 'Tumeurs nerveuses et cutanées' },
  { nom: 'Syndrome de Marfan',             transmission: 'DOMINANT',       description: 'Anomalie du tissu conjonctif' },
  { nom: 'Achondroplasie',                 transmission: 'DOMINANT',       description: 'Forme de nanisme' },

  // Autosomiques récessives
  { nom: 'Drépanocytose',                  transmission: 'RECESSIF',       description: 'Maladie des globules rouges, fréquente en Afrique subsaharienne' },
  { nom: 'Mucoviscidose',                  transmission: 'RECESSIF',       description: 'Atteinte pulmonaire et digestive' },
  { nom: 'Phénylcétonurie',               transmission: 'RECESSIF',       description: 'Trouble du métabolisme des acides aminés' },
  { nom: 'Thalassémie',                    transmission: 'RECESSIF',       description: 'Anémie hémolytique héréditaire' },
  { nom: 'Galactosémie',                   transmission: 'RECESSIF',       description: 'Intolérance au galactose' },
  { nom: 'Amyotrophie spinale (SMA)',      transmission: 'RECESSIF',       description: 'Faiblesse musculaire progressive' },
  { nom: 'Albinisme',                      transmission: 'RECESSIF',       description: 'Absence de mélanine' },

  // Liées à l'X
  { nom: 'Hémophilie A',                   transmission: 'X_LIE',          description: 'Déficit en facteur VIII de coagulation' },
  { nom: 'Hémophilie B',                   transmission: 'X_LIE',          description: 'Déficit en facteur IX de coagulation' },
  { nom: 'Myopathie de Duchenne',          transmission: 'X_LIE',          description: 'Dystrophie musculaire progressive' },
  { nom: 'Syndrome de l\'X fragile',       transmission: 'X_LIE',          description: 'Première cause génétique de déficience intellectuelle' },

  // Multifactorielles
  { nom: 'Diabète type 1',                 transmission: 'MULTIFACTORIEL', description: 'Diabète auto-immun insulino-dépendant' },
  { nom: 'Diabète type 2',                 transmission: 'MULTIFACTORIEL', description: 'Résistance à l\'insuline' },
  { nom: 'Hypertension artérielle',        transmission: 'MULTIFACTORIEL', description: 'Pression artérielle chroniquement élevée' },
  { nom: 'Cardiopathie coronarienne',      transmission: 'MULTIFACTORIEL', description: 'Maladie des artères coronaires' },
  { nom: 'Dépression majeure',             transmission: 'MULTIFACTORIEL', description: 'Trouble de l\'humeur récurrent' },
  { nom: 'Schizophrénie',                  transmission: 'MULTIFACTORIEL', description: 'Trouble psychiatrique sévère' },
  { nom: 'Épilepsie',                      transmission: 'MULTIFACTORIEL', description: 'Crises neurologiques récurrentes' },
  { nom: 'Asthme',                         transmission: 'MULTIFACTORIEL', description: 'Maladie respiratoire inflammatoire' },
  { nom: 'Lupus érythémateux',             transmission: 'MULTIFACTORIEL', description: 'Maladie auto-immune systémique' },
  { nom: 'Polyarthrite rhumatoïde',        transmission: 'MULTIFACTORIEL', description: 'Inflammation articulaire chronique' },
  { nom: 'Obésité',                        transmission: 'MULTIFACTORIEL', description: 'Composante génétique et environnementale' },

  // Chromosomiques
  { nom: 'Trisomie 21',                    transmission: 'CHROMOSOMIQUE',  description: 'Syndrome de Down' },
  { nom: 'Syndrome de Turner',             transmission: 'CHROMOSOMIQUE',  description: 'Monosomie X chez la femme' },
  { nom: 'Syndrome de Klinefelter',        transmission: 'CHROMOSOMIQUE',  description: 'XXY chez l\'homme' },
];

// ─── Degré de parenté (coefficient de parenté génétique) ───────────────────
export const DEGRE_PARENTE: Record<string, number> = {
  'Mère': 1, 'Père': 1, 'Sœur': 1, 'Frère': 1, 'Enfant': 1,
  'Grand-mère maternelle': 2, 'Grand-père maternel': 2,
  'Grand-mère paternelle': 2, 'Grand-père paternel': 2,
  'Tante maternelle': 2,  'Oncle maternel': 2,
  'Tante paternelle': 2,  'Oncle paternel': 2,
  'Cousine maternelle': 3, 'Cousin maternel': 3,
  'Cousine paternelle': 3, 'Cousin paternel': 3,
  'Conjoint(e)': 0,
  'Autre': 3,
};

// ─── Labels des modes de transmission ──────────────────────────────────────
export const MODE_TRANSMISSION_LABELS: Record<ModeTransmission, string> = {
  'DOMINANT':       'Autosomique dominant',
  'RECESSIF':       'Autosomique récessif',
  'X_LIE':          "Lié à l'X",
  'MULTIFACTORIEL': 'Multifactoriel',
  'CHROMOSOMIQUE':  'Chromosomique',
};

// ─── Groupes de liens de parenté ───────────────────────────────────────────
export const LIENS_PARENTE_GROUPES = [
  { groupe: 'Famille directe',  liens: ['Mère', 'Père', 'Sœur', 'Frère', 'Enfant'] },
  { groupe: 'Côté maternel',    liens: ['Grand-mère maternelle', 'Grand-père maternel', 'Tante maternelle', 'Oncle maternel', 'Cousine maternelle', 'Cousin maternel'] },
  { groupe: 'Côté paternel',    liens: ['Grand-mère paternelle', 'Grand-père paternel', 'Tante paternelle', 'Oncle paternel', 'Cousine paternelle', 'Cousin paternel'] },
  { groupe: 'Conjoint(e)',      liens: ['Conjoint(e)'] },
  { groupe: 'Autre',            liens: ['Autre'] },
];

const LIEN_COTE_MAP: Record<string, MembreFamille['cote']> = {
  'Mère': 'MATERNEL', 'Grand-mère maternelle': 'MATERNEL', 'Grand-père maternel': 'MATERNEL',
  'Tante maternelle': 'MATERNEL', 'Oncle maternel': 'MATERNEL',
  'Cousine maternelle': 'MATERNEL', 'Cousin maternel': 'MATERNEL',
  'Père': 'PATERNEL', 'Grand-mère paternelle': 'PATERNEL', 'Grand-père paternel': 'PATERNEL',
  'Tante paternelle': 'PATERNEL', 'Oncle paternel': 'PATERNEL',
  'Cousine paternelle': 'PATERNEL', 'Cousin paternel': 'PATERNEL',
  'Conjoint(e)': 'CONJOINT',
};

export function getCoteFromLien(lien: string): MembreFamille['cote'] {
  return LIEN_COTE_MAP[lien] ?? 'AUTRE';
}

export function getFamilleKey(patienteId: string): string {
  return `famille_${patienteId}`;
}

// Noms des maladies pour le formulaire (regroupés par mode de transmission)
export const RISQUES_PAR_GROUPE = [
  { groupe: 'Autosomiques dominantes',  noms: MALADIES_HEREDITAIRES.filter(m => m.transmission === 'DOMINANT').map(m => m.nom) },
  { groupe: 'Autosomiques récessives',  noms: MALADIES_HEREDITAIRES.filter(m => m.transmission === 'RECESSIF').map(m => m.nom) },
  { groupe: "Liées à l'X",              noms: MALADIES_HEREDITAIRES.filter(m => m.transmission === 'X_LIE').map(m => m.nom) },
  { groupe: 'Multifactorielles',        noms: MALADIES_HEREDITAIRES.filter(m => m.transmission === 'MULTIFACTORIEL').map(m => m.nom) },
  { groupe: 'Chromosomiques',           noms: MALADIES_HEREDITAIRES.filter(m => m.transmission === 'CHROMOSOMIQUE').map(m => m.nom) },
  { groupe: 'Autre',                    noms: ['Autre'] },
];
