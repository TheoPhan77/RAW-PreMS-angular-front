import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, tap } from 'rxjs';
import { LoginRequest, TokenResponse, Medecin, CreateMedecinRequest } from '../models/auth.model';
import { jwtDecode } from 'jwt-decode';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = 'http://localhost:8080/auth';

  private tokenSubject = new BehaviorSubject<string | null>(this.getTokenFromLocalStorage());
  public token$ = this.tokenSubject.asObservable();

  private medecinSubject = new BehaviorSubject<Medecin | null>(null);
  public medecin$ = this.medecinSubject.asObservable();

  constructor(private http: HttpClient) {
    this.loadMedecinFromToken();
  }

  // CORRECTION : utilise identifiant + motDePasse (champs exacts du backend)
  login(identifiant: string, motDePasse: string): Observable<TokenResponse> {
    return this.http.post<TokenResponse>(`${this.apiUrl}/login`, {
      identifiant,
      motDePasse
    } as LoginRequest).pipe(
      tap(response => this.setToken(response.token))
    );
  }

  // Créer un compte médecin
  register(request: CreateMedecinRequest): Observable<any> {
    return this.http.post(`${this.apiUrl}/register`, request);
  }

  private getTokenFromLocalStorage(): string | null {
    return localStorage.getItem('token');
  }

  private setToken(token: string): void {
    localStorage.setItem('token', token);
    this.tokenSubject.next(token);
    this.loadMedecinFromToken();
  }

  // Décode le JWT pour extraire les infos du médecin connecté
  // Les champs exacts dépendent de ce que ton backend met dans le token.
  // Si ça ne s'affiche pas bien, colle le token sur jwt.io pour voir les champs réels.
  private loadMedecinFromToken(): void {
    const token = this.getTokenFromLocalStorage();
    if (token) {
      try {
        const decoded: any = jwtDecode(token);
        this.medecinSubject.next({
          id: decoded.id ?? decoded.professionnelId ?? decoded.sub,
          nom: decoded.nomComplet ?? decoded.nom ?? decoded.sub,
          identifiant: decoded.identifiant ?? decoded.sub,
          role: decoded.role,
          profession: decoded.profession
        });
      } catch (error) {
        console.error('Erreur lors du décodage du JWT:', error);
      }
    }
  }

  getToken(): string | null {
    return this.getTokenFromLocalStorage();
  }

  getMedecin(): import('../models/auth.model').Medecin | null {
    return this.medecinSubject.getValue();
  }

  isDemo(): boolean {
    return this.medecinSubject.getValue()?.identifiant === 'demo';
  }

  isPrincipal(): boolean {
    const role = this.medecinSubject.getValue()?.role;
    return role === 'PRINCIPAL' || role === 'MEDECIN_PRINCIPAL';
  }

  isVisiteur(): boolean {
    const role = this.medecinSubject.getValue()?.role;
    return role === 'VISITEUR' || role === 'MEDECIN_VISITEUR';
  }

  isAuthenticated(): boolean {
    const token = this.getTokenFromLocalStorage();
    if (!token) return false;
    try {
      const decoded: any = jwtDecode(token);
      return decoded.exp ? decoded.exp * 1000 > Date.now() : true;
    } catch {
      return false;
    }
  }

  logout(): void {
    localStorage.removeItem('token');
    this.tokenSubject.next(null);
    this.medecinSubject.next(null);
  }
}
