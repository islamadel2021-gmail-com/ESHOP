import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { CartService } from '../services/cart.service';
import { SnackbarService } from '../services/snackbar.service';

export const emptyCartGuard: CanActivateFn = (route, state) => {
  const cartService = inject(CartService);
  const router = inject(Router);
  const snackbar = inject(SnackbarService);
  if (!localStorage.getItem('cart_id')) {
    snackbar.error('Cart is empty');
    {
      router.navigateByUrl('/catalog');
      return false;
    }
  }
  return true;
};
