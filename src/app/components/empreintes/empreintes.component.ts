import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { PatientService } from '../../services/patient.service';
import { EmpreinteService } from '../../services/empreinte.service';
import { Patiente } from '../../models/patient.model';
import { Capteur, Doigt, EnrolementEmpreinte, CreateEnrolementRequest } from '../../models/empreinte.model';
import { SidebarComponent } from '../sidebar/sidebar.component';

@Component({
  selector: 'app-empreintes',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, SidebarComponent],
  templateUrl: './empreintes.component.html',
  styleUrl: './empreintes.component.css'
})
export class EmpreinteComponent implements OnInit {

  patienteId = '';
  patiente: Patiente | null = null;
  empreintes: EnrolementEmpreinte[] = [];
  capteurs: Capteur[] = [];
  doigts: Doigt[] = [];

  isLoading = true;
  showForm = false;
  isSaving = false;
  errorMessage = '';

  nouvelEnrolement: CreateEnrolementRequest = { idCapteur: '', idDoigt: 0 };

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private patientService: PatientService,
    private empreinteService: EmpreinteService
  ) {}

  ngOnInit(): void {
    this.patienteId = this.route.snapshot.paramMap.get('id') || '';
    if (!this.patienteId) { this.isLoading = false; return; }
    this.charger();
  }

  charger(): void {
    this.patientService.getPatiente(this.patienteId).subscribe({
      next: (p) => {
        this.patiente = p;
        this.empreinteService.getEmpreintesByPatiente(this.patienteId).subscribe({
          next: (e) => { this.empreintes = e; this.isLoading = false; },
          error: () => { this.empreintes = []; this.isLoading = false; }
        });
      },
      error: () => { this.isLoading = false; }
    });
    this.empreinteService.getCapteurs().subscribe({ next: (c) => this.capteurs = c });
    this.empreinteService.getDoigts().subscribe({ next: (d) => this.doigts = d });
  }

  ouvrirFormulaire(): void {
    this.showForm = true;
    this.errorMessage = '';
    this.nouvelEnrolement = { idCapteur: this.capteurs[0]?.idCapteur || '', idDoigt: this.doigts[0]?.idDoigt || 0 };
  }

  enroler(): void {
    if (!this.nouvelEnrolement.idCapteur || !this.nouvelEnrolement.idDoigt) {
      this.errorMessage = 'Sélectionnez un capteur et un doigt.';
      return;
    }
    this.isSaving = true;
    this.errorMessage = '';
    this.empreinteService.enroler(this.patienteId, this.nouvelEnrolement).subscribe({
      next: (e) => {
        this.empreintes = [...this.empreintes, e];
        this.showForm = false;
        this.isSaving = false;
      },
      error: (err) => {
        this.errorMessage = err.error?.message || 'Erreur lors de l\'enrôlement.';
        this.isSaving = false;
      }
    });
  }

  supprimer(e: EnrolementEmpreinte): void {
    if (!confirm(`Supprimer l'empreinte ${e.doigt?.libelle} ${e.doigt?.main} — ${e.capteur?.libelle} ?`)) return;
    this.empreinteService.supprimer(this.patienteId, e.id.idCapteur, e.id.idDoigt).subscribe({
      next: () => this.empreintes = this.empreintes.filter(x => x !== e),
      error: () => this.errorMessage = 'Erreur lors de la suppression.'
    });
  }

  getDoigtLabel(d: Doigt | undefined): string {
    if (!d) return '—';
    return `${d.libelle} (main ${d.main.toLowerCase()})`;
  }

  getStatutLabel(id: number): string {
    return id === 1 ? 'Actif' : id === 2 ? 'Inactif' : 'Suspendu';
  }

  doigtsPar(main: string) {
    return this.doigts.filter(d => d.main === main);
  }

  retour(): void { this.router.navigate(['/patientes', this.patienteId]); }
}
