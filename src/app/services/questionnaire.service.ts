import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Questionnaire } from '../models/questionnaire.model';

@Injectable({
  providedIn: 'root'
})
export class QuestionnaireService {
  private apiUrl = '/api/questionnaires';

  constructor(private http: HttpClient) { }

  // Créer un nouveau questionnaire
  creerQuestionnaire(patienteId: string): Observable<Questionnaire> {
    return this.http.post<Questionnaire>(`${this.apiUrl}/patiente/${patienteId}`, {});
  }

  // Récupérer un questionnaire
  getQuestionnaire(id: string): Observable<Questionnaire> {
    return this.http.get<Questionnaire>(`${this.apiUrl}/${id}`);
  }

  // Récupérer tous les questionnaires d'une patiente
  getQuestionnairesByPatiente(patienteId: string): Observable<Questionnaire[]> {
    return this.http.get<Questionnaire[]>(`${this.apiUrl}/patiente/${patienteId}`);
  }

  // Récupérer le questionnaire actif d'une patiente
  getQuestionnaireActif(patienteId: string): Observable<Questionnaire> {
    return this.http.get<Questionnaire>(`${this.apiUrl}/patiente/${patienteId}/actif`);
  }

  // Sauvegarder/mettre à jour un questionnaire
  sauvegarderQuestionnaire(questionnaire: Questionnaire): Observable<Questionnaire> {
    if (questionnaire.id) {
      return this.http.put<Questionnaire>(`${this.apiUrl}/${questionnaire.id}`, questionnaire);
    } else {
      return this.http.post<Questionnaire>(`${this.apiUrl}`, questionnaire);
    }
  }

  // Valider un questionnaire
  validerQuestionnaire(id: string): Observable<Questionnaire> {
    return this.http.patch<Questionnaire>(`${this.apiUrl}/${id}/valider`, {});
  }

  // Supprimer un questionnaire
  supprimerQuestionnaire(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  // Cloner un questionnaire
  clonerQuestionnaire(id: string): Observable<Questionnaire> {
    return this.http.post<Questionnaire>(`${this.apiUrl}/${id}/cloner`, {});
  }
}
