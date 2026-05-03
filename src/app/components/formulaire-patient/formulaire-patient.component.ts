import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { PatientService } from '../../services/patient.service';
import { QuestionnaireService } from '../../services/questionnaire.service';
import { AuthService } from '../../services/auth.service';
import { Patiente, Grossesse } from '../../models/patient.model';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { Questionnaire, ANTECEDENTS_MEDICAUX, ANTECEDENTS_OBSTETRICAUX, STATUT_VACCIN_LABELS } from '../../models/questionnaire.model';
import { Medecin } from '../../models/auth.model';

@Component({
  selector: 'app-formulaire-patient',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, SidebarComponent],
  templateUrl: './formulaire-patient.component.html',
  styleUrl: './formulaire-patient.component.css'
})
export class FormulairePatientComponent implements OnInit {

  medecin: Medecin | null = null;
  patiente: Patiente | null = null;
  grossesse: Grossesse | null = null;
  patienteId = '';
  grossesseId = 0;

  isLoading = true;
  isSaving = false;
  errorMessage = '';
  successMessage = '';

  // Sections du formulaire (onglets)
  section: 'examens' | 'vaccinations' | 'conclusion' = 'examens';

  // Questionnaire
  q: Questionnaire = { patienteId: '', grossesseId: 0 };

  // Listes de référence
  antecedentsMedicauxRef = ANTECEDENTS_MEDICAUX;
  antecedentsObstetrRef = ANTECEDENTS_OBSTETRICAUX;
  statuts = STATUT_VACCIN_LABELS;

  // Sélection des antécédents (checkboxes)
  antMedSelec: Record<string, boolean> = {};
  antObsSelec: Record<string, boolean> = {};

  // Vaccins personnalisés
  vaccinsAdditionnels: { nom: string; statut: string }[] = [];
  nouveauVaccin = { nom: '', statut: '' };

  get statutsKeys(): string[] {
    return Object.keys(this.statuts);
  }

  ajouterVaccin(): void {
    const nom = this.nouveauVaccin.nom.trim();
    if (!nom) return;
    this.vaccinsAdditionnels = [...this.vaccinsAdditionnels, { nom, statut: this.nouveauVaccin.statut }];
    this.nouveauVaccin = { nom: '', statut: '' };
  }

  supprimerVaccin(i: number): void {
    this.vaccinsAdditionnels = this.vaccinsAdditionnels.filter((_, idx) => idx !== i);
  }

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private patientService: PatientService,
    private questionnaireService: QuestionnaireService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.authService.medecin$.subscribe(m => this.medecin = m);
    this.patienteId = this.route.snapshot.paramMap.get('patienteId') || '';
    const gid = this.route.snapshot.paramMap.get('grossesseId');
    this.grossesseId = gid ? parseInt(gid, 10) : 0;

    if (!this.patienteId || !this.grossesseId) {
      this.errorMessage = 'Informations manquantes.';
      this.isLoading = false;
      return;
    }
    this.charger();
  }

  onTraitementsChange(value: string): void {
    this.q.traitementsMedicaux = value.split('\n').filter(t => t.trim() !== '');
  }

  charger(): void {
    this.patientService.getPatiente(this.patienteId).subscribe({
      next: (p) => {
        this.patiente = p;
        this.grossesse = p.grossesses?.find(g => g.id === this.grossesseId) || null;
        this.chargerQuestionnaire();
      },
      error: () => { this.errorMessage = 'Erreur chargement patiente.'; this.isLoading = false; }
    });
  }

  chargerQuestionnaire(): void {
    this.questionnaireService.getByGrossesse(this.grossesseId).subscribe({
      next: (q) => {
        this.q = q || { patienteId: this.patienteId, grossesseId: this.grossesseId };
        this.initExamens();
        (q.antecedentMedical || []).forEach(a => this.antMedSelec[a] = true);
        (q.antecedentObstetrique || []).forEach(a => this.antObsSelec[a] = true);
        try { this.vaccinsAdditionnels = JSON.parse(q.vaccinsAdditionnels || '[]'); } catch { this.vaccinsAdditionnels = []; }
        this.isLoading = false;
      },
      error: () => {
        this.q = { patienteId: this.patienteId, grossesseId: this.grossesseId };
        this.initExamens();
        this.isLoading = false;
      }
    });
  }

  private initExamens(): void {
    this.q.bandelette      = this.q.bandelette      || {};
    this.q.echographie     = this.q.echographie     || {};
    this.q.dosageBHCG      = this.q.dosageBHCG      || {};
    this.q.doseAgglutinines = this.q.doseAgglutinines || {};
  }

  sauvegarder(): void {
    this.isSaving = true;
    this.errorMessage = '';
    this.successMessage = '';

    // Reconstruire les listes d'antécédents depuis les checkboxes
    this.q.antecedentMedical    = Object.entries(this.antMedSelec).filter(([,v]) => v).map(([k]) => k);
    this.q.antecedentObstetrique = Object.entries(this.antObsSelec).filter(([,v]) => v).map(([k]) => k);
    this.q.modifieParId  = this.medecin?.identifiant;
    this.q.modifieParNom = this.medecin?.nom;
    this.q.vaccinsAdditionnels = this.vaccinsAdditionnels.length > 0
      ? JSON.stringify(this.vaccinsAdditionnels) : undefined;

    // Calculer IMC si poids + taille disponibles
    if (this.q.poids && this.q.taille) {
      const h = this.q.taille / 100;
      this.q.imc = Math.round((this.q.poids / (h * h)) * 10) / 10;
    }

    const save$ = this.q.id
      ? this.questionnaireService.mettreAJour(this.q.id, this.q)
      : this.questionnaireService.sauvegarder(this.patienteId, this.grossesseId, this.q);

    save$.subscribe({
      next: (saved) => {
        this.q = saved;
        this.successMessage = 'Formulaire sauvegardé.';
        this.isSaving = false;

        if (saved.niveauRisqueCalcule) {
          this.patientService.mettreAJourRisqueGrossesse(this.patienteId, this.grossesseId, saved.niveauRisqueCalcule)
            .subscribe({
              next: (g) => {
                if (this.grossesse) this.grossesse.niveauRisque = g.niveauRisque;
                this.successMessage = `Formulaire sauvegardé. Risque mis à jour : ${saved.niveauRisqueCalcule}`;
              },
              error: () => { /* risque non bloquant */ }
            });
        }
      },
      error: (err) => {
        this.errorMessage = err.error?.message || 'Erreur lors de la sauvegarde.';
        this.isSaving = false;
      }
    });
  }

  valider(): void {
    if (!this.q.id) { this.errorMessage = 'Sauvegardez d\'abord le formulaire.'; return; }
    this.questionnaireService.valider(this.q.id).subscribe({
      next: () => { this.q.statut = 'VALIDE'; this.successMessage = 'Questionnaire validé.'; },
      error: () => { this.errorMessage = 'Erreur lors de la validation.'; }
    });
  }

  getAgeGrossesse(): string {
    if (!this.grossesse?.dateDebut) return '—';
    const s = Math.floor((Date.now() - new Date(this.grossesse.dateDebut).getTime()) / (7 * 24 * 60 * 60 * 1000));
    return `${s} SA`;
  }

  get isPrincipal(): boolean { return this.authService.isPrincipal(); }

  retour(): void { this.router.navigate(['/patientes', this.patienteId]); }

  logout(): void { this.authService.logout(); this.router.navigate(['/login']); }
}
