import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { AuthService } from '../../services/auth.service';
import { SidebarComponent } from '../sidebar/sidebar.component';

@Component({
  selector: 'app-kit-presentation',
  standalone: true,
  imports: [CommonModule, RouterModule, SidebarComponent],
  templateUrl: './kit-presentation.component.html',
  styleUrl: './kit-presentation.component.css'
})
export class KitPresentationComponent implements OnInit {

  youtubeVideoUrl: SafeResourceUrl;
  pdfUrl: SafeResourceUrl;
  activeTab: 'presentation' | 'manuel' = 'presentation';

  constructor(
    private sanitizer: DomSanitizer,
    private authService: AuthService,
    private router: Router
  ) {
    this.youtubeVideoUrl = this.sanitizer.bypassSecurityTrustResourceUrl(
      'https://www.youtube.com/embed/2Gg6Seob5Mg?list=PLGmxyVGSCDKvmLInHxJ9VdiwEb82Lxd2E'
    );
    this.pdfUrl = this.sanitizer.bypassSecurityTrustResourceUrl(
      'assets/manuel-kit.pdf'
    );
  }

  ngOnInit(): void {
    this.authService.medecin$.subscribe(() => {});
  }
}
