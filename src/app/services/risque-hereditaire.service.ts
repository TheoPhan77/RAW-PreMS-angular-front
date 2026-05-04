import { Injectable } from '@angular/core';
import { MembreFamille, RisqueHereditaire, MALADIES_HEREDITAIRES, DEGRE_PARENTE, ModeTransmission } from '../models/famille.model';

@Injectable({ providedIn: 'root' })
export class RisqueHereditaireService {

  calculerRisques(membres: MembreFamille[]): RisqueHereditaire[] {
    // Collecter toutes les maladies présentes dans la famille
    const maladiesMap = new Map<string, Array<{ lien: string; degre: number; gravite: string }>>();

    for (const membre of membres) {
      const degre = DEGRE_PARENTE[membre.lienParente] ?? 3;
      if (degre === 0) continue; // conjoint : pas de lien génétique

      for (const risque of (membre.risquesBiologiques ?? [])) {
        if (!maladiesMap.has(risque.nom)) maladiesMap.set(risque.nom, []);
        maladiesMap.get(risque.nom)!.push({ lien: membre.lienParente, degre, gravite: risque.gravite });
      }
    }

    const resultats: RisqueHereditaire[] = [];

    for (const [maladie, atteints] of maladiesMap.entries()) {
      const ref = MALADIES_HEREDITAIRES.find(m => m.nom === maladie);
      const transmission: ModeTransmission = ref?.transmission ?? 'MULTIFACTORIEL';
      const risque = this.calculerParTransmission(transmission, atteints, membres);

      resultats.push({
        maladie,
        transmission,
        transmissionLabel: this.labelTransmission(transmission),
        niveau: risque.niveau,
        pourcentageEstime: risque.pourcentage,
        membresAtteints: atteints.map(a => ({ lien: a.lien, gravite: a.gravite })),
        explication: risque.explication,
        recommandation: this.recommandation(transmission, risque.niveau),
      });
    }

    // Trier : risques élevés en premier
    return resultats.sort((a, b) => {
      const order = { 'ELEVE': 0, 'MODERE': 1, 'FAIBLE': 2 };
      return order[a.niveau] - order[b.niveau];
    });
  }

