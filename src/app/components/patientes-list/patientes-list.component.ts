import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { PatientService } from '../../services/patient.service';
import { AuthService } from '../../services/auth.service';
import { Patiente } from '../../models/patient.model';
import { Medecin } from '../../models/auth.model';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { SidebarStateService } from '../../services/sidebar-state.service';

@Component({
  selector: 'app-patientes-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, SidebarComponent],
  templateUrl: './patientes-list.component.html',
  styleUrl: './patientes-list.component.css'
})
export class PatientesListComponent implements OnInit {

  medecin: Medecin | null = null;
  patientes: Patiente[] = [];
  patientesFiltrees: Patiente[] = [];
  isLoading = true;
  errorMessage = '';
  recherche = '';
  afficherArchivees = false;
  archiverEnCours = new Set<string>();

  constructor(
    private patientService: PatientService,
    private authService: AuthService,
    private router: Router,
    public sidebarState: SidebarStateService
  ) {}

  ngOnInit(): void {
    this.authService.medecin$.subscribe(m => this.medecin = m);

    this.patientService.getPatientes().subscribe({
      next: (data) => {
        // Trier par date de création, les plus récentes en premier
        this.patientes = data.sort((a, b) =>
          new Date(b.dateCreation).getTime() - new Date(a.dateCreation).getTime()
        );
        this.onRecherche();
        this.isLoading = false;
      },
      error: (err) => {
        this.isLoading = false;
        if (err.status === 401) {
          this.router.navigate(['/login']);
        } else {
          this.errorMessage = 'Impossible de charger les patientes.';
        }
      }
    });
  }

  // Filtrage en temps réel selon la recherche
  onRecherche(): void {
    const terme = this.recherche.toLowerCase().trim();
    let filtrees = this.patientes;
    
    // Filtrer par archivage
    if (!this.afficherArchivees) {
      filtrees = filtrees.filter(p => !p.archivee);
    } else {
      filtrees = filtrees.filter(p => p.archivee);
    }

    // Filtrer par recherche
    if (terme) {
      filtrees = filtrees.filter(p =>
        p.nomComplet.toLowerCase().includes(terme) ||
        (p.telephone && p.telephone.includes(terme))
      );
    }

    this.patientesFiltrees = filtrees;
  }

  // Basculer entre actives et archivées
  basculerAffichage(): void {
    this.afficherArchivees = !this.afficherArchivees;
    this.recherche = '';
    this.onRecherche();
  }

  // Calcule l'âge à partir de dateNaissance
  getAge(dateNaissance: string): string {
    if (!dateNaissance) return '—';
    const diff = Date.now() - new Date(dateNaissance).getTime();
    const age = Math.floor(diff / (1000 * 60 * 60 * 24 * 365.25));
    return `${age} ans`;
  }

  // Initiales depuis nomComplet
  getInitiales(nomComplet: string): string {
    const mots = nomComplet.trim().split(' ');
    if (mots.length >= 2) {
      return (mots[0][0] + mots[mots.length - 1][0]).toUpperCase();
    }
    return nomComplet.substring(0, 2).toUpperCase();
  }

  // Badge couleur selon le statut de la grossesse active
  getNiveauRisque(patiente: Patiente): string {
    const grossesseActive = patiente.grossesses?.find(g => g.statut === 'EN_COURS');
    return grossesseActive?.niveauRisque ?? '';
  }

  voirPatiente(id: string): void {
    this.router.navigate(['/patientes', id]);
  }

  nouvellPatiente(): void {
    this.router.navigate(['/patientes/nouvelle']);
  }

  archiverPatiente(patiente: Patiente, event: Event): void {
    event.stopPropagation();
    
    const message = patiente.archivee 
      ? `Restaurer la patiente ${patiente.nomComplet} ?`
      : `Archiver la patiente ${patiente.nomComplet} ? (Elle ne s'affichera plus dans la liste principale)`;
    
    if (!confirm(message)) {
      return;
    }

    this.archiverEnCours.add(patiente.id);

    this.patientService.archiverPatiente(patiente.id).subscribe({
      next: () => {
        // Mettre à jour l'état local
        patiente.archivee = !patiente.archivee;
        this.onRecherche();
        this.archiverEnCours.delete(patiente.id);
      },
      error: (err) => {
        console.error('Erreur lors de l\'archivage:', err);
        this.archiverEnCours.delete(patiente.id);
        alert('Erreur lors de l\'archivage de la patiente');
      }
    });
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
