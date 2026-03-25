import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface Especialidad {
  id: number;
  nombre: string;
  descripcion: string;
}

export interface Cita {
  id?: number;
  paciente_nombre: string;
  paciente_correo: string;
  doctor: string;
  especialidad_id: number;
  fecha_cita: string;
  motivo: string;
  especialidad_nombre?: string;
}

@Injectable({
  providedIn: 'root'
})
export class CitasService {
  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;

  getEspecialidades(): Observable<Especialidad[]> {
    return this.http.get<Especialidad[]>(`${this.apiUrl}/api/especialidades`);
  }

  crearCita(cita: Cita): Observable<any> {
    return this.http.post(`${this.apiUrl}/api/citas`, cita);
  }

  getCitas(): Observable<Cita[]> {
    return this.http.get<Cita[]>(`${this.apiUrl}/api/citas`);
  }

  eliminarCita(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/api/citas/${id}`);
  }
}