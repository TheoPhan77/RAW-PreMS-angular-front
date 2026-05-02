import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { VisiteService } from '../../services/visite.service';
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

  constructor(
    private visiteService: VisiteService,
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
    this.visiteService.getAllVisites().subscribe({
      next: (data) => {
        this.visites = data.sort((a, b) =>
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

  onRecherche(): void {
    const q = this.recherche.toLowerCase();
    this.visitesFiltrees = this.visites.filter(v =>
      v.patienteId?.toLowerCase().includes(q) ||
      v.statut?.toLowerCase().includes(q) ||
      v.notes?.toLowerCase().includes(q)
    );
  }

  voirPatiente(patienteId: string): void {
    this.router.navigate(['/patientes', patienteId]);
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
