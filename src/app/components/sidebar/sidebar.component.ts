import { Component, OnInit, OnDestroy, HostBinding } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { Subscription } from 'rxjs';
import { AuthService } from '../../services/auth.service';
import { SidebarStateService } from '../../services/sidebar-state.service';
import { Medecin } from '../../models/auth.model';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.css'
})
export class SidebarComponent implements OnInit, OnDestroy {
  medecin: Medecin | null = null;

  @HostBinding('class.open') isOpen = false;
  @HostBinding('class.collapsed') isCollapsed = false;

  private subs = new Subscription();
  private resizeHandler = () => this.sidebarState.setOpenForScreenSize();

  constructor(
    private authService: AuthService,
    private router: Router,
    public sidebarState: SidebarStateService
  ) {}

  ngOnInit(): void {
    this.subs.add(this.authService.medecin$.subscribe(m => this.medecin = m));
    this.subs.add(this.sidebarState.open$.subscribe(v => this.isOpen = v));
    this.subs.add(this.sidebarState.collapsed$.subscribe(v => this.isCollapsed = v));
    window.addEventListener('resize', this.resizeHandler);
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
    window.removeEventListener('resize', this.resizeHandler);
  }

  closeSidebarOnMobile(): void {
    if (window.innerWidth < 1024) {
      this.sidebarState.close();
    }
  }

  closeOverlay(): void {
    this.sidebarState.close();
  }

  get isPrincipal(): boolean { return this.authService.isPrincipal(); }
  get isVisiteur(): boolean { return this.authService.isVisiteur(); }
  get isDemo(): boolean { return this.authService.isDemo(); }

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
