import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { PatientService } from '../../services/patient.service';
import { QuestionnaireService } from '../../services/questionnaire.service';
import { Patiente } from '../../models/patient.model';
import { Questionnaire, ANTECEDENTS_MEDICAUX, ANTECEDENTS_OBSTETRICAUX } from '../../models/questionnaire.model';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { SidebarStateService } from '../../services/sidebar-state.service';

const ADDICTIONS_PREDEFINIES = ['Alcool', 'Drogues', 'Mutilations génitales', 'Maltraitance'];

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
  addictionsSelec: Record<string, boolean> = {};

  antecedentsMedicauxRef = ANTECEDENTS_MEDICAUX;
  antecedentsObstetrRef  = ANTECEDENTS_OBSTETRICAUX;

  nouvelAntMed = '';
  nouvelAntObs = '';
  nouvelleAddiction = '';

  get antecedentsMedicauxTous(): string[] {
    const custom = Object.keys(this.antMedSelec).filter(k => !this.antecedentsMedicauxRef.includes(k));
    return [...this.antecedentsMedicauxRef, ...custom];
  }

  get antecedentsObstetrTous(): string[] {
    const custom = Object.keys(this.antObsSelec).filter(k => !this.antecedentsObstetrRef.includes(k));
    return [...this.antecedentsObstetrRef, ...custom];
  }

  get addictionsTous(): string[] {
    const custom = Object.keys(this.addictionsSelec).filter(k => !ADDICTIONS_PREDEFINIES.includes(k));
    return [...ADDICTIONS_PREDEFINIES, ...custom];
  }

  ajouterAntMed(): void {
    const val = this.nouvelAntMed.trim();
    if (!val) return;
    this.antMedSelec[val] = true;
    this.nouvelAntMed = '';
  }

  supprimerAntMed(k: string): void {
    delete this.antMedSelec[k];
  }

  ajouterAntObs(): void {
    const val = this.nouvelAntObs.trim();
    if (!val) return;
    this.antObsSelec[val] = true;
    this.nouvelAntObs = '';
  }

  supprimerAntObs(k: string): void {
    delete this.antObsSelec[k];
  }

  ajouterAddiction(): void {
    const val = this.nouvelleAddiction.trim();
    if (!val) return;
    this.addictionsSelec[val] = true;
    this.nouvelleAddiction = '';
  }

  supprimerAddiction(k: string): void {
    delete this.addictionsSelec[k];
  }

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private patientService: PatientService,
    private questionnaireService: QuestionnaireService,
    public sidebarState: SidebarStateService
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
              this.syncAntecedentsFromEntity(q);
              this.syncTraitementsMedicauxFromEntity(q);
              // Initialiser addictions depuis les booleans existants
              this.addictionsSelec = {
                'Alcool': q.alcool || false,
                'Drogues': q.drogues || false,
                'Mutilations génitales': q.mutilations || false,
                'Maltraitance': q.maltraitance || false,
              };
              // Ajouter les items personnalisés
              (q.addictionsAutres || '').split('\n').filter(Boolean)
                .forEach(a => this.addictionsSelec[a] = true);
            } else {
              this.q = { patienteId: this.patienteId, grossesseId: 0 };
              this.addictionsSelec = {
                'Alcool': false, 'Drogues': false,
                'Mutilations génitales': false, 'Maltraitance': false
              };
            }
            this.isLoading = false;
          },
          error: () => {
            this.q = { patienteId: this.patienteId, grossesseId: 0 };
            this.addictionsSelec = {
              'Alcool': false, 'Drogues': false,
              'Mutilations génitales': false, 'Maltraitance': false
            };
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

    this.q.antecedentMedical     = Object.entries(this.antMedSelec).filter(([,v]) => v).map(([k]) => k);
    this.q.antecedentObstetrique = Object.entries(this.antObsSelec).filter(([,v]) => v).map(([k]) => k);

    // Mapper les addictions vers les booleans + champ custom
    this.q.alcool      = this.addictionsSelec['Alcool'] || false;
    this.q.drogues     = this.addictionsSelec['Drogues'] || false;
    this.q.mutilations = this.addictionsSelec['Mutilations génitales'] || false;
    this.q.maltraitance = this.addictionsSelec['Maltraitance'] || false;
    const customAddictions = Object.keys(this.addictionsSelec)
      .filter(k => !ADDICTIONS_PREDEFINIES.includes(k) && this.addictionsSelec[k]);
    this.q.addictionsAutres = customAddictions.join('\n') || undefined;

    const save$ = this.q.id
      ? this.questionnaireService.mettreAJour(this.q.id, this.q)
      : this.questionnaireService.sauvegarderDossier(this.patienteId, this.q);

    save$.subscribe({
      next: (saved) => {
        this.q = saved;
        this.syncAntecedentsFromEntity(saved);
        this.syncTraitementsMedicauxFromEntity(saved);
        this.successMessage = 'Dossier sauvegardé.';
        this.isSaving = false;
      },
      error: () => { this.errorMessage = 'Erreur lors de la sauvegarde.'; this.isSaving = false; }
    });
  }
  private syncAntecedentsFromEntity(q: Questionnaire): void {
    this.antMedSelec = {};
    this.antObsSelec = {};

    const medFromDto = q.antecedentMedical || [];
    const obsFromDto = q.antecedentObstetrique || [];
    const medFromEntity = ((q as any).antecedentsMedicaux as Array<{ antecedent?: string }> | undefined) || [];
    const obsFromEntity = ((q as any).antecedentsObstetrique as Array<{ antecedent?: string }> | undefined) || [];

    [...medFromDto, ...medFromEntity.map(a => a.antecedent || '').filter(Boolean)]
      .forEach(a => this.antMedSelec[a] = true);

    [...obsFromDto, ...obsFromEntity.map(a => a.antecedent || '').filter(Boolean)]
      .forEach(a => this.antObsSelec[a] = true);
  }
  private syncTraitementsMedicauxFromEntity(q: Questionnaire): void {
    const traitementsEntity = (q as any).traitements as Array<{ traitement?: string }> | undefined;
    if (Array.isArray(traitementsEntity)) {
      this.q.traitementsMedicaux = traitementsEntity
        .map(t => t.traitement?.trim())
        .filter((t): t is string => !!t);
    }
  }
  retour(): void { this.router.navigate(['/patientes', this.patienteId]); }
}

