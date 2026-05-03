import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { Medecin } from '../../models/auth.model';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.css'
})
export class SidebarComponent implements OnInit {
  medecin: Medecin | null = null;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.authService.medecin$.subscribe(m => this.medecin = m);
  }

  get isPrincipal(): boolean { return this.authService.isPrincipal(); }
  get isVisiteur(): boolean { return this.authService.isVisiteur(); }

  get prefixeNom(): string {
    if (!this.medecin?.role) return 'Dr.';
    return this.medecin.role === 'VISITEUR' ? 'Sf./Inf.' : 'Dr.';
  }

  get libelleRole(): string {
    if (!this.medecin?.role) return 'Médecin principal';
    return this.medecin.role === 'VISITEUR' ? 'Médecin visiteur' : 'Médecin principal';
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
