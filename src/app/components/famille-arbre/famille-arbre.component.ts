import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { FamilleService } from '../../services/famille.service';
import { AuthService } from '../../services/auth.service';
import { PatientService } from '../../services/patient.service';
import { RisqueHereditaireService } from '../../services/risque-hereditaire.service';
import {
  MembreFamille, RisqueBiologique, RisqueHereditaire,
  LIENS_PARENTE_GROUPES, RISQUES_PAR_GROUPE, MALADIES_HEREDITAIRES,
  MODE_TRANSMISSION_LABELS, ModeTransmission, getCoteFromLien
} from '../../models/famille.model';
import { Patiente } from '../../models/patient.model';
import { Medecin } from '../../models/auth.model';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { SidebarStateService } from '../../services/sidebar-state.service';

@Component({
  selector: 'app-famille-arbre',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, SidebarComponent],
  templateUrl: './famille-arbre.component.html',
  styleUrl: './famille-arbre.component.css'
})
export class FamilleArbreComponent implements OnInit {

  patienteId = '';
  patiente: Patiente | null = null;
  medecin: Medecin | null = null;
  membres: MembreFamille[] = [];
  loading = false;
  errorMessage = '';

  liensParenteGroupes = LIENS_PARENTE_GROUPES;
  risquesParGroupe = RISQUES_PAR_GROUPE;
  modeTransmissionLabels = MODE_TRANSMISSION_LABELS;

  // Formulaire ajout membre
  showFormMembre = false;
  nouveauMembre: Partial<MembreFamille> = { prenom: '', nom: '', lienParente: '', risquesBiologiques: [] };

  // Formulaire ajout risque
  membreSelectionne: MembreFamille | null = null;
  showFormRisque = false;
  nouveauRisque: Partial<RisqueBiologique> = { nom: '', gravite: 'MODERE', modeTransmission: undefined };
  autreRisque = '';
  modeTransmissionAutoDetecte: string | null = null;

  // Détail d'un membre
  membreDetail: MembreFamille | null = null;

  // Analyse héréditaire
  risquesHereditaires: RisqueHereditaire[] = [];
  showAnalyse = true;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private familleService: FamilleService,
    private patientService: PatientService,
    private authService: AuthService,
    private risqueService: RisqueHereditaireService,
    public sidebarState: SidebarStateService
  ) {}

  ngOnInit(): void {
    this.authService.medecin$.subscribe(m => this.medecin = m);
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) { this.router.navigate(['/patientes']); return; }
    this.patienteId = id;
    this.patientService.getPatiente(this.patienteId).subscribe(p => this.patiente = p);
    this.chargerFamille();
  }

  chargerFamille(): void {
    this.loading = true;
    this.familleService.getArbre(this.patienteId).subscribe(
      (membres) => {
        this.membres = membres;
        this.risquesHereditaires = this.risqueService.calculerRisques(membres);
        this.loading = false;
      },
      (error) => {
        console.error('Erreur chargement famille:', error);
        this.loading = false;
      }
    );
  }

  // ─── Getters groupes ────────────────────────────────────────────────────
  get cotesMaternel() { return this.membres.filter(m => m.cote === 'MATERNEL'); }
  get cotesPaternel() { return this.membres.filter(m => m.cote === 'PATERNEL'); }
  get cotesConjoint() { return this.membres.filter(m => m.cote === 'CONJOINT'); }
  get cotesAutre()    { return this.membres.filter(m => m.cote === 'AUTRE');    }

  // ─── Ajout membre ───────────────────────────────────────────────────────
  ajouterMembre(): void {
    if (!this.nouveauMembre.nom || !this.nouveauMembre.lienParente) return;
    this.loading = true;
    this.errorMessage = '';
    this.familleService.ajouterMembre(this.patienteId, {
      prenom: this.nouveauMembre.prenom ?? '',
      nom: this.nouveauMembre.nom!,
      lienParente: this.nouveauMembre.lienParente!,
      cote: getCoteFromLien(this.nouveauMembre.lienParente!),
      dateNaissance: this.nouveauMembre.dateNaissance,
      risquesBiologiques: []
    }).subscribe(
      () => {
        this.chargerFamille();
        this.showFormMembre = false;
        this.nouveauMembre = { prenom: '', nom: '', lienParente: '', risquesBiologiques: [] };
      },
      (error) => {
        this.errorMessage = `Erreur ${error.status} : ${error.error?.message || error.message || JSON.stringify(error.error)}`;
        this.loading = false;
      }
    );
  }

  // ─── Suppression membre ─────────────────────────────────────────────────
  supprimerMembre(id: string): void {
    if (!confirm('Supprimer ce membre ?')) return;
    this.loading = true;
    this.familleService.supprimerMembre(this.patienteId, id).subscribe(
      () => { this.chargerFamille(); if (this.membreDetail?.id === id) this.membreDetail = null; },
      () => { this.loading = false; }
    );
  }

  // ─── Gestion risque ─────────────────────────────────────────────────────
  ouvrirDetail(membre: MembreFamille): void {
    this.membreDetail = membre;
    this.showFormRisque = false;
  }

  ouvrirFormRisque(membre: MembreFamille): void {
    this.membreSelectionne = membre;
    this.membreDetail = membre;
    this.nouveauRisque = { nom: '', gravite: 'MODERE', modeTransmission: undefined };
    this.modeTransmissionAutoDetecte = null;
    this.autreRisque = '';
    this.showFormRisque = true;
  }

  onMaladieChange(): void {
    const nom = this.nouveauRisque.nom;
    const ref = MALADIES_HEREDITAIRES.find(m => m.nom === nom);
    if (ref) {
      this.nouveauRisque.modeTransmission = ref.transmission;
      this.modeTransmissionAutoDetecte = this.modeTransmissionLabels[ref.transmission];
    } else {
      this.nouveauRisque.modeTransmission = undefined;
      this.modeTransmissionAutoDetecte = null;
    }
  }

  ajouterRisque(): void {
    if (!this.membreSelectionne) return;
    const nom = this.nouveauRisque.nom === 'Autre' ? this.autreRisque : this.nouveauRisque.nom!;
    this.loading = true;
    this.familleService.ajouterRisque(this.patienteId, this.membreSelectionne.id, {
      nom,
      gravite: this.nouveauRisque.gravite!,
      modeTransmission: this.nouveauRisque.modeTransmission
    }).subscribe(
      () => {
        this.chargerFamille();
        const id = this.membreSelectionne!.id;
        setTimeout(() => { this.membreDetail = this.membres.find(m => m.id === id) ?? null; }, 300);
        this.showFormRisque = false;
        this.nouveauRisque = { nom: '', gravite: 'MODERE', modeTransmission: undefined };
        this.autreRisque = '';
        this.modeTransmissionAutoDetecte = null;
      },
      () => { this.loading = false; }
    );
  }

  supprimerRisque(membreId: string, risqueId: string): void {
    this.loading = true;
    this.familleService.supprimerRisque(this.patienteId, membreId, risqueId).subscribe(
      () => { this.chargerFamille(); setTimeout(() => { this.membreDetail = this.membres.find(m => m.id === membreId) ?? null; }, 300); },
      () => { this.loading = false; }
    );
  }

  // ─── Helpers ────────────────────────────────────────────────────────────
  getBadgeGravite(gravite: string): string {
    return gravite === 'ELEVE' ? 'badge-danger' : gravite === 'MODERE' ? 'badge-warning' : 'badge-low';
  }

  getNiveauClass(niveau: string): string {
    return niveau === 'ELEVE' ? 'niveau-eleve' : niveau === 'MODERE' ? 'niveau-modere' : 'niveau-faible';
  }

  getTransmissionClass(t: ModeTransmission): string {
    return `tx-${t.toLowerCase().replace('_', '-')}`;
  }

  retour(): void { this.router.navigate(['/patientes', this.patienteId]); }
}
