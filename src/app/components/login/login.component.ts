import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent implements OnInit {
  identifiant: string = '';
  motDePasse: string = '';
  roleSelectionne: 'PRINCIPAL' | 'VISITEUR' = 'PRINCIPAL';
  showPassword: boolean = false;
  loading: boolean = false;
  error: string = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Si déjà connecté, rediriger directement vers le dashboard
    if (this.authService.isAuthenticated()) {
      this.router.navigate(['/dashboard']);
    }
  }

  selectionnerRole(role: 'PRINCIPAL' | 'VISITEUR'): void {
    this.roleSelectionne = role;
    this.error = '';
  }

  login(): void {
    if (!this.identifiant || !this.motDePasse) {
      this.error = 'Veuillez remplir tous les champs';
      return;
    }

    this.loading = true;
    this.error = '';

    this.authService.login(this.identifiant, this.motDePasse).subscribe({
      next: () => {
        this.loading = false;
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.loading = false;
        if (err.status === 401 || err.status === 403) {
          this.error = 'Identifiant ou mot de passe incorrect.';
        } else {
          this.error = 'Une erreur est survenue. Réessayez.';
        }
      }
    });
  }
}
