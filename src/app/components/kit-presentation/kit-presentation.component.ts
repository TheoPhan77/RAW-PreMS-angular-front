import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { AuthService } from '../../services/auth.service';
import { Medecin } from '../../models/auth.model';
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
  medecin: Medecin | null = null;

  constructor(
    private sanitizer: DomSanitizer,
    private authService: AuthService,
    private router: Router
  ) {
    // Convertir le lien partagé en embed URL
    this.youtubeVideoUrl = this.sanitizer.bypassSecurityTrustResourceUrl(
      'https://www.youtube.com/embed/UQDvqI7I7q4?si=Jmr-hywQvfq6SGfz'
    );
  }

  ngOnInit(): void {
    this.authService.medecin$.subscribe(medecin => {
      this.medecin = medecin;
    });
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
