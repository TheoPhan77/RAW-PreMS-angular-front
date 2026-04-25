import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { FamilleService } from '../../services/famille.service';
import { AuthService } from '../../services/auth.service';
import { PatientService } from '../../services/patient.service';
import { MembreFamille, RisqueBiologique, LIENS_PARENTE, RISQUES_COMMUNS } from '../../models/famille.model';
import { Patiente } from '../../models/patient.model';
import { Medecin } from '../../models/auth.model';

@Component({
  selector: 'app-famille-arbre',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './famille-arbre.component.html',
  styleUrl: './famille-arbre.component.css'
})
export class FamilleArbreComponent implements OnInit {

  patienteId: string = '';
  patiente: Patiente | null = null;
  medecin: Medecin | null = null;
  membres: MembreFamille[] = [];
  loading = false;

  liensParente = LIENS_PARENTE;
  risquesCommuns = RISQUES_COMMUNS;

  // Formulaire ajout membre
  showFormMembre = false;
  nouveauMembre: Partial<MembreFamille> = {
    prenom: '', nom: '', lienParente: '', cote: 'MATERNEL', risquesBiologiques: []
  };

  // Formulaire ajout risque
  membreSelectionne: MembreFamille | null = null;
  showFormRisque = false;
  nouveauRisque: Partial<RisqueBiologique> = { nom: '', gravite: 'MODERE' };
  autreRisque = '';

  // Membre dont on affiche le détail
  membreDetail: MembreFamille | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private familleService: FamilleService,
    private patientService: PatientService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.authService.medecin$.subscribe(m => this.medecin = m);
    const id = this.route.snapshot.paramMap.get('id');
    
    if (!id) {
      this.router.navigate(['/patientes']);
      return;
    }
    
    this.patienteId = id;
    this.patientService.getPatiente(this.patienteId).subscribe(p => this.patiente = p);
    this.chargerFamille();
  }

  chargerFamille(): void {
    this.loading = true;
    this.familleService.getArbre(this.patienteId).subscribe(
      (membres) => {
        this.membres = membres;
        this.loading = false;
      },
      (error) => {
        console.error('Erreur lors du chargement de la famille:', error);
        this.loading = false;
        this.membres = [];
      }
    );
  }

  // Grouper les membres par côté pour l'affichage en arbre
  get cotesMaternel(): MembreFamille[] {
    return this.membres.filter(m => m.cote === 'MATERNEL');
  }
  get cotesPaternel(): MembreFamille[] {
    return this.membres.filter(m => m.cote === 'PATERNEL');
  }
  get cotesConjoint(): MembreFamille[] {
    return this.membres.filter(m => m.cote === 'CONJOINT');
  }
  get cotesAutre(): MembreFamille[] {
    return this.membres.filter(m => m.cote === 'AUTRE');
  }

  ajouterMembre(): void {
    if (!this.nouveauMembre.prenom || !this.nouveauMembre.lienParente) return;
    
    this.loading = true;
    this.familleService.ajouterMembre(this.patienteId, {
      prenom: this.nouveauMembre.prenom!,
      nom: this.nouveauMembre.nom ?? '',
      lienParente: this.nouveauMembre.lienParente!,
      cote: this.nouveauMembre.cote!,
      dateNaissance: this.nouveauMembre.dateNaissance,
      risquesBiologiques: []
    }).subscribe(
      () => {
        this.chargerFamille();
        this.showFormMembre = false;
        this.nouveauMembre = { prenom: '', nom: '', lienParente: '', cote: 'MATERNEL', risquesBiologiques: [] };
      },
      (error) => {
        console.error('Erreur lors de l\'ajout du membre:', error);
        this.loading = false;
      }
    );
  }

  supprimerMembre(id: string): void {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce membre ?')) return;
    
    this.loading = true;
    this.familleService.supprimerMembre(this.patienteId, id).subscribe(
      () => {
        this.chargerFamille();
        if (this.membreDetail?.id === id) this.membreDetail = null;
      },
      (error) => {
        console.error('Erreur lors de la suppression du membre:', error);
        this.loading = false;
      }
    );
  }

  ouvrirDetail(membre: MembreFamille): void {
    this.membreDetail = membre;
    this.showFormRisque = false;
  }

  ajouterRisque(): void {
    if (!this.membreSelectionne) return;
    const nom = this.nouveauRisque.nom === 'Autre' ? this.autreRisque : this.nouveauRisque.nom!;
    
    this.loading = true;
    this.familleService.ajouterRisque(this.patienteId, this.membreSelectionne.id, {
      nom, gravite: this.nouveauRisque.gravite!
    }).subscribe(
      () => {
        this.chargerFamille();
        this.membreDetail = this.membres.find(m => m.id === this.membreSelectionne!.id) ?? null;
        this.showFormRisque = false;
        this.nouveauRisque = { nom: '', gravite: 'MODERE' };
        this.autreRisque = '';
      },
      (error) => {
        console.error('Erreur lors de l\'ajout du risque:', error);
        this.loading = false;
      }
    );
  }

  supprimerRisque(membreId: string, risqueId: string): void {
    this.loading = true;
    this.familleService.supprimerRisque(this.patienteId, membreId, risqueId).subscribe(
      () => {
        this.chargerFamille();
        this.membreDetail = this.membres.find(m => m.id === membreId) ?? null;
      },
      (error) => {
        console.error('Erreur lors de la suppression du risque:', error);
        this.loading = false;
      }
    );
  }

  ouvrirFormRisque(membre: MembreFamille): void {
    this.membreSelectionne = membre;
    this.membreDetail = membre;
    this.showFormRisque = true;
  }

  getBadgeGravite(gravite: string): string {
    switch(gravite) {
      case 'ELEVE': return 'badge-danger';
      case 'MODERE': return 'badge-warning';
      default: return 'badge-low';
    }
  }

  // Récupère toutes les maladies graves (ELEVE) dans la famille
  get maladiesGraves(): Array<{nom: string, membre: string, gravite: string}> {
    const maladies: Array<{nom: string, membre: string, gravite: string}> = [];
    this.membres.forEach(m => {
      (m.risquesBiologiques || [])
        .filter(r => r.gravite === 'ELEVE')
        .forEach(r => {
          maladies.push({
            nom: r.nom,
            membre: `${m.prenom} ${m.nom} (${m.lienParente})`,
            gravite: r.gravite
          });
        });
    });
    return maladies;
  }

  retour(): void {
    this.router.navigate(['/patientes', this.patienteId]);
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
