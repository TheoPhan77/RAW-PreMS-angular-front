import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { VisiteService } from '../../services/visite.service';
import { AuthService } from '../../services/auth.service';
import { PatientService } from '../../services/patient.service';
import { Visite, CreateVisiteRequest } from '../../models/visite.model';
import { Medecin } from '../../models/auth.model';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { SidebarStateService } from '../../services/sidebar-state.service';

@Component({
  selector: 'app-visites-historique',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, SidebarComponent],
  templateUrl: './visites-historique.component.html',
  styleUrl: './visites-historique.component.css'
})
export class VisitesHistoriqueComponent implements OnInit {

  medecin: Medecin | null = null;
  visites: Visite[] = [];
  grossesseId = 0;
  patienteId: string | number = 0;
  nomPatiente = '';
  numeroGrossesse = 0;
  isLoading = true;
  errorMessage = '';

  visiteEnEdition: Visite | null = null;
  titreEdition = '';
  notesEdition = '';
  dateEdition = '';
  showExamenEdition = false;
  examenEdition: Partial<CreateVisiteRequest> = {};
  mesuresEdition = [
    { code: 'POIDS',         label: 'Poids',              unite: 'kg',   type: 'num',   actif: false, valeurNum: undefined as number | undefined, valeurTexte: '' },
    { code: 'TAILLE',        label: 'Taille',             unite: 'cm',   type: 'num',   actif: false, valeurNum: undefined as number | undefined, valeurTexte: '' },
    { code: 'TENSION',       label: 'Tension artérielle', unite: 'mmHg', type: 'texte', actif: false, valeurNum: undefined as number | undefined, valeurTexte: '' },
    { code: 'FREQ_CARDIAQUE',label: 'Fréquence cardiaque',unite: 'bpm',  type: 'num',   actif: false, valeurNum: undefined as number | undefined, valeurTexte: '' },
  ];
  isSaving = false;
  editError = '';

  constructor(
    private route: ActivatedRoute,
    private visiteService: VisiteService,
    private authService: AuthService,
    private patientService: PatientService,
    private router: Router,
    public sidebarState: SidebarStateService
  ) {}

  ngOnInit(): void {
    this.authService.medecin$.subscribe(m => this.medecin = m);

    this.grossesseId = Number(this.route.snapshot.paramMap.get('grossesseId'));
    this.patienteId = this.route.snapshot.queryParamMap.get('patienteId') ?? 0;

    if (this.patienteId) {
      this.patientService.getPatiente(String(this.patienteId)).subscribe({
        next: (p) => {
          this.nomPatiente = p.nomComplet;
          const idx = (p.grossesses || []).findIndex(g => g.id === this.grossesseId);
          this.numeroGrossesse = idx >= 0 ? idx + 1 : 0;
        },
        error: () => {}
      });
    }

    this.visiteService.getVisitesGrossesse(this.grossesseId).subscribe({
      next: (data) => {
        this.visites = data.sort((a, b) =>
          new Date(b.dateVisite).getTime() - new Date(a.dateVisite).getTime()
        );
        this.isLoading = false;

        // Si patienteId manquait dans l'URL, le récupérer depuis la première visite
        if (!this.patienteId || this.patienteId === 0 || this.patienteId === '0') {
          const pid = data.find(v => v.patienteId)?.patienteId;
          if (pid) {
            this.patienteId = pid;
            this.patientService.getPatiente(pid).subscribe({
              next: (p) => {
                this.nomPatiente = p.nomComplet;
                const idx = (p.grossesses || []).findIndex(g => g.id === this.grossesseId);
                this.numeroGrossesse = idx >= 0 ? idx + 1 : 0;
              },
              error: () => {}
            });
          }
        }
      },
      error: () => {
        this.isLoading = false;
        this.errorMessage = 'Impossible de charger les visites.';
      }
    });
  }

  nouvelleVisite(): void {
    const params: any = { grossesseId: this.grossesseId };
    if (this.patienteId && this.patienteId !== 0 && this.patienteId !== '0') {
      params.patienteId = this.patienteId;
    }
    this.router.navigate(['/visites/nouvelle'], { queryParams: params });
  }

  commencerEdition(visite: Visite): void {
    this.visiteEnEdition = visite;
    this.titreEdition = visite.titre ?? '';
    this.notesEdition = visite.notes ?? '';
    this.dateEdition = visite.dateVisite ? visite.dateVisite.split('T')[0] : new Date().toISOString().split('T')[0];
    this.editError = '';
    this.showExamenEdition = false;
    this.examenEdition = {
      saignements: visite.saignements,
      fievre: visite.fievre,
      febriciteMesure: visite.febriciteMesure,
      ecoulementLiquide: visite.ecoulementLiquide,
      depigmentationPeau: visite.depigmentationPeau,
      htaSystolique: visite.htaSystolique,
      htaDiastolique: visite.htaDiastolique,
      perimetreBrachial: visite.perimetreBrachial,
      hauteurUterine: visite.hauteurUterine,
      positionFoetus: visite.positionFoetus,
      drepanocytose: visite.drepanocytose,
      diabetePreexistant: visite.diabetePreexistant,
      diabetePreexistantGlycemie: visite.diabetePreexistantGlycemie,
      diabeteGestationnel: visite.diabeteGestationnel,
      diabeteGestionnelDesc: visite.diabeteGestionnelDesc
    };
    this.mesuresEdition.forEach(m => {
      const existing = visite.mesures?.find(vm => vm.code === m.code);
      m.actif = !!existing;
      m.valeurNum = existing?.valeurNum;
      m.valeurTexte = existing?.valeurTexte ?? '';
    });
  }

  annulerEdition(): void {
    this.visiteEnEdition = null;
    this.notesEdition = '';
  }

  sauvegarderEdition(): void {
    if (!this.visiteEnEdition) return;
    this.isSaving = true;
    this.editError = '';

    const payload: CreateVisiteRequest = {
      grossesseId: this.visiteEnEdition.grossesseId,
      titre: this.titreEdition || undefined,
      notes: this.notesEdition,
      dateVisite: this.dateEdition,
      mesures: this.mesuresEdition
        .filter(m => m.actif)
        .map(m => ({
          code: m.code,
          valeurNum: m.type === 'num' ? m.valeurNum : undefined,
          valeurTexte: m.type === 'texte' ? m.valeurTexte : undefined,
          unite: m.unite
        })),
      ...this.examenEdition
    };

    console.log('[Payload envoyé] titre:', this.titreEdition, '| payload.titre:', payload.titre);
    this.visiteService.modifierVisite(this.visiteEnEdition.id, payload).subscribe({
      next: (updated) => {
        console.log('[Modification] titre reçu:', updated?.titre ?? '⚠️ NULL/UNDEFINED');
        console.log('[Modification] Réponse complète:', JSON.stringify(updated));
        const idx = this.visites.findIndex(v => v.id === updated.id);
        if (idx !== -1) this.visites = this.visites.map((v, i) => i === idx ? updated : v);
        this.visiteEnEdition = null;
        this.isSaving = false;
      },
      error: (err) => {
        this.isSaving = false;
        const detail = err?.error?.message || err?.error || '';
        this.editError = `Erreur ${err?.status ?? ''} lors de la modification.${detail ? ' — ' + detail : ''}`;
        console.error('[VisitesHistorique] Erreur modification:', err);
      }
    });
  }

  getValeurMesure(visite: Visite, code: string): string {
    const m = visite.mesures?.find(m => m.code === code);
    if (!m) return '—';
    if (m.valeurNum !== undefined && m.valeurNum !== null) return `${m.valeurNum} ${m.unite ?? ''}`;
    if (m.valeurTexte) return `${m.valeurTexte} ${m.unite ?? ''}`;
    return '—';
  }

  // Retour vers la fiche patiente si on a l'id, sinon vers la liste
  retour(): void {
    if (this.patienteId) {
      this.router.navigate(['/patientes', this.patienteId]);
    } else {
      this.router.navigate(['/patientes']);
    }
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
