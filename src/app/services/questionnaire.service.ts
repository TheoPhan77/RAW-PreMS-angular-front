import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Questionnaire } from '../models/questionnaire.model';

@Injectable({ providedIn: 'root' })
export class QuestionnaireService {
  private apiUrl = 'http://13.62.3.210/api/questionnaires';

  constructor(private http: HttpClient) {}

  // GET /questionnaires/grossesse/{grossesseId}
  getByGrossesse(grossesseId: number): Observable<Questionnaire> {
    return this.http.get<Questionnaire>(`${this.apiUrl}/grossesse/${grossesseId}`);
  }

  // POST /questionnaires/grossesse/{grossesseId}/patiente/{patienteId}
  sauvegarder(patienteId: string, grossesseId: number, data: Questionnaire): Observable<Questionnaire> {
    return this.http.post<Questionnaire>(
      `${this.apiUrl}/grossesse/${grossesseId}/patiente/${patienteId}`, data
    );
  }

  // PUT /questionnaires/{id}
  mettreAJour(id: string, data: Questionnaire): Observable<Questionnaire> {
    return this.http.put<Questionnaire>(`${this.apiUrl}/${id}`, data);
  }

  // GET /questionnaires/dossier/{patienteId} — dossier de santé de la patiente
  getDossierPatiente(patienteId: string): Observable<Questionnaire> {
    return this.http.get<Questionnaire>(`${this.apiUrl}/dossier/${patienteId}`);
  }

  // POST /questionnaires/dossier/{patienteId} — créer/màj le dossier de santé
  sauvegarderDossier(patienteId: string, data: Questionnaire): Observable<Questionnaire> {
    return this.http.post<Questionnaire>(`${this.apiUrl}/dossier/${patienteId}`, data);
  }

  // PUT /questionnaires/{id}/valider
  valider(id: string): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/${id}/valider`, {});
  }
}
