import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Auth, authState } from '@angular/fire/auth';  // ← cambia a authState
import { map } from 'rxjs/operators';

export const authGuard: CanActivateFn = () => {
  const auth = inject(Auth);
  const router = inject(Router);
  
  return authState(auth).pipe(  // ← usa authState en lugar de user
    map(currentUser => {
      if (currentUser) return true;
      router.navigate(['/login']);
      return false;
    })
  );
};