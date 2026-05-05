import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { VisiteService } from '../../services/visite.service';
import { PatientService } from '../../services/patient.service';
import { AuthService } from '../../services/auth.service';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { SidebarStateService } from '../../services/sidebar-state.service';

interface JourCalendrier {
  date: Date | null;
  visites: any[];
  estAujourdhui: boolean;
  estMoisCourant: boolean;
}

@Component({
  selector: 'app-visites-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, SidebarComponent],
  templateUrl: './visites-list.component.html',
  styleUrl: './visites-list.component.css'
})
export class VisitesListComponent implements OnInit {

  visites: any[] = [];
  visitesFiltrees: any[] = [];
  recherche = '';
  isLoading = true;
  errorMessage = '';
  medecin: any = null;
  nomsPatientes = new Map<string, string>();

  // Vue
  vue: 'liste' | 'calendrier' = 'liste';

  // Calendrier
  moisActuel = new Date().getMonth();
  anneeActuelle = new Date().getFullYear();
  jourSelectionne: JourCalendrier | null = null;

  readonly JOURS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
  readonly MOIS_FR = [
    'Janvier','Février','Mars','Avril','Mai','Juin',
    'Juillet','Août','Septembre','Octobre','Novembre','Décembre'
  ];

  constructor(
    private visiteService: VisiteService,
    private patientService: PatientService,
    private authService: AuthService,
    private router: Router,
    public sidebarState: SidebarStateService
  ) {}

  ngOnInit(): void {
    this.authService.medecin$.subscribe(m => this.medecin = m);
    this.chargerVisites();
  }

  chargerVisites(): void {
    this.isLoading = true;
    this.errorMessage = '';
    forkJoin({
      visites: this.visiteService.getAllVisites(),
      patientes: this.patientService.getPatientes()
    }).subscribe({
      next: ({ visites, patientes }) => {
        patientes.forEach(p => this.nomsPatientes.set(p.id, p.nomComplet));
        this.visites = visites
          .map((v: any) => this.resoudreStatut(v))
          .sort((a: any, b: any) =>
            new Date(b.dateVisite).getTime() - new Date(a.dateVisite).getTime()
          );
        this.visitesFiltrees = [...this.visites];
        this.isLoading = false;
      },
      error: () => {
        this.errorMessage = 'Impossible de charger les visites.';
        this.isLoading = false;
      }
    });
  }

  // ── Calendrier ───────────────────────────────────────────────────────────

  get labelMoisAnnee(): string {
    return `${this.MOIS_FR[this.moisActuel]} ${this.anneeActuelle}`;
  }

  get joursDuCalendrier(): JourCalendrier[] {
    const today = new Date();
    const premierJour = new Date(this.anneeActuelle, this.moisActuel, 1);
    const dernierJour = new Date(this.anneeActuelle, this.moisActuel + 1, 0);

    // Lundi = 0
    let offset = premierJour.getDay() - 1;
    if (offset < 0) offset = 6;

    const jours: JourCalendrier[] = [];

    // Jours du mois précédent (grisés)
    for (let i = offset - 1; i >= 0; i--) {
      const date = new Date(this.anneeActuelle, this.moisActuel, -i);
      jours.push({ date, visites: [], estAujourdhui: false, estMoisCourant: false });
    }

    // Jours du mois courant
    for (let d = 1; d <= dernierJour.getDate(); d++) {
      const date = new Date(this.anneeActuelle, this.moisActuel, d);
      const visitesJour = this.visitesFiltrees.filter(v => {
        const dv = new Date(v.dateVisite || v.creeLe);
        return dv.getFullYear() === this.anneeActuelle &&
               dv.getMonth() === this.moisActuel &&
               dv.getDate() === d;
      });
      const estAujourdhui = d === today.getDate() &&
                            this.moisActuel === today.getMonth() &&
                            this.anneeActuelle === today.getFullYear();
      jours.push({ date, visites: visitesJour, estAujourdhui, estMoisCourant: true });
    }

    // Compléter la dernière ligne
    while (jours.length % 7 !== 0) {
      const date = new Date(this.anneeActuelle, this.moisActuel + 1, jours.length - dernierJour.getDate() - offset + 1);
      jours.push({ date, visites: [], estAujourdhui: false, estMoisCourant: false });
    }

    return jours;
  }

  moisPrecedent(): void {
    this.jourSelectionne = null;
    if (this.moisActuel === 0) { this.moisActuel = 11; this.anneeActuelle--; }
    else this.moisActuel--;
  }

  moisSuivant(): void {
    this.jourSelectionne = null;
    if (this.moisActuel === 11) { this.moisActuel = 0; this.anneeActuelle++; }
    else this.moisActuel++;
  }

  aujourdhui(): void {
    const now = new Date();
    this.moisActuel = now.getMonth();
    this.anneeActuelle = now.getFullYear();
    this.jourSelectionne = null;
  }

  selectionnerJour(jour: JourCalendrier): void {
    if (!jour.estMoisCourant || jour.visites.length === 0) return;
    this.jourSelectionne = this.jourSelectionne?.date?.getTime() === jour.date?.getTime() ? null : jour;
  }

  // ── Liste ────────────────────────────────────────────────────────────────

  nomPatiente(patienteId: string): string {
    if (!patienteId) return 'Patiente non identifiée';
    return this.nomsPatientes.get(patienteId) ?? patienteId;
  }

  initialePatiente(patienteId: string): string {
    if (!patienteId) return '?';
    const nom = this.nomsPatientes.get(patienteId);
    return nom ? nom.charAt(0).toUpperCase() : '?';
  }

  onRecherche(): void {
    const q = this.recherche.toLowerCase();
    this.visitesFiltrees = this.visites.filter((v: any) =>
      this.nomPatiente(v.patienteId).toLowerCase().includes(q) ||
      v.statut?.toLowerCase().includes(q) ||
      v.notes?.toLowerCase().includes(q)
    );
    this.jourSelectionne = null;
  }

  voirVisites(v: any): void {
    this.router.navigate(['/visites/grossesse', v.grossesseId], {
      queryParams: { patienteId: v.patienteId }
    });
  }

  formatDate(dateStr: string): string {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  formatHeure(dateStr: string): string {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  }

  getStatutClass(statut: string): string {
    switch (statut?.toUpperCase()) {
      case 'REALISE': case 'TERMINEE': return 'statut-realise';
      case 'PROGRAMME': case 'PROGRAMMEE': return 'statut-programme';
      case 'ANNULE': return 'statut-annule';
      default: return 'statut-default';
    }
  }

  private resoudreStatut(v: any): any {
    const s = v.statut?.toUpperCase() ?? '';
    if (s === 'PROGRAMME' || s === 'PROGRAMMEE') {
      const date = new Date(v.dateVisite || v.creeLe);
      if (date < new Date()) return { ...v, statut: 'REALISE' };
    }
    return v;
  }

  getAvatarColor(patienteId: string): string {
    const colors = ['#FDE68A','#BBF7D0','#BFDBFE','#DDD6FE','#FBCFE8','#FED7AA'];
    let hash = 0;
    for (const c of (patienteId || '')) hash = (hash * 31 + c.charCodeAt(0)) % colors.length;
    return colors[hash];
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
