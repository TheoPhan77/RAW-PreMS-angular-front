import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { QuestionnaireService } from '../../services/questionnaire.service';
import { PatientService } from '../../services/patient.service';
import { AuthService } from '../../services/auth.service';
import { Questionnaire } from '../../models/questionnaire.model';
import { Patiente } from '../../models/patient.model';
import { Medecin } from '../../models/auth.model';

@Component({
  selector: 'app-questionnaire-list',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './questionnaire-list.component.html',
  styleUrl: './questionnaire-list.component.css'
})
export class QuestionnaireListComponent implements OnInit {
  patienteId: string = '';
  patiente: Patiente | null = null;
  medecin: Medecin | null = null;
  questionnaires: Questionnaire[] = [];
  loading = false;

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

    if (!id) {
      this.router.navigate(['/patientes']);
      return;
    }

    this.patienteId = id;
    this.patientService.getPatiente(this.patienteId).subscribe(p => this.patiente = p);
    this.chargerQuestionnaires();
  }

  chargerQuestionnaires(): void {
    this.loading = true;
    this.questionnaireService.getQuestionnairesByPatiente(this.patienteId).subscribe(
      (questionnaires) => {
        this.questionnaires = questionnaires.sort((a, b) => 
          new Date(b.dateCreation || 0).getTime() - new Date(a.dateCreation || 0).getTime()
        );
        this.loading = false;
      },
      (error) => {
        console.error('Erreur lors du chargement des questionnaires:', error);
        this.loading = false;
      }
    );
  }

  creerQuestionnaire(): void {
    this.router.navigate(['/patientes', this.patienteId, 'questionnaire', 'nouveau']);
  }

  editerQuestionnaire(id: string): void {
    this.router.navigate(['/patientes', this.patienteId, 'questionnaire', id, 'editer']);
  }

  consulterQuestionnaire(id: string): void {
    this.router.navigate(['/patientes', this.patienteId, 'questionnaire', id]);
  }

  supprimerQuestionnaire(id: string): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce questionnaire ?')) {
      this.questionnaireService.supprimerQuestionnaire(id).subscribe(
        () => {
          this.chargerQuestionnaires();
        },
        (error) => {
          console.error('Erreur lors de la suppression:', error);
        }
      );
    }
  }

  getAlerts(q: Questionnaire): string[] {
    const alerts: string[] = [];

    if (q.ageRisque) {
      alerts.push('Âge à risque détecté');
    }

    if (q.grossesseMultiple) {
      alerts.push('Grossesse multiple');
    }

    if (q.imc && (q.imc > 30 || q.imc < 18.5)) {
      alerts.push('IMC hors norme');
    }

    if (q.hypertencionArterielle?.systolique && q.hypertencionArterielle.systolique > 140) {
      alerts.push('Hypertension élevée');
    }

    if (q.diabetePreexistant?.present || q.diabeteGestationnel?.present) {
      alerts.push('Diabète détecté');
    }

    if (q.saignements !== 'ABSENT' && q.saignements) {
      alerts.push('Saignements signalés');
    }

    if (q.fievre) {
      alerts.push('Fièvre présente');
    }

    if (q.vih || q.hepatite) {
      alerts.push('Tests positifs détectés');
    }

    return alerts;
  }

  retour(): void {
    this.router.navigate(['/patientes']);
  }

  logout(): void {
    this.authService.logout();
  }
}
