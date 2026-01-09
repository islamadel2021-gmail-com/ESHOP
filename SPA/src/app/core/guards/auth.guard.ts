import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { CryptoService } from '../../shared/helpers/crypto';

export const authGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const encryptedData = localStorage.getItem('e-d');
  let secret = null;
  if (encryptedData) secret = CryptoService.decryptData(encryptedData);
  if (secret) {
    return true;
  } else {
    router.navigate(['/account/login'], {
      queryParams: { returnUrl: state.url },
    });
  }
  return false;
};
