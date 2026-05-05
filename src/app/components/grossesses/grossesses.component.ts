import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { PatientService } from '../../services/patient.service';
import { AuthService } from '../../services/auth.service';
import { Patiente, Grossesse } from '../../models/patient.model';
import { Medecin } from '../../models/auth.model';
import { HttpClient } from '@angular/common/http';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { SidebarStateService } from '../../services/sidebar-state.service';

@Component({
  selector: 'app-grossesses',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, SidebarComponent],
  templateUrl: './grossesses.component.html',
  styleUrl: './grossesses.component.css'
})
export class GrossessesComponent implements OnInit {

  patienteId: string = '';
  patiente: Patiente | null = null;
  medecin: Medecin | null = null;
  isLoading = true;
  errorMessage = '';

  // Grossesse en cours d'édition
  grossesseEnEdition: Grossesse | null = null;
  editionData: Partial<Grossesse> = {};
  isSaving = false;
  saveError = '';

  private apiUrl = '/api/patientes';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private patientService: PatientService,
    private authService: AuthService,
    private http: HttpClient,
    public sidebarState: SidebarStateService
  ) {}

  ngOnInit(): void {
    this.authService.medecin$.subscribe(m => this.medecin = m);
    const id = this.route.snapshot.paramMap.get('id');
    
    if (!id) {
      this.router.navigate(['/patientes']);
      this.isLoading = false;
      return;
    }
    
    this.patienteId = id;

    this.patientService.getPatiente(this.patienteId).subscribe({
      next: (p) => { this.patiente = p; this.isLoading = false; },
      error: () => { this.isLoading = false; this.errorMessage = 'Impossible de charger les données.'; }
    });
  }

  get grossessesActives(): Grossesse[] {
    return this.patiente?.grossesses?.filter(g => g.statut === 'EN_COURS') ?? [];
  }

  get grossessesArchivees(): Grossesse[] {
    return this.patiente?.grossesses?.filter(g => g.statut !== 'EN_COURS') ?? [];
  }

  getBadgeStatut(statut: string): string {
    switch(statut) {
      case 'EN_COURS': return 'statut-encours';
      case 'TERMINEE': return 'statut-terminee';
      case 'COMPLICATION': return 'statut-complication';
      default: return 'statut-autre';
    }
  }

  getLibelleStatut(statut: string): string {
    switch(statut) {
      case 'EN_COURS': return 'En cours';
      case 'TERMINEE': return 'Terminée';
      case 'COMPLICATION': return 'Complication';
      default: return statut;
    }
  }

  getBadgeRisque(niveau: string): string {
    switch(niveau) {
      case 'HAUT': return 'risque-haut';
      case 'MOYEN': return 'risque-moyen';
      default: return 'risque-bas';
    }
  }

  getSemainesGrossesse(dateDebut: string): string {
    if (!dateDebut) return '—';
    const semaines = Math.floor((Date.now() - new Date(dateDebut).getTime()) / (1000 * 60 * 60 * 24 * 7));
    return `${semaines} SA`;
  }

  commencerEdition(g: Grossesse): void {
    this.grossesseEnEdition = g;
    this.editionData = {
      dateDebut: g.dateDebut,
      dateAccouchementPrevue: g.dateAccouchementPrevue,
      niveauRisque: g.niveauRisque,
      statut: g.statut
    };
    this.saveError = '';
  }

  annulerEdition(): void {
    this.grossesseEnEdition = null;
    this.editionData = {};
  }

  sauvegarderEdition(): void {
    if (!this.grossesseEnEdition) return;
    this.isSaving = true;
    this.saveError = '';

    // PUT /patientes/{patienteId}/grossesses/{grossesseId}
    this.http.put<Grossesse>(
      `${this.apiUrl}/${this.patienteId}/grossesses/${this.grossesseEnEdition.id}`,
      this.editionData
    ).subscribe({
      next: (updated) => {
        const idx = this.patiente!.grossesses!.findIndex(g => g.id === updated.id);
        if (idx !== -1) this.patiente!.grossesses![idx] = updated;
        this.grossesseEnEdition = null;
        this.isSaving = false;
      },
      error: () => {
        this.isSaving = false;
        this.saveError = 'Erreur lors de la sauvegarde.';
      }
    });
  }

  // Archiver rapidement une grossesse (changer son statut)
  archiverGrossesse(g: Grossesse, statut: 'TERMINEE' | 'COMPLICATION'): void {
    this.http.put<Grossesse>(
      `${this.apiUrl}/${this.patienteId}/grossesses/${g.id}`,
      { ...g, statut }
    ).subscribe({
      next: (updated) => {
        const idx = this.patiente!.grossesses!.findIndex(x => x.id === updated.id);
        if (idx !== -1) this.patiente!.grossesses![idx] = updated;
      },
      error: () => alert('Erreur lors de l\'archivage.')
    });
  }

  voirVisites(grossesseId: number): void {
    this.router.navigate(['/visites/grossesse', grossesseId]);
  }

  retour(): void {
    this.router.navigate(['/patientes', this.patienteId]);
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
