import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { QuestionnaireService } from '../../services/questionnaire.service';
import { PatientService } from '../../services/patient.service';
import { AuthService } from '../../services/auth.service';
import { Questionnaire } from '../../models/questionnaire.model';
import { Patiente } from '../../models/patient.model';
import { Medecin } from '../../models/auth.model';

@Component({
  selector: 'app-questionnaire-editor',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './questionnaire-editor.component.html',
  styleUrl: './questionnaire-editor.component.css'
})
export class QuestionnaireEditorComponent implements OnInit {
  patienteId: string = '';
  patiente: Patiente | null = null;
  medecin: Medecin | null = null;
  questionnaire: Questionnaire = this.getEmptyQuestionnaire();
  hasChanges = false;
  originalQuestionnaire: Questionnaire | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private questionnaireService: QuestionnaireService,
    private patientService: PatientService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.authService.medecin$.subscribe(m => this.medecin = m);
    const id = this.route.snapshot.paramMap.get('id');
    const qId = this.route.snapshot.paramMap.get('qId');

    if (!id) {
      this.router.navigate(['/patientes']);
      return;
    }

    this.patienteId = id;
    this.patientService.getPatiente(this.patienteId).subscribe(p => this.patiente = p);

    if (qId) {
      // Charger un questionnaire existant
      this.questionnaireService.getQuestionnaire(qId).subscribe(
        q => {
          this.questionnaire = q;
          this.originalQuestionnaire = JSON.parse(JSON.stringify(q));
        },
        error => {
          console.error('Erreur lors du chargement du questionnaire:', error);
        }
      );
    } else {
      // Créer un nouveau questionnaire
      this.questionnaireService.creerQuestionnaire(this.patienteId).subscribe(
        q => {
          this.questionnaire = q;
          this.originalQuestionnaire = JSON.parse(JSON.stringify(q));
        },
        error => {
          console.error('Erreur lors de la création du questionnaire:', error);
        }
      );
    }
  }

  getEmptyQuestionnaire(): Questionnaire {
    return {
      patienteId: '',
      statut: 'BROUILLON',
      antecedentMedical: [],
      antecedentObstetrique: [],
      traitementsMedicaux: [],
      hypertencionArterielle: {},
      diabetePreexistant: {},
      diabeteGestationnel: {},
      bandelette: {},
      echographie: {},
      dosageBHCG: {},
      doseAgglutinines: {}
    };
  }

  markAsDirty(): void {
    this.hasChanges = true;
  }

  toggleArrayValue(arr: string[] | undefined, value: string): void {
    if (!arr) arr = [];
    const index = arr.indexOf(value);
    if (index > -1) {
      arr.splice(index, 1);
    } else {
      arr.push(value);
    }
    this.markAsDirty();
  }

  updateAgeRisque(): void {
    if (this.questionnaire.age) {
      this.questionnaire.ageRisque = this.questionnaire.age < 18 || this.questionnaire.age > 35;
    }
    this.markAsDirty();
  }

  sauvegarder(): void {
    if (!this.hasChanges) return;

    this.questionnaire.patienteId = this.patienteId;
    this.questionnaireService.sauvegarderQuestionnaire(this.questionnaire).subscribe(
      (q) => {
        this.questionnaire = q;
        this.originalQuestionnaire = JSON.parse(JSON.stringify(q));
        this.hasChanges = false;
        // Toast notification serait bien ici
        console.log('Questionnaire enregistré');
      },
      (error) => {
        console.error('Erreur lors de l\'enregistrement:', error);
      }
    );
  }

  valider(): void {
    if (!this.questionnaire.id) return;

    this.questionnaireService.validerQuestionnaire(this.questionnaire.id).subscribe(
      (q) => {
        this.questionnaire = q;
        this.hasChanges = false;
        console.log('Questionnaire validé');
      },
      (error) => {
        console.error('Erreur lors de la validation:', error);
      }
    );
  }

  retour(): void {
    this.router.navigate(['/patientes', this.patienteId, 'questionnaires']);
  }

  logout(): void {
    this.authService.logout();
  }
}
