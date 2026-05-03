import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Visite, CreateVisiteRequest, CreateMesureRequest } from '../models/visite.model';

@Injectable({
  providedIn: 'root'
})
export class VisiteService {
  private apiUrl = 'http://13.62.3.210/api/visites';

  constructor(private http: HttpClient) {}

  // GET /visites
  getAllVisites(): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl);
  }

  // GET /visites/grossesse/{grossesseId}
  getVisitesGrossesse(grossesseId: number): Observable<Visite[]> {
    return this.http.get<Visite[]>(`${this.apiUrl}/grossesse/${grossesseId}`);
  }

  // GET /visites/{id}
  getVisite(id: number): Observable<Visite> {
    return this.http.get<Visite>(`${this.apiUrl}/${id}`);
  }

  // POST /visites
  // Note: le header X-Professionnel-Id est ajouté automatiquement par la Gateway
  creerVisite(visite: CreateVisiteRequest): Observable<Visite> {
    return this.http.post<Visite>(this.apiUrl, visite);
  }

  // PUT /visites/{id}
  modifierVisite(id: number, visite: CreateVisiteRequest): Observable<Visite> {
    return this.http.put<Visite>(`${this.apiUrl}/${id}`, visite);
  }

  // POST /visites/{id}/mesures
  ajouterMesure(visiteId: number, mesure: CreateMesureRequest): Observable<any> {
    return this.http.post(`${this.apiUrl}/${visiteId}/mesures`, mesure);
  }
}
