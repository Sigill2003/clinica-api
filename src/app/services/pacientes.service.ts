import { Injectable, inject } from '@angular/core';
import { Firestore, collection, addDoc, collectionData, doc, updateDoc, deleteDoc, query, where } from '@angular/fire/firestore';
import { Auth } from '@angular/fire/auth';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Paciente } from '../models/paciente.model';

@Injectable({
  providedIn: 'root'
})
export class PacientesService {
  private firestore = inject(Firestore);
  private auth = inject(Auth);
  private pacientesCollection = collection(this.firestore, 'pacientes');

  getPacientes(): Observable<Paciente[]> {
    const uid = this.auth.currentUser?.uid;
    const q = query(this.pacientesCollection, where('ownerId', '==', uid));
    
    return collectionData(q, { idField: 'id' }).pipe(
      map((pacientes: any[]) => pacientes.map(p => ({
        ...p,
        fechaNacimiento: p.fechaNacimiento?.toDate ?
                         p.fechaNacimiento.toDate() :
                         new Date(p.fechaNacimiento)
      })))
    ) as Observable<Paciente[]>;
  }

  addPaciente(paciente: Paciente): Promise<any> {
    return addDoc(this.pacientesCollection, paciente);
  }

  updatePaciente(id: string, paciente: Partial<Paciente>): Promise<void> {
    const pacienteDoc = doc(this.firestore, `pacientes/${id}`);
    return updateDoc(pacienteDoc, paciente);
  }

  deletePaciente(id: string): Promise<void> {
    const pacienteDoc = doc(this.firestore, `pacientes/${id}`);
    return deleteDoc(pacienteDoc);
  }
}