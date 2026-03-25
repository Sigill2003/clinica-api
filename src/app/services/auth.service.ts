import { Injectable, inject } from '@angular/core';
import { Auth, signInWithPopup, GoogleAuthProvider, signOut, user } from '@angular/fire/auth';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private auth = inject(Auth);
  user$: Observable<any> = user(this.auth);

  loginWithGoogle() {
  const provider = new GoogleAuthProvider();
  console.log('Iniciando signInWithPopup...');
  return signInWithPopup(this.auth, provider)
    .then(cred => {
      console.log('Popup resuelto exitosamente. User:', cred.user?.email);
      return cred;
    })
    .catch(err => {
      console.error('Error en popup:', err.code, err.message);
      throw err;
    });
}

  logout() {
    return signOut(this.auth);
  }
}