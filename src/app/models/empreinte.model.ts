export interface Capteur {
  idCapteur: string;
  libelle: string;
  typeCapteur?: string;
  localisation?: string;
}

export interface Doigt {
  idDoigt: number;
  libelle: string;
  main: 'GAUCHE' | 'DROITE';
}

export interface EnrolementEmpreinte {
  id: { idPersonne: string; idCapteur: string; idDoigt: number };
  idEmpreinteCapteur: number;
  dateEnrolement?: string;
  idStatutEnrolement: number;
  capteur?: Capteur;
  doigt?: Doigt;
}

export interface CreateEnrolementRequest {
  idCapteur: string;
  idDoigt: number;
  idEmpreinteCapteur?: number;
}
