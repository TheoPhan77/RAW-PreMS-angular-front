import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { forkJoin, of } from 'rxjs';
import { VisiteService } from '../../services/visite.service';
import { AuthService } from '../../services/auth.service';
import { CreateVisiteRequest, CreateMesureRequest, CODES_MESURE } from '../../models/visite.model';
import { Medecin } from '../../models/auth.model';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { SidebarStateService } from '../../services/sidebar-state.service';

@Component({
  selector: 'app-nouvelle-visite',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, SidebarComponent],
  templateUrl: './nouvelle-visite.component.html',
  styleUrl: './nouvelle-visite.component.css'
})
export class NouvelleVisiteComponent implements OnInit {

  medecin: Medecin | null = null;
  isSaving = false;
  errorMessage = '';

  visite: CreateVisiteRequest = {
    grossesseId: 0,
    patienteId: undefined,
    notes: '',
    dateVisite: new Date().toISOString().split('T')[0],
    mesures: []
  };

  section: 'infos' | 'clinique' | 'mesures' = 'infos';

  // Mesures disponibles avec unités par défaut
  mesuresDisponibles = [
    { code: CODES_MESURE.POIDS, label: 'Poids', unite: 'kg', type: 'num', actif: false, valeurNum: undefined as number | undefined, valeurTexte: '' },
    { code: CODES_MESURE.TAILLE, label: 'Taille', unite: 'cm', type: 'num', actif: false, valeurNum: undefined as number | undefined, valeurTexte: '' },
    { code: CODES_MESURE.TENSION, label: 'Tension artérielle', unite: 'mmHg', type: 'texte', actif: false, valeurNum: undefined as number | undefined, valeurTexte: '' },
    { code: CODES_MESURE.FREQ_CARDIAQUE, label: 'Fréquence cardiaque', unite: 'bpm', type: 'num', actif: false, valeurNum: undefined as number | undefined, valeurTexte: '' },
  ];

  constructor(
    private visiteService: VisiteService,
    private authService: AuthService,
    private route: ActivatedRoute,
    private router: Router,
    public sidebarState: SidebarStateService
  ) {}

  ngOnInit(): void {
    this.authService.medecin$.subscribe(m => this.medecin = m);

    this.route.queryParams.subscribe(params => {
      if (params['grossesseId']) this.visite.grossesseId = Number(params['grossesseId']);
      const pid = params['patienteId'];
      if (pid && pid !== '0') this.visite.patienteId = pid;
    });
  }

  sauvegarder(): void {
    if (!this.visite.grossesseId) {
      this.errorMessage = 'Aucune grossesse sélectionnée.';
      return;
    }

    // Construire la liste des mesures actives
    const mesures: CreateMesureRequest[] = this.mesuresDisponibles
      .filter(m => m.actif)
      .map(m => ({
        code: m.code,
        valeurNum: m.type === 'num' ? m.valeurNum : undefined,
        valeurTexte: m.type === 'texte' ? m.valeurTexte : undefined,
        unite: m.unite
      }));

    this.visite.mesures = mesures;
    this.isSaving = true;
    this.errorMessage = '';

    this.visite.creeParId  = this.medecin?.identifiant;
    this.visite.creeParNom = this.medecin?.nom;
    this.visiteService.creerVisite(this.visite).subscribe({
      next: (v) => {
        // Sauvegarder les mesures actives en parallèle
        const appels = mesures.length > 0
          ? forkJoin(mesures.map(m => this.visiteService.ajouterMesure(v.id, m)))
          : of([]);

        appels.subscribe({
          next: () => this.router.navigate(['/visites/grossesse', this.visite.grossesseId]),
          error: () => this.router.navigate(['/visites/grossesse', this.visite.grossesseId])
        });
      },
      error: (err) => {
        this.isSaving = false;
        const detail = err?.error?.message || err?.error || '';
        this.errorMessage = `Erreur ${err?.status ?? ''} lors de la création de la visite.${detail ? ' — ' + detail : ''}`;
        console.error('[NouvelleVisite] Erreur création visite:', err);
      }
    });
  }

  annuler(): void {
    if (this.visite.grossesseId) {
      this.router.navigate(['/visites/grossesse', this.visite.grossesseId]);
    } else {
      this.router.navigate(['/patientes']);
    }
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
