import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { VisiteService } from '../../services/visite.service';
import { PatientService } from '../../services/patient.service';
import { AuthService } from '../../services/auth.service';
import { SidebarComponent } from '../sidebar/sidebar.component';

@Component({
  selector: 'app-visites-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, SidebarComponent],
  templateUrl: './visites-list.component.html',
  styleUrl: './visites-list.component.css'
})
export class VisitesListComponent implements OnInit {
  visites: any[] = [];
  visitesFiltrees: any[] = [];
  recherche: string = '';
  isLoading = true;
  errorMessage = '';
  medecin: any = null;
  nomsPatientes: Map<string, string> = new Map();

  constructor(
    private visiteService: VisiteService,
    private patientService: PatientService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.authService.medecin$.subscribe(m => this.medecin = m);
    this.chargerVisites();
  }

  chargerVisites(): void {
    this.isLoading = true;
    this.errorMessage = '';
    forkJoin({
      visites: this.visiteService.getAllVisites(),
      patientes: this.patientService.getPatientes()
    }).subscribe({
      next: ({ visites, patientes }) => {
        patientes.forEach(p => this.nomsPatientes.set(p.id, p.nomComplet));
        this.visites = visites.sort((a: any, b: any) =>
          new Date(b.dateVisite).getTime() - new Date(a.dateVisite).getTime()
        );
        this.visitesFiltrees = [...this.visites];
        this.isLoading = false;
      },
      error: () => {
        this.errorMessage = 'Impossible de charger les visites.';
        this.isLoading = false;
      }
    });
  }

  nomPatiente(patienteId: string): string {
    if (!patienteId) return 'Patiente non identifiée';
    return this.nomsPatientes.get(patienteId) ?? patienteId;
  }

  initialePatiente(patienteId: string): string {
    if (!patienteId) return '?';
    const nom = this.nomsPatientes.get(patienteId);
    return nom ? nom.charAt(0).toUpperCase() : patienteId.charAt(0).toUpperCase();
  }

  onRecherche(): void {
    const q = this.recherche.toLowerCase();
    this.visitesFiltrees = this.visites.filter((v: any) =>
      this.nomPatiente(v.patienteId).toLowerCase().includes(q) ||
      v.statut?.toLowerCase().includes(q) ||
      v.notes?.toLowerCase().includes(q)
    );
  }

  voirVisites(v: any): void {
    this.router.navigate(['/visites/grossesse', v.grossesseId], {
      queryParams: { patienteId: v.patienteId }
    });
  }

  formatDate(dateStr: string): string {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleDateString('fr-FR', {
      day: '2-digit', month: 'short', year: 'numeric'
    });
  }

  formatHeure(dateStr: string): string {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleTimeString('fr-FR', {
      hour: '2-digit', minute: '2-digit'
    });
  }

  getStatutClass(statut: string): string {
    switch (statut?.toUpperCase()) {
      case 'REALISE':
      case 'TERMINEE': return 'statut-realise';
      case 'PROGRAMME': return 'statut-programme';
      case 'ANNULE': return 'statut-annule';
      default: return 'statut-default';
    }
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
