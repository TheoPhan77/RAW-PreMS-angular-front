import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { PatientService } from '../../services/patient.service';
import { EmpreinteService } from '../../services/empreinte.service';
import { AuthService } from '../../services/auth.service';
import { DocumentService } from '../../services/document.service';
import { Patiente, Grossesse, CreateGrossesseRequest } from '../../models/patient.model';
import { DocumentGrossesse } from '../../models/document.model';
import { Medecin } from '../../models/auth.model';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { SidebarStateService } from '../../services/sidebar-state.service';

@Component({
  selector: 'app-patiente-fiche',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, SidebarComponent],
  templateUrl: './patiente-fiche.component.html',
  styleUrl: './patiente-fiche.component.css'
})
export class PatienteFicheComponent implements OnInit {

  medecin: Medecin | null = null;
  patiente: Patiente | null = null;
  patienteId: string = '';
  isLoading = true;
  errorMessage = '';

  nombreEmpreintes = 0;
  documentsParGrossesse: Record<number, DocumentGrossesse[]> = {};
  showDocuments: Record<number, boolean> = {};
  uploadEnCours: Record<number, boolean> = {};

  // Formulaire nouvelle grossesse
  showFormulaireGrossesse = false;
  nouvelleGrossesse: CreateGrossesseRequest = {
    dateDebut: '',
    dateAccouchementPrevue: '',
    niveauRisque: 'BAS'
  };
  savingGrossesse = false;
  grossesseError = '';

  constructor(
    private route: ActivatedRoute,
    private patientService: PatientService,
    private empreinteService: EmpreinteService,
    private authService: AuthService,
    private documentService: DocumentService,
    private router: Router,
    public sidebarState: SidebarStateService
  ) {}

  ngOnInit(): void {
    this.authService.medecin$.subscribe(m => this.medecin = m);
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) { this.errorMessage = 'ID de patiente manquant.'; this.isLoading = false; return; }
    this.patienteId = id;

    this.patientService.getPatiente(id).subscribe({
      next: (data) => { this.patiente = data; this.isLoading = false; },
      error: (err) => {
        this.isLoading = false;
        if (err.status === 401) this.router.navigate(['/login']);
        else if (err.status === 404) this.errorMessage = 'Patiente introuvable.';
        else this.errorMessage = 'Erreur lors du chargement.';
      }
    });

    // Chargement silencieux du nombre d'empreintes (pour l'indicateur dans le header)
    this.empreinteService.getEmpreintesByPatiente(id).subscribe({
      next: (e) => this.nombreEmpreintes = e.length,
      error: () => this.nombreEmpreintes = 0
    });
  }

  getAge(dateNaissance: string): string {
    if (!dateNaissance) return '—';
    const age = Math.floor((Date.now() - new Date(dateNaissance).getTime()) / (1000 * 60 * 60 * 24 * 365.25));
    return `${age} ans`;
  }

  getInitiales(nomComplet: string): string {
    const mots = nomComplet.trim().split(' ');
    if (mots.length >= 2) return (mots[0][0] + mots[mots.length - 1][0]).toUpperCase();
    return nomComplet.substring(0, 2).toUpperCase();
  }

  getSemainesGrossesse(dateDebut: string): string {
    if (!dateDebut) return '—';
    const semaines = Math.floor((Date.now() - new Date(dateDebut).getTime()) / (1000 * 60 * 60 * 24 * 7));
    return `${semaines} SA`;
  }

  getBadgeClass(niveauRisque: string): string {
    switch (niveauRisque) {
      case 'HAUT': return 'badge-haut';
      case 'MOYEN': return 'badge-moyen';
      case 'BAS': return 'badge-bas';
      default: return '';
    }
  }

  voirVisites(grossesseId: number): void {
    this.router.navigate(['/visites/grossesse', grossesseId], { queryParams: { patienteId: this.patienteId } });
  }
  creerVisite(grossesseId: number): void {
    this.router.navigate(['/visites/nouvelle'], { queryParams: { grossesseId, patienteId: this.patienteId } });
  }
  ouvrirFormulaire(grossesseId: number): void {
    this.router.navigate(['/patientes', this.patienteId, 'formulaire', grossesseId]);
  }

  ajouterGrossesse(): void {
    if (!this.patiente) return;
    this.savingGrossesse = true;
    this.grossesseError = '';
    this.patientService.creerGrossesse(this.patiente.id, this.nouvelleGrossesse).subscribe({
      next: (g) => {
        this.patiente!.grossesses = [...(this.patiente!.grossesses ?? []), g];
        this.showFormulaireGrossesse = false;
        this.savingGrossesse = false;
        this.nouvelleGrossesse = { dateDebut: '', dateAccouchementPrevue: '', niveauRisque: 'BAS' };
      },
      error: () => { this.savingGrossesse = false; this.grossesseError = 'Erreur lors de la création de la grossesse.'; }
    });
  }

  toggleDocuments(grossesseId: number): void {
    this.showDocuments[grossesseId] = !this.showDocuments[grossesseId];
    if (this.showDocuments[grossesseId] && !this.documentsParGrossesse[grossesseId]) {
      this.chargerDocuments(grossesseId);
    }
  }

  chargerDocuments(grossesseId: number): void {
    if (!this.patienteId) return;
    this.documentService.lister(this.patienteId, grossesseId).subscribe({
      next: (docs) => this.documentsParGrossesse[grossesseId] = docs,
      error: () => this.documentsParGrossesse[grossesseId] = []
    });
  }

  onFichierSelectionne(event: Event, grossesseId: number): void {
    const input = event.target as HTMLInputElement;
    const fichier = input.files?.[0];
    if (!fichier || !this.patienteId) return;
    this.uploadEnCours[grossesseId] = true;
    this.documentService.uploader(this.patienteId, grossesseId, fichier).subscribe({
      next: (doc) => {
        this.documentsParGrossesse[grossesseId] = [doc, ...(this.documentsParGrossesse[grossesseId] || [])];
        this.uploadEnCours[grossesseId] = false;
        input.value = '';
      },
      error: () => { this.uploadEnCours[grossesseId] = false; input.value = ''; }
    });
  }

  telechargerDocument(grossesseId: number, doc: DocumentGrossesse): void {
    if (!this.patienteId) return;
    this.documentService.telecharger(this.patienteId, grossesseId, doc.id).subscribe({
      next: (blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = doc.nomFichier;
        a.click();
        URL.revokeObjectURL(url);
      }
    });
  }

  supprimerDocument(grossesseId: number, doc: DocumentGrossesse): void {
    if (!confirm(`Supprimer "${doc.nomFichier}" ?`)) return;
    if (!this.patienteId) return;
    this.documentService.supprimer(this.patienteId, grossesseId, doc.id).subscribe({
      next: () => {
        this.documentsParGrossesse[grossesseId] =
          this.documentsParGrossesse[grossesseId].filter(d => d.id !== doc.id);
      }
    });
  }

  formatTaille(octets?: number): string {
    if (!octets) return '';
    if (octets < 1024) return `${octets} o`;
    if (octets < 1024 * 1024) return `${(octets / 1024).toFixed(1)} Ko`;
    return `${(octets / (1024 * 1024)).toFixed(1)} Mo`;
  }

  retourListe(): void { this.router.navigate(['/patientes']); }
  allerArbreFamille(): void { if (this.patiente) this.router.navigate(['/patientes', this.patiente.id, 'famille']); }
  allerDossierSante(): void { if (this.patiente) this.router.navigate(['/patientes', this.patiente.id, 'dossier']); }
  allerEmpreintes(): void { if (this.patiente) this.router.navigate(['/patientes', this.patiente.id, 'empreintes']); }
  allerVerification(): void { if (this.patiente) this.router.navigate(['/patientes', this.patiente.id, 'empreintes'], { queryParams: { mode: 'verify' } }); }
  logout(): void { this.authService.logout(); this.router.navigate(['/login']); }
}
