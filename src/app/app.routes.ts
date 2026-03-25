import { Routes } from '@angular/router';
import { LoginComponent } from './components/login/login.component';
import { PacientesComponent } from './components/pacientes/pacientes.component';
import { CitasComponent } from './components/citas/citas';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { 
    path: 'pacientes', 
    component: PacientesComponent, 
    canActivate: [authGuard] 
  },
  { 
    path: 'citas', 
    component: CitasComponent, 
    canActivate: [authGuard] 
  },
  { path: '**', redirectTo: '/login' }
];