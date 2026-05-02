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
  isLoading = true;
  errorMessage = '';

  visiteEnEdition: Visite | null = null;
  notesEdition = '';
  isSaving = false;
  editError = '';

  constructor(
    private route: ActivatedRoute,
    private visiteService: VisiteService,
    private authService: AuthService,
    private patientService: PatientService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.authService.medecin$.subscribe(m => this.medecin = m);

    this.grossesseId = Number(this.route.snapshot.paramMap.get('grossesseId'));

    // Récupère patienteId depuis queryParam pour pouvoir revenir à la bonne fiche
    this.patienteId = this.route.snapshot.queryParamMap.get('patienteId') ?? 0;

    this.visiteService.getVisitesGrossesse(this.grossesseId).subscribe({
      next: (data) => {
        this.visites = data.sort((a, b) =>
          new Date(b.dateVisite).getTime() - new Date(a.dateVisite).getTime()
        );
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
        this.errorMessage = 'Impossible de charger les visites.';
      }
    });
  }

  nouvelleVisite(): void {
    this.router.navigate(['/visites/nouvelle'], {
      queryParams: { grossesseId: this.grossesseId, patienteId: this.patienteId }
    });
  }

  commencerEdition(visite: Visite): void {
    this.visiteEnEdition = visite;
    this.notesEdition = visite.notes ?? '';
    this.editError = '';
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
      notes: this.notesEdition,
      mesures: this.visiteEnEdition.mesures?.map(m => ({
        code: m.code,
        valeurNum: m.valeurNum,
        valeurTexte: m.valeurTexte,
        unite: m.unite
      }))
    };

    this.visiteService.modifierVisite(this.visiteEnEdition.id, payload).subscribe({
      next: (updated) => {
        const idx = this.visites.findIndex(v => v.id === updated.id);
        if (idx !== -1) this.visites[idx] = updated;
        this.visiteEnEdition = null;
        this.isSaving = false;
      },
      error: () => {
        this.isSaving = false;
        this.editError = 'Erreur lors de la modification.';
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
