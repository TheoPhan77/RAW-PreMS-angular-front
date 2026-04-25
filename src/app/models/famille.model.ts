// Modèle pour un membre de la famille
export interface MembreFamille {
  id: string;           // UUID généré côté backend
  prenom: string;
  nom: string;
  lienParente: string;  // ex: "Mère", "Père", "Sœur", "Grand-mère maternelle"...
  cote: 'MATERNEL' | 'PATERNEL' | 'CONJOINT' | 'AUTRE';
  dateNaissance?: string;
  risquesBiologiques: RisqueBiologique[];
  parentId?: string;    // ID du parent dans l'arbre (pour construire la hiérarchie)
}

export interface RisqueBiologique {
  id: string;
  nom: string;          // ex: "Diabète", "Hypertension", "Trisomie 21"
  gravite: 'FAIBLE' | 'MODERE' | 'ELEVE';
}

// Clé localStorage pour persister l'arbre par patiente
export function getFamilleKey(patienteId: string): string {
  return `famille_${patienteId}`;
}

export const LIENS_PARENTE = [
  'Mère', 'Père', 'Sœur', 'Frère',
  'Grand-mère maternelle', 'Grand-père maternel',
  'Grand-mère paternelle', 'Grand-père paternel',
  'Tante', 'Oncle', 'Cousine', 'Cousin', 'Autre'
];

export const RISQUES_COMMUNS = [
  'Diabète type 1', 'Diabète type 2', 'Hypertension',
  'Cardiopathie', 'Cancer du sein', 'Cancer colorectal',
  'Trisomie 21', 'Dépression', 'Schizophrénie',
  'Épilepsie', 'Asthme', 'Lupus', 'Autre'
];
