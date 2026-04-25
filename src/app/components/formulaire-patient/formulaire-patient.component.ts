import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { PatientService } from '../../services/patient.service';
import { AuthService } from '../../services/auth.service';
import { Patiente, Grossesse } from '../../models/patient.model';
import { Medecin } from '../../models/auth.model';

export interface FormulairePatient {
  id?: string;
  grossesseId: number;
  // Informations de base (non modifiables)
  antecedentsMedicaux?: string;
  antecedentsFamiliaux?: string;
  facteurRisque?: string;
  // Grossesse actuelle (non modifiables)
  dateDerniereRegles?: string;
  dateConceptionEstimee?: string;
  nombreGrossessePrecedente?: number;
  nombreAccouchement?: number;
  // Suivi de grossesse (non modifiables)
  tensionArterielle?: string;
  poids?: number;
  hauteurUterus?: number;
  hemoglobine?: number;
  // Notes du médecin (modifiables)
  notesMedecin?: string;
  dateCreation?: string;
  dateModification?: string;
}

@Component({
  selector: 'app-formulaire-patient',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './formulaire-patient.component.html',
  styleUrl: './formulaire-patient.component.css'
})
export class FormulairePatientComponent implements OnInit {

  medecin: Medecin | null = null;
  patiente: Patiente | null = null;
  grossesse: Grossesse | null = null;
  formulaire: FormulairePatient = { grossesseId: 0 };
  
  isLoading = true;
  isSaving = false;
  errorMessage = '';
  successMessage = '';
  
  patienteId: string = '';
  grossesseId: number = 0;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private patientService: PatientService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.authService.medecin$.subscribe(m => this.medecin = m);

    // Récupérer les IDs depuis la route
    this.patienteId = this.route.snapshot.paramMap.get('patienteId') || '';
    const grossesseIdStr = this.route.snapshot.paramMap.get('grossesseId');
    this.grossesseId = grossesseIdStr ? parseInt(grossesseIdStr, 10) : 0;

    if (!this.patienteId || !this.grossesseId) {
      this.errorMessage = 'Informations manquantes pour accéder au formulaire.';
      this.isLoading = false;
      return;
    }

    this.chargerDonnees();
  }

  chargerDonnees(): void {
    // Charger les informations de la patiente
    this.patientService.getPatiente(this.patienteId).subscribe({
      next: (patiente) => {
        this.patiente = patiente;
        this.grossesse = patiente.grossesses?.find(g => g.id === this.grossesseId) || null;
        
        if (!this.grossesse) {
          this.errorMessage = 'Grossesse non trouvée.';
          this.isLoading = false;
          return;
        }

        // Initialiser le formulaire avec les données existantes ou template vide
        this.formulaire = {
          grossesseId: this.grossesseId,
          // À compléter avec les données du backend si disponibles
          antecedentsMedicaux: '',
          antecedentsFamiliaux: '',
          facteurRisque: '',
          dateDerniereRegles: this.grossesse.dateDebut || '',
          dateConceptionEstimee: '',
          nombreGrossessePrecedente: 0,
          nombreAccouchement: 0,
          tensionArterielle: '',
          poids: undefined,
          hauteurUterus: undefined,
          hemoglobine: undefined,
          notesMedecin: ''
        };

        this.isLoading = false;
      },
      error: (err) => {
        this.errorMessage = 'Erreur lors du chargement des données.';
        console.error(err);
        this.isLoading = false;
      }
    });
  }

  sauvegarder(): void {
    if (!this.formulaire.notesMedecin?.trim()) {
      this.errorMessage = 'Veuillez ajouter au moins une note.';
      return;
    }

    this.isSaving = true;
    this.errorMessage = '';
    this.successMessage = '';

    // Appel au service pour sauvegarder le formulaire
    // TODO: Implémenter le service backend pour sauvegarder le formulaire
    setTimeout(() => {
      this.successMessage = 'Formulaire sauvegardé avec succès.';
      this.isSaving = false;
      // Optionnellement, rediriger après sauvegarde
      // this.router.navigate(['/patientes', this.patienteId]);
    }, 1000);
  }

  retourFiche(): void {
    this.router.navigate(['/patientes', this.patienteId]);
  }

  getAgeGrossesse(): string {
    if (!this.grossesse?.dateDebut) return 'N/A';
    const dateDebut = new Date(this.grossesse.dateDebut);
    const maintenant = new Date();
    const semaines = Math.floor((maintenant.getTime() - dateDebut.getTime()) / (7 * 24 * 60 * 60 * 1000));
    return `${semaines} semaines`;
  }

  getInitiales(nom: string): string {
    return nom.split(' ').map(n => n.charAt(0).toUpperCase()).join('');
  }
}
