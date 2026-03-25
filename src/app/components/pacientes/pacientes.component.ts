import { Component, OnInit, AfterViewInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Auth } from '@angular/fire/auth';
import { AuthService } from '../../services/auth.service';
import { PacientesService } from '../../services/pacientes.service';
import { Paciente } from '../../models/paciente.model';
import { EmailFormatPipe } from '../../pipes/email-format.pipe';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

@Component({
  selector: 'app-pacientes',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, EmailFormatPipe],
  templateUrl: './pacientes.component.html',
  styleUrls: ['./pacientes.component.css']
})
export class PacientesComponent implements OnInit, AfterViewInit, OnDestroy {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private pacientesService = inject(PacientesService);
  private router = inject(Router);
  private auth = inject(Auth);

  user$ = this.authService.user$;
  pacienteForm: FormGroup;
  pacientes: Paciente[] = [];
  pacientesFiltrados: Paciente[] = [];
  editingId: string | null = null;
  searchTerm: string = '';
  paginaActual: number = 1;
  pacientesPorPagina: number = 5;
  private chartAnio: any = null;
  private chartResumen: any = null;

  readonly soloLetrasRegex = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/;

  constructor() {
    this.pacienteForm = this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(80), Validators.pattern(this.soloLetrasRegex)]],
      apellidos: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(200), Validators.pattern(this.soloLetrasRegex)]],
      fechaNacimiento: ['', Validators.required],
      domicilio: ['', Validators.required],
      correoElectronico: ['', [Validators.required, Validators.email]]
    });
  }

  ngOnInit(): void {
    this.loadPacientes();
  }

  ngAfterViewInit(): void {
    this.renderCharts();
  }

  ngOnDestroy(): void {
    if (this.chartAnio) this.chartAnio.destroy();
    if (this.chartResumen) this.chartResumen.destroy();
  }

  loadPacientes(): void {
    this.pacientesService.getPacientes().subscribe({
      next: (data) => {
        this.pacientes = data;
        this.filtrarPacientes();
        this.renderCharts();
      },
      error: (error) => {
        console.error('Error al cargar pacientes:', error);
        alert('Error al cargar la lista de pacientes');
      }
    });
  }

  filtrarPacientes(): void {
    const term = this.searchTerm.toLowerCase().trim();
    if (!term) {
      this.pacientesFiltrados = [...this.pacientes];
    } else {
      this.pacientesFiltrados = this.pacientes.filter(p =>
        p.nombre.toLowerCase().includes(term) ||
        p.apellidos.toLowerCase().includes(term) ||
        p.correoElectronico.toLowerCase().includes(term) ||
        p.domicilio.toLowerCase().includes(term)
      );
    }
    this.paginaActual = 1;
  }

  onSearch(event: Event): void {
    this.searchTerm = (event.target as HTMLInputElement).value;
    this.filtrarPacientes();
  }

  get pacientesPaginados(): Paciente[] {
    const inicio = (this.paginaActual - 1) * this.pacientesPorPagina;
    return this.pacientesFiltrados.slice(inicio, inicio + this.pacientesPorPagina);
  }

  get totalPaginas(): number {
    return Math.ceil(this.pacientesFiltrados.length / this.pacientesPorPagina);
  }

  get paginas(): number[] {
    return Array.from({ length: this.totalPaginas }, (_, i) => i + 1);
  }

  paginaAnterior(): void {
    if (this.paginaActual > 1) this.paginaActual--;
  }

  paginaSiguiente(): void {
    if (this.paginaActual < this.totalPaginas) this.paginaActual++;
  }

  irAPagina(pagina: number): void {
    this.paginaActual = pagina;
  }

  renderCharts(): void {
    setTimeout(() => {
      this.renderChartAnio();
      this.renderChartResumen();
    }, 500);
  }

  renderChartAnio(): void {
    const canvas = document.getElementById('chartAnio') as HTMLCanvasElement;
    if (!canvas || this.pacientes.length === 0) return;
    if (this.chartAnio) this.chartAnio.destroy();

    const anios: { [key: string]: number } = {};
    this.pacientes.forEach(p => {
      const anio = new Date(p.fechaNacimiento).getFullYear().toString();
      anios[anio] = (anios[anio] || 0) + 1;
    });

    const labels = Object.keys(anios).sort();
    const data = labels.map(a => anios[a]);
    const Chart = (window as any).Chart;
    if (!Chart) return;

    this.chartAnio = new Chart(canvas, {
      type: 'bar',
      data: {
        labels,
        datasets: [{
          label: 'Pacientes',
          data,
          backgroundColor: 'rgba(14, 165, 233, 0.7)',
          borderColor: '#0284c7',
          borderWidth: 2,
          borderRadius: 8
        }]
      },
      options: {
        responsive: true,
        plugins: { legend: { display: false } },
        scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } }
      }
    });
  }

  renderChartResumen(): void {
    const canvas = document.getElementById('chartResumen') as HTMLCanvasElement;
    if (!canvas || this.pacientes.length === 0) return;
    if (this.chartResumen) this.chartResumen.destroy();

    const Chart = (window as any).Chart;
    if (!Chart) return;

    this.chartResumen = new Chart(canvas, {
      type: 'doughnut',
      data: {
        labels: ['Pacientes registrados', 'Capacidad disponible'],
        datasets: [{
          data: [this.pacientes.length, Math.max(10 - this.pacientes.length, 0)],
          backgroundColor: ['rgba(14, 165, 233, 0.8)', 'rgba(226, 232, 240, 0.8)'],
          borderColor: ['#0284c7', '#cbd5e1'],
          borderWidth: 2
        }]
      },
      options: {
        responsive: true,
        plugins: { legend: { position: 'bottom' } }
      }
    });
  }

  onSubmit(): void {
    if (this.pacienteForm.invalid) {
      this.markFormGroupTouched(this.pacienteForm);
      alert('Por favor, completa todos los campos correctamente');
      return;
    }
    const paciente: Paciente = {
      ...this.pacienteForm.value,
      fechaNacimiento: new Date(this.pacienteForm.value.fechaNacimiento),
      ownerId: this.auth.currentUser?.uid || ''
    };
    if (this.editingId) {
      this.updatePaciente(paciente);
    } else {
      this.addPaciente(paciente);
    }
  }

  addPaciente(paciente: Paciente): void {
    this.pacientesService.addPaciente(paciente)
      .then(() => { alert('Paciente agregado exitosamente'); this.resetForm(); })
      .catch(error => { console.error('Error al agregar:', error); alert('Error al agregar el paciente'); });
  }

  updatePaciente(paciente: Paciente): void {
    if (!this.editingId) return;
    this.pacientesService.updatePaciente(this.editingId, paciente)
      .then(() => { alert('Paciente actualizado exitosamente'); this.resetForm(); })
      .catch(error => { console.error('Error al actualizar:', error); alert('Error al actualizar el paciente'); });
  }

  editPaciente(paciente: Paciente): void {
    this.editingId = paciente.id || null;
    let fechaFormateada = '';
    if (paciente.fechaNacimiento) {
      fechaFormateada = new Date(paciente.fechaNacimiento).toISOString().split('T')[0];
    }
    this.pacienteForm.patchValue({
      nombre: paciente.nombre,
      apellidos: paciente.apellidos,
      fechaNacimiento: fechaFormateada,
      domicilio: paciente.domicilio,
      correoElectronico: paciente.correoElectronico
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  deletePaciente(id: string | undefined): void {
    if (!id) return;
    if (confirm('¿Estás seguro de eliminar este paciente?')) {
      this.pacientesService.deletePaciente(id)
        .then(() => alert('Paciente eliminado exitosamente'))
        .catch(error => { console.error('Error al eliminar:', error); alert('Error al eliminar el paciente'); });
    }
  }

  resetForm(): void {
    this.pacienteForm.reset();
    this.editingId = null;
  }

  markFormGroupTouched(formGroup: FormGroup): void {
    Object.values(formGroup.controls).forEach(control => {
      control.markAsTouched();
      if (control instanceof FormGroup) this.markFormGroupTouched(control);
    });
  }

  exportarExcel(): void {
    const datos = this.pacientes.map(p => ({
      'Nombre': p.nombre,
      'Apellidos': p.apellidos,
      'Fecha Nacimiento': new Date(p.fechaNacimiento).toLocaleDateString('es-MX'),
      'Domicilio': p.domicilio,
      'Correo': p.correoElectronico,
      'Owner ID': p.ownerId || ''
    }));
    const ws = XLSX.utils.json_to_sheet(datos);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Pacientes');
    XLSX.writeFile(wb, 'pacientes.xlsx');
  }

  exportarPDF(): void {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.setTextColor(2, 132, 199);
    doc.text('MediGestión - Lista de Pacientes', 14, 20);
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Generado: ${new Date().toLocaleDateString('es-MX')}`, 14, 28);
    doc.text(`Total: ${this.pacientes.length} pacientes`, 14, 34);
    autoTable(doc, {
      startY: 40,
      head: [['Nombre', 'Apellidos', 'Fecha Nac.', 'Domicilio', 'Correo', 'Owner ID']],
      body: this.pacientes.map(p => [
        p.nombre,
        p.apellidos,
        new Date(p.fechaNacimiento).toLocaleDateString('es-MX'),
        p.domicilio,
        p.correoElectronico,
        p.ownerId || ''
      ]),
      headStyles: { fillColor: [2, 132, 199], textColor: 255, fontStyle: 'bold' },
      alternateRowStyles: { fillColor: [240, 249, 255] },
      styles: { fontSize: 9 }
    });
    doc.save('pacientes.pdf');
  }

  logout(): void {
    this.authService.logout()
      .then(() => this.router.navigate(['/login']))
      .catch(error => { console.error('Error al cerrar sesión:', error); alert('Error al cerrar sesión'); });
  }
  irACitas() {
  this.router.navigate(['/citas']);
}
}