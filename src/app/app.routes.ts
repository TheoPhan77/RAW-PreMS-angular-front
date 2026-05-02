import { Routes } from '@angular/router';
import { LoginComponent } from './components/login/login.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { PatientesListComponent } from './components/patientes-list/patientes-list.component';
import { PatienteFicheComponent } from './components/patiente-fiche/patiente-fiche.component';
import { NouvellePatienteComponent } from './components/nouvelle-patiente/nouvelle-patiente.component';
import { NouvelleVisiteComponent } from './components/nouvelle-visite/nouvelle-visite.component';
import { VisitesHistoriqueComponent } from './components/visites-historique/visites-historique.component';
import { FamilleArbreComponent } from './components/famille-arbre/famille-arbre.component';
import { GrossessesComponent } from './components/grossesses/grossesses.component';
import { FormulairePatientComponent } from './components/formulaire-patient/formulaire-patient.component';
import { KitPresentationComponent } from './components/kit-presentation/kit-presentation.component';
import { VisitesListComponent } from './components/visites-list/visites-list.component';
import { DossierSanteComponent } from './components/dossier-sante/dossier-sante.component';
import { EmpreinteComponent } from './components/empreintes/empreintes.component';
import { authGuard } from './guards/auth.guard';

const auth = [authGuard];

export const routes: Routes = [
  { path: 'login',                                                    component: LoginComponent },
  { path: 'dashboard',                                                component: DashboardComponent,          canActivate: auth },
  { path: 'patientes',                                                component: PatientesListComponent,       canActivate: auth },
  { path: 'patientes/nouvelle',                                       component: NouvellePatienteComponent,    canActivate: auth },
  { path: 'patientes/:id',                                            component: PatienteFicheComponent,       canActivate: auth },
  { path: 'patientes/:patienteId/formulaire/:grossesseId',            component: FormulairePatientComponent,   canActivate: auth },
  { path: 'patientes/:id/dossier',                                    component: DossierSanteComponent,        canActivate: auth },
  { path: 'patientes/:id/empreintes',                                 component: EmpreinteComponent,           canActivate: auth },
  { path: 'patientes/:id/famille',                                    component: FamilleArbreComponent,        canActivate: auth },
  { path: 'patientes/:id/grossesses',                                 component: GrossessesComponent,          canActivate: auth },
  { path: 'visites',                                                   component: VisitesListComponent,         canActivate: auth },
  { path: 'visites/nouvelle',                                         component: NouvelleVisiteComponent,      canActivate: auth },
  { path: 'visites/grossesse/:grossesseId',                           component: VisitesHistoriqueComponent,   canActivate: auth },
  { path: 'kit',                                                      component: KitPresentationComponent,     canActivate: auth },
  { path: '',   redirectTo: '/login',                                 pathMatch: 'full' },
  { path: '**', redirectTo: '/login' }
];
