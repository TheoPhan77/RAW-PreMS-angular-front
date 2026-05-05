import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { forkJoin } from 'rxjs';
import { AuthService } from '../../services/auth.service';
import { PatientService } from '../../services/patient.service';
import { VisiteService } from '../../services/visite.service';
import { Patiente } from '../../models/patient.model';
import { Visite } from '../../models/visite.model';
import { Medecin } from '../../models/auth.model';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { SidebarStateService } from '../../services/sidebar-state.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, SidebarComponent],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit {

  medecin: Medecin | null = null;
  patientes: Patiente[] = [];
  visites: Visite[] = [];
  isLoading = true;
  errorMessage = '';

  constructor(
    private authService: AuthService,
    private patientService: PatientService,
    private visiteService: VisiteService,
    private router: Router,
    public sidebarState: SidebarStateService
  ) {}

  ngOnInit(): void {
    this.authService.medecin$.subscribe(medecin => {
      this.medecin = medecin;
    });

    forkJoin({
      patientes: this.patientService.getPatientes(),
      visites: this.visiteService.getAllVisites()
    }).subscribe({
      next: ({ patientes, visites }) => {
        this.patientes = patientes;
        this.visites = visites;
        this.isLoading = false;
      },
      error: (err) => {
        this.isLoading = false;
        if (err.status === 401) this.router.navigate(['/login']);
        else this.errorMessage = 'Impossible de charger les données.';
      }
    });
  }

  get totalPatientes(): number {
    return this.patientes.length;
  }

  // Compte les grossesses "EN_COURS" parmi toutes les patientes
  get grossessesActives(): number {
    return this.patientes.reduce((count, p) => {
      const actives = p.grossesses?.filter(g => g.statut === 'EN_COURS').length ?? 0;
      return count + actives;
    }, 0);
  }

  // 5 patientes les plus récentes (dernières créées)
  get patientesRecentes(): Patiente[] {
    return [...this.patientes]
      .sort((a, b) => new Date(b.dateCreation).getTime() - new Date(a.dateCreation).getTime())
      .slice(0, 5);
  }

  // Génère les initiales depuis nomComplet (ex: "Marie Dupont" → "MD")
  getInitiales(nomComplet: string): string {
    const mots = nomComplet.trim().split(' ');
    if (mots.length >= 2) {
      return (mots[0][0] + mots[mots.length - 1][0]).toUpperCase();
    }
    return nomComplet.substring(0, 2).toUpperCase();
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  voirPatiente(id: string): void {
    this.router.navigate(['/patientes', id]);
  }

  nouvellPatiente(): void {
    this.router.navigate(['/patientes/nouvelle']);
  }

  hasGrossesseActive(patiente: Patiente): boolean {
    return patiente.grossesses?.some(g => g.statut === 'EN_COURS') ?? false;
  }

  get isPrincipal(): boolean { return this.authService.isPrincipal(); }
  get isVisiteur(): boolean { return this.authService.isVisiteur(); }

  get todayLabel(): string {
    return new Date().toLocaleDateString('fr-FR', {
      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
    });
  }

  get salutation(): string {
    const nom = this.medecin?.nom?.split(' ')[0] ?? '';
    return this.isVisiteur
      ? `Bonjour, ${nom} — Bonne tournée`
      : `Bonjour, ${nom}`;
  }

  get visitesDerniers30Jours(): number {
    const limite = Date.now() - 30 * 24 * 60 * 60 * 1000;
    return this.visites.filter(v => {
      const ref = v.creeLe || v.dateVisite;
      return ref && new Date(ref).getTime() >= limite;
    }).length;
  }

  get grossessesAttenteValidation(): number {
    return this.patientes.reduce((count, p) => {
      const enAttente = p.grossesses?.filter(g =>
        g.statut === 'EN_COURS'
      ).length ?? 0;
      return count + enAttente;
    }, 0);
  }
}
