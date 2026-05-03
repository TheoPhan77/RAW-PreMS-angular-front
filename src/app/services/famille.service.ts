import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { MembreFamille, RisqueBiologique } from '../models/famille.model';
import { Observable, firstValueFrom } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class FamilleService {

  private apiUrl = 'http://13.62.3.210/api/patientes';

  constructor(private http: HttpClient) {}

  getArbre(patienteId: string): Observable<MembreFamille[]> {
    return this.http.get<MembreFamille[]>(`${this.apiUrl}/${patienteId}/famille`);
  }

  // Méthode synchrone pour retrocompatibilité (attendez le résultat)
  async getArbreSync(patienteId: string): Promise<MembreFamille[]> {
    return firstValueFrom(this.getArbre(patienteId));
  }

  ajouterMembre(patienteId: string, membre: Omit<MembreFamille, 'id'>): Observable<MembreFamille> {
    return this.http.post<MembreFamille>(
      `${this.apiUrl}/${patienteId}/famille`,
      membre
    );
  }

  supprimerMembre(patienteId: string, membreId: string): Observable<void> {
    return this.http.delete<void>(
      `${this.apiUrl}/${patienteId}/famille/${membreId}`
    );
  }

  ajouterRisque(patienteId: string, membreId: string, risque: Omit<RisqueBiologique, 'id'>): Observable<void> {
    return this.http.post<void>(
      `${this.apiUrl}/${patienteId}/famille/${membreId}/risques`,
      risque
    );
  }

  supprimerRisque(patienteId: string, membreId: string, risqueId: string): Observable<void> {
    return this.http.delete<void>(
      `${this.apiUrl}/${patienteId}/famille/${membreId}/risques/${risqueId}`
    );
  }
}
