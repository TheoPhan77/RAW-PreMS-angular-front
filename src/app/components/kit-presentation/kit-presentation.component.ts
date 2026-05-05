import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { AuthService } from '../../services/auth.service';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { SidebarStateService } from '../../services/sidebar-state.service';

@Component({
  selector: 'app-kit-presentation',
  standalone: true,
  imports: [CommonModule, RouterModule, SidebarComponent],
  templateUrl: './kit-presentation.component.html',
  styleUrl: './kit-presentation.component.css'
})
export class KitPresentationComponent implements OnInit {

  pdfUrl: SafeResourceUrl;
  activeTab: 'presentation' | 'manuel' = 'presentation';

  constructor(
    private sanitizer: DomSanitizer,
    private authService: AuthService,
    private router: Router,
    public sidebarState: SidebarStateService
  ) {
    this.pdfUrl = this.sanitizer.bypassSecurityTrustResourceUrl(
      'assets/manuel-kit.pdf'
    );
  }

  ngOnInit(): void {
    this.authService.medecin$.subscribe(() => {});
  }
}
