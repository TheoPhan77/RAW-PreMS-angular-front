import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { PatientService } from '../../services/patient.service';
import { AuthService } from '../../services/auth.service';
import { CreatePatienteRequest } from '../../models/patient.model';
import { Medecin } from '../../models/auth.model';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { SidebarStateService } from '../../services/sidebar-state.service';

@Component({
  selector: 'app-nouvelle-patiente',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, SidebarComponent],
  templateUrl: './nouvelle-patiente.component.html',
  styleUrl: './nouvelle-patiente.component.css'
})
export class NouvellePatienteComponent {

  medecin: Medecin | null = null;
  isSaving = false;
  errorMessage = '';

  patiente: CreatePatienteRequest = {
    nomComplet: '',
    dateNaissance: '',
    dateNaissanceEstimee: '',
    sexe: 'F',
    telephone: ''
  };

  constructor(
    private patientService: PatientService,
    private authService: AuthService,
    private router: Router,
    public sidebarState: SidebarStateService
  ) {
    this.authService.medecin$.subscribe(m => this.medecin = m);
  }

  sauvegarder(): void {
    if (!this.patiente.nomComplet.trim()) {
      this.errorMessage = 'Le nom complet est obligatoire.';
      return;
    }

    this.isSaving = true;
    this.errorMessage = '';

    this.patientService.creerPatiente(this.patiente).subscribe({
      next: (p) => {
        this.router.navigate(['/patientes', p.id]);
      },
      error: (err) => {
        this.isSaving = false;
        this.errorMessage = err.error?.message || 'Erreur lors de la création. Réessayez.';
      }
    });
  }

  annuler(): void {
    this.router.navigate(['/patientes']);
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
