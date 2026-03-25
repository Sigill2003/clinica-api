import { Component, OnInit, inject } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { CitasService, Especialidad, Cita } from '../../services/citas';

@Component({
  selector: 'app-citas',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, DatePipe],
  templateUrl: './citas.html',
  styleUrl: './citas.css'
})
export class CitasComponent implements OnInit {
  private citasService = inject(CitasService);
  private fb = inject(FormBuilder);
  private router = inject(Router);

  especialidades: Especialidad[] = [];
  citas: Cita[] = [];
  mensajeExito = '';
  mensajeError = '';
  cargando = false;

  citaForm = this.fb.group({
    paciente_nombre: ['', Validators.required],
    paciente_correo: ['', [Validators.required, Validators.email]],
    doctor: ['', Validators.required],
    especialidad_id: ['', Validators.required],
    fecha_cita: ['', Validators.required],
    motivo: ['', Validators.required]
  });

  ngOnInit() {
    this.cargarEspecialidades();
    this.cargarCitas();
  }

  cargarEspecialidades() {
    this.citasService.getEspecialidades().subscribe({
      next: (data: Especialidad[]) => this.especialidades = data,
      error: (err: any) => console.error('Error:', err)
    });
  }

  cargarCitas() {
    this.citasService.getCitas().subscribe({
      next: (data: Cita[]) => this.citas = data,
      error: (err: any) => console.error('Error:', err)
    });
  }

  onSubmit() {
    if (this.citaForm.invalid) return;
    this.cargando = true;
    this.mensajeExito = '';
    this.mensajeError = '';

    this.citasService.crearCita(this.citaForm.value as unknown as Cita).subscribe({
      next: () => {
        this.mensajeExito = '¡Cita agendada exitosamente!';
        this.citaForm.reset();
        this.cargarCitas();
        this.cargando = false;
      },
      error: () => {
        this.mensajeError = 'Error al agendar la cita.';
        this.cargando = false;
      }
    });
  }

  eliminarCita(id: number) {
    if (confirm('¿Seguro que deseas cancelar esta cita?')) {
      this.citasService.eliminarCita(id).subscribe({
        next: () => {
          this.mensajeExito = 'Cita cancelada correctamente';
          this.mensajeError = '';
          this.cargarCitas();
        },
        error: () => {
          this.mensajeError = 'Error al cancelar la cita';
          this.mensajeExito = '';
        }
      });
    }
  }

  volver() {
    this.router.navigate(['/pacientes']);
  }
  
}