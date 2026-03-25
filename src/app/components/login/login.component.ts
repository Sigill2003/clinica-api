import { Component, inject, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {
  private authService = inject(AuthService);
  private router = inject(Router);
  private ngZone = inject(NgZone);

  loginWithGoogle() {
    console.log('[LOGIN] Iniciando proceso de autenticación');

    this.authService.loginWithGoogle()
      .then(credential => {
        console.log('[LOGIN] Autenticación exitosa - usuario:', credential.user?.email);
        this.ngZone.run(() => {
          console.log('[LOGIN] Ejecutando navegación dentro de NgZone');
          this.router.navigate(['/pacientes'])
            .then(navSuccess => {
              console.log('[LOGIN] Navegación:', navSuccess ? 'exitosa' : 'falló');
            })
            .catch(err => {
              console.error('[LOGIN] Error en router.navigate:', err);
            });
        });
      })
      .catch(error => {
        console.error('[LOGIN] Error en login:', error);
        alert('No se pudo iniciar sesión');
      });
  }
}