import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AccountService } from '../services/account.service';
import { SnackbarService } from '../services/snackbar.service';

export const adminGuard: CanActivateFn = (route, state) => {
  const accountService = inject(AccountService);
  const router = inject(Router);
  const snackbarService = inject(SnackbarService);
  setTimeout(() => {
    if (accountService.isAdmin()) {
      return true;
    } else {
      snackbarService.error('You are not authorized to access this area');
      router.navigate(['/catalog']);
      return false;
    }
  }, 1000);
  return true;
};
