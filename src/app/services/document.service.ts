import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { DocumentGrossesse } from '../models/document.model';

@Injectable({ providedIn: 'root' })
export class DocumentService {
  private base = 'http://localhost:8080/patientes';

  constructor(private http: HttpClient) {}

  lister(patienteId: string, grossesseId: number): Observable<DocumentGrossesse[]> {
    return this.http.get<DocumentGrossesse[]>(`${this.base}/${patienteId}/grossesses/${grossesseId}/documents`);
  }

  uploader(patienteId: string, grossesseId: number, fichier: File): Observable<DocumentGrossesse> {
    const form = new FormData();
    form.append('fichier', fichier);
    return this.http.post<DocumentGrossesse>(`${this.base}/${patienteId}/grossesses/${grossesseId}/documents`, form);
  }

  telecharger(patienteId: string, grossesseId: number, docId: number): Observable<Blob> {
    return this.http.get(`${this.base}/${patienteId}/grossesses/${grossesseId}/documents/${docId}`, { responseType: 'blob' });
  }

  supprimer(patienteId: string, grossesseId: number, docId: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${patienteId}/grossesses/${grossesseId}/documents/${docId}`);
  }
}
