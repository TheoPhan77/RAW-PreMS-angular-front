import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Patiente, CreatePatienteRequest, Grossesse, CreateGrossesseRequest } from '../models/patient.model';

@Injectable({
  providedIn: 'root'
})
export class PatientService {
  // CORRECTION : /patientes et non /patients
  private apiUrl = 'http://13.62.3.210/api/patientes';

  constructor(private http: HttpClient) {}

  // GET /patientes
  getPatientes(): Observable<Patiente[]> {
    return this.http.get<Patiente[]>(this.apiUrl);
  }

  // GET /patientes/{id}
  getPatiente(id: string): Observable<Patiente> {
    return this.http.get<Patiente>(`${this.apiUrl}/${id}`);
  }

  // POST /patientes
  creerPatiente(patiente: CreatePatienteRequest): Observable<Patiente> {
    return this.http.post<Patiente>(this.apiUrl, patiente);
  }

  // GET /patientes/{id}/grossesses
  getGrossesses(patienteId: string): Observable<Grossesse[]> {
    return this.http.get<Grossesse[]>(`${this.apiUrl}/${patienteId}/grossesses`);
  }

  // POST /patientes/{id}/grossesses
  creerGrossesse(patienteId: string, grossesse: CreateGrossesseRequest): Observable<Grossesse> {
    return this.http.post<Grossesse>(`${this.apiUrl}/${patienteId}/grossesses`, grossesse);
  }

  // GET /patientes/grossesses/{id}
  getGrossesse(grossesseId: number): Observable<Grossesse> {
    return this.http.get<Grossesse>(`${this.apiUrl}/grossesses/${grossesseId}`);
  }

  // DELETE /patientes/{id} — Supprime/Archive une patiente
  supprimerPatiente(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  // PUT /patientes/{id}/archiver — Archive une patiente (soft delete)
  archiverPatiente(id: string): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/${id}/archiver`, {});
  }

  // GET /patientes/archivees — Récupère toutes les patientes archivées
  getPatientesArchivees(): Observable<Patiente[]> {
    return this.http.get<Patiente[]>(`${this.apiUrl}/archivees`);
  }

  // PATCH /patientes/{pid}/grossesses/{gid}/risque — met à jour le niveau de risque calculé
  mettreAJourRisqueGrossesse(patienteId: string, grossesseId: number, niveauRisque: string): Observable<Grossesse> {
    return this.http.patch<Grossesse>(
      `${this.apiUrl}/${patienteId}/grossesses/${grossesseId}/risque`,
      { niveauRisque }
    );
  }
}