  private calculerParTransmission(
    transmission: ModeTransmission,
    atteints: Array<{ lien: string; degre: number; gravite: string }>,
    tousLesMembres: MembreFamille[]
  ): { niveau: 'ELEVE' | 'MODERE' | 'FAIBLE'; pourcentage: number; explication: string } {

    switch (transmission) {

      case 'DOMINANT': {
        // Risque = 50% si parent atteint, 25% si grand-parent, 12.5% si cousin
        const maxDegre = Math.min(...atteints.map(a => a.degre));
        const pct = maxDegre === 1 ? 50 : maxDegre === 2 ? 25 : 12.5;
        const rel = atteints.find(a => a.degre === maxDegre)!.lien;
        return {
          pourcentage: pct,
          niveau: pct >= 40 ? 'ELEVE' : pct >= 20 ? 'MODERE' : 'FAIBLE',
          explication: `Mode autosomique dominant : ${rel} atteint(e). Risque de transmission directe ~${pct}%.`,
        };
      }

      case 'RECESSIF': {
        // Risque d'être porteur selon le degré le plus proche
        const minDegre = Math.min(...atteints.map(a => a.degre));
        let portage: number;
        let detail: string;
        if (minDegre === 1) {
          portage = 50;
          detail = 'parent ou fratrie atteint(e) — probabilité d\'être porteur ~50%';
        } else if (minDegre === 2) {
          portage = 25;
          detail = 'grand-parent ou oncle/tante atteint(e) — probabilité d\'être porteur ~25%';
        } else {
          portage = 12.5;
          detail = 'cousin(e) atteint(e) — probabilité d\'être porteur ~12.5%';
        }
        // Risque pour l'enfant si le conjoint est aussi porteur (~5% en population générale)
        const risqueEnfant = portage * 0.05 * 0.25;
        return {
          pourcentage: portage,
          niveau: portage >= 40 ? 'ELEVE' : portage >= 20 ? 'MODERE' : 'FAIBLE',
          explication: `Mode autosomique récessif : ${detail}. Risque pour l'enfant si le conjoint est porteur : ~${risqueEnfant.toFixed(1)}%.`,
        };
      }

      case 'X_LIE': {
        // Patiente féminine : portage obligatoire si père atteint
        const pereAtteint = atteints.some(a => a.lien === 'Père');
        const oncleMaternel = atteints.some(a => a.lien === 'Oncle maternel' || a.lien === 'Frère');
        let portage: number;
        let detail: string;
        if (pereAtteint) {
          portage = 100;
          detail = 'père atteint → portage obligatoire (100%)';
        } else if (oncleMaternel) {
          portage = 50;
          detail = 'oncle maternel ou frère atteint → risque de portage ~50%';
        } else {
          portage = 25;
          detail = 'antécédent familial lié à l\'X détecté';
        }
        return {
          pourcentage: portage,
          niveau: portage >= 80 ? 'ELEVE' : portage >= 40 ? 'MODERE' : 'FAIBLE',
          explication: `Maladie liée à l'X : ${detail}. Les fils d'une porteuse ont 50% de risque d'être atteints.`,
        };
      }

      case 'MULTIFACTORIEL': {
        // Risque de base ~10%, majoré selon nombre et proximité des membres atteints
        let multiplicateur = 1;
        for (const a of atteints) {
          if (a.degre === 1) multiplicateur += 2.0;
          else if (a.degre === 2) multiplicateur += 1.0;
          else multiplicateur += 0.5;
        }
        const base = 10;
        const pct = Math.min(Math.round(base * multiplicateur), 65);
        const nb = atteints.length;
        return {
          pourcentage: pct,
          niveau: pct >= 30 ? 'ELEVE' : pct >= 18 ? 'MODERE' : 'FAIBLE',
          explication: `Mode multifactoriel : ${nb} membre(s) atteint(s). Risque estimé ~${pct}% vs ~${base}% en population générale.`,
        };
      }

      case 'CHROMOSOMIQUE': {
        return {
          pourcentage: 0,
          niveau: 'MODERE',
          explication: `Anomalie chromosomique détectée dans la famille. Le risque dépend principalement de l'âge maternel — une consultation en génétique est recommandée.`,
        };
      }

      default:
        return { pourcentage: 5, niveau: 'FAIBLE', explication: 'Mode de transmission non déterminé.' };
    }
  }

  private labelTransmission(t: ModeTransmission): string {
    const labels: Record<ModeTransmission, string> = {
      'DOMINANT':       'Autosomique dominant',
      'RECESSIF':       'Autosomique récessif',
      'X_LIE':          'Lié à l\'X',
      'MULTIFACTORIEL': 'Multifactoriel',
      'CHROMOSOMIQUE':  'Chromosomique',
    };
    return labels[t] ?? t;
  }

  private recommandation(t: ModeTransmission, niveau: string): string {
    if (niveau === 'ELEVE') {
      if (t === 'DOMINANT') return 'Consultation en génétique recommandée. Test génétique à envisager.';
      if (t === 'RECESSIF') return 'Dépistage du portage pour la patiente et le conjoint recommandé.';
      if (t === 'X_LIE') return 'Consultation en génétique urgente. Diagnostic prénatal possible.';
      if (t === 'MULTIFACTORIEL') return 'Surveillance renforcée. Mesures préventives à discuter.';
      return 'Consultation spécialisée recommandée.';
    }
    if (niveau === 'MODERE') return 'Mentionner au dossier. Surveillance lors du suivi.';
    return 'Risque faible. À noter pour suivi de routine.';
  }
}
