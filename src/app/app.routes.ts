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

export const routes: Routes = [
  { path: 'login',                                                    component: LoginComponent },
  { path: 'dashboard',                                                component: DashboardComponent },
  { path: 'patientes',                                                component: PatientesListComponent },
  { path: 'patientes/nouvelle',                                       component: NouvellePatienteComponent },
  { path: 'patientes/:id',                                            component: PatienteFicheComponent },
  { path: 'patientes/:patienteId/formulaire/:grossesseId',            component: FormulairePatientComponent },
  { path: 'patientes/:id/famille',                                    component: FamilleArbreComponent },
  { path: 'patientes/:id/grossesses',                                 component: GrossessesComponent },
  { path: 'visites/nouvelle',                                         component: NouvelleVisiteComponent },
  { path: 'visites/grossesse/:grossesseId',                           component: VisitesHistoriqueComponent },
  { path: 'kit',                                                      component: KitPresentationComponent },
  { path: '',   redirectTo: '/login',                                 pathMatch: 'full' },
  { path: '**', redirectTo: '/login' }
];
