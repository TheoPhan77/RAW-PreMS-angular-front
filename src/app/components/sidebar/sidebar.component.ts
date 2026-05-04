import { Component, OnInit, HostBinding } from '@angular/core';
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
  sidebarOpen = false; // Caché par défaut sur mobile

  @HostBinding('class.open') get isOpen(): boolean {
    return this.sidebarOpen;
  }

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.authService.medecin$.subscribe(m => this.medecin = m);
    // Ouvrir la sidebar par défaut sur desktop
    this.updateSidebarVisibility();
    window.addEventListener('resize', () => this.updateSidebarVisibility());
  }

  private updateSidebarVisibility(): void {
    // Sur desktop (>= 1024px), la sidebar est toujours visible
    // Sur mobile (< 768px), la sidebar est cachée par défaut
    this.sidebarOpen = window.innerWidth >= 1024;
  }

  toggleSidebar(): void {
    this.sidebarOpen = !this.sidebarOpen;
  }

  closeSidebarOnMobile(): void {
    // Fermer la sidebar après navigation sur mobile
    if (window.innerWidth < 1024) {
      this.sidebarOpen = false;
    }
  }

  get isPrincipal(): boolean { return this.authService.isPrincipal(); }
  get isVisiteur(): boolean { return this.authService.isVisiteur(); }

  get prefixeNom(): string {
    return this.isVisiteur ? 'Sf./Inf.' : 'Dr.';
  }

  get libelleRole(): string {
    return this.isVisiteur ? 'Médecin visiteur' : 'Médecin principal';
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
