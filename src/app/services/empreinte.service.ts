import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Capteur, Doigt, EnrolementEmpreinte, CreateEnrolementRequest } from '../models/empreinte.model';

@Injectable({ providedIn: 'root' })
export class EmpreinteService {
  private api = 'http://13.62.3.210/api/empreintes';

  constructor(private http: HttpClient) {}

  getCapteurs(): Observable<Capteur[]> {
    return this.http.get<Capteur[]>(`${this.api}/capteurs`);
  }

  getDoigts(): Observable<Doigt[]> {
    return this.http.get<Doigt[]>(`${this.api}/doigts`);
  }

  getEmpreintesByPatiente(patienteId: string): Observable<EnrolementEmpreinte[]> {
    return this.http.get<EnrolementEmpreinte[]>(`${this.api}/patientes/${patienteId}`);
  }

  enroler(patienteId: string, req: CreateEnrolementRequest): Observable<EnrolementEmpreinte> {
    return this.http.post<EnrolementEmpreinte>(`${this.api}/patientes/${patienteId}`, req);
  }

  supprimer(patienteId: string, capteurId: string, doigtId: number): Observable<void> {
    return this.http.delete<void>(`${this.api}/patientes/${patienteId}/${capteurId}/${doigtId}`);
  }
}
