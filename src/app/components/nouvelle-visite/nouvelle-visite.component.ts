import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { VisiteService } from '../../services/visite.service';
import { AuthService } from '../../services/auth.service';
import { CreateVisiteRequest, CreateMesureRequest, CODES_MESURE } from '../../models/visite.model';
import { Medecin } from '../../models/auth.model';
import { SidebarComponent } from '../sidebar/sidebar.component';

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
    mesures: []
  };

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
    private router: Router
  ) {}

  ngOnInit(): void {
    this.authService.medecin$.subscribe(m => this.medecin = m);

    this.route.queryParams.subscribe(params => {
      if (params['grossesseId']) this.visite.grossesseId = Number(params['grossesseId']);
      if (params['patienteId'])  this.visite.patienteId  = params['patienteId'];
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

    this.visiteService.creerVisite(this.visite).subscribe({
      next: (v) => {
        // Retourner vers l'historique des visites de la grossesse
        this.router.navigate(['/visites/grossesse', this.visite.grossesseId]);
      },
      error: () => {
        this.isSaving = false;
        this.errorMessage = 'Erreur lors de la création de la visite.';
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
