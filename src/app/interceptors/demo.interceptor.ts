import { HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { of } from 'rxjs';
import { AuthService } from '../services/auth.service';

const WRITE_METHODS = ['POST', 'PUT', 'DELETE', 'PATCH'];

export const demoInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const medecin = authService.getMedecin();

  // Laisser passer si pas demo, ou si c'est un GET, ou si c'est le login
  if (
    medecin?.identifiant !== 'demo' ||
    !WRITE_METHODS.includes(req.method) ||
    req.url.includes('/auth/login')
  ) {
    return next(req);
  }

  // Construire une réponse factice plausible
  const fakeBody = buildFakeBody(req);
  return of(new HttpResponse({
    status: req.method === 'POST' ? 201 : 200,
    body: fakeBody,
    url: req.url
  }));
};

function buildFakeBody(req: any): any {
  if (req.method === 'DELETE') return null;

  const fakeId = 'demo-' + Date.now();
  const body: any = req.body ?? {};

  // Retourne le body de la requête enrichi d'un faux ID
  return {
    id: fakeId,
    idConsultation: fakeId,
    idQuestionnaire: fakeId,
    ...body
  };
}
