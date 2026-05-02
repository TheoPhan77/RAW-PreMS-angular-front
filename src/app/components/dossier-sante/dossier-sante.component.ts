import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { PatientService } from '../../services/patient.service';
import { QuestionnaireService } from '../../services/questionnaire.service';
import { Patiente } from '../../models/patient.model';
import { Questionnaire, ANTECEDENTS_MEDICAUX, ANTECEDENTS_OBSTETRICAUX, STATUT_VACCIN_LABELS } from '../../models/questionnaire.model';
import { SidebarComponent } from '../sidebar/sidebar.component';

@Component({
  selector: 'app-dossier-sante',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, SidebarComponent],
  templateUrl: './dossier-sante.component.html',
  styleUrl: './dossier-sante.component.css'
})
export class DossierSanteComponent implements OnInit {

  patiente: Patiente | null = null;
  patienteId = '';
  section: 'identification' | 'antecedents' = 'identification';

  isLoading = true;
  isSaving = false;
  errorMessage = '';
  successMessage = '';

  q: Questionnaire = { patienteId: '', grossesseId: 0 };
  antMedSelec: Record<string, boolean> = {};
  antObsSelec: Record<string, boolean> = {};

  antecedentsMedicauxRef = ANTECEDENTS_MEDICAUX;
  antecedentsObstetrRef  = ANTECEDENTS_OBSTETRICAUX;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private patientService: PatientService,
    private questionnaireService: QuestionnaireService
  ) {}

  ngOnInit(): void {
    this.patienteId = this.route.snapshot.paramMap.get('id') || '';
    if (!this.patienteId) { this.errorMessage = 'ID patiente manquant.'; this.isLoading = false; return; }
    this.charger();
  }

  charger(): void {
    this.patientService.getPatiente(this.patienteId).subscribe({
      next: (p) => {
        this.patiente = p;
        this.questionnaireService.getDossierPatiente(this.patienteId).subscribe({
          next: (q) => {
            if (q) {
              this.q = q;
              (q.antecedentMedical || []).forEach(a => this.antMedSelec[a] = true);
              (q.antecedentObstetrique || []).forEach(a => this.antObsSelec[a] = true);
            } else {
              this.q = { patienteId: this.patienteId, grossesseId: 0 };
            }
            this.isLoading = false;
          },
          error: () => {
            this.q = { patienteId: this.patienteId, grossesseId: 0 };
            this.isLoading = false;
          }
        });
      },
      error: () => { this.errorMessage = 'Erreur chargement patiente.'; this.isLoading = false; }
    });
  }

  onTraitementsChange(value: string): void {
    this.q.traitementsMedicaux = value.split('\n').filter(t => t.trim() !== '');
  }

  sauvegarder(): void {
    this.isSaving = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.q.antecedentMedical    = Object.entries(this.antMedSelec).filter(([,v]) => v).map(([k]) => k);
    this.q.antecedentObstetrique = Object.entries(this.antObsSelec).filter(([,v]) => v).map(([k]) => k);

    const save$ = this.q.id
      ? this.questionnaireService.mettreAJour(this.q.id, this.q)
      : this.questionnaireService.sauvegarderDossier(this.patienteId, this.q);

    save$.subscribe({
      next: (saved) => { this.q = saved; this.successMessage = 'Dossier sauvegardé.'; this.isSaving = false; },
      error: () => { this.errorMessage = 'Erreur lors de la sauvegarde.'; this.isSaving = false; }
    });
  }

  retour(): void { this.router.navigate(['/patientes', this.patienteId]); }
}
