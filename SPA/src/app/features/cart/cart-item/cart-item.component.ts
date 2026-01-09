import { Component, inject, input } from '@angular/core';
import { CartItem } from '../../../shared/models/cart';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { CartService } from '../../../core/services/cart.service';

@Component({
  selector: 'app-cart-item',
  imports: [MatButton, MatIcon, RouterLink],
  templateUrl: './cart-item.component.html',
  styleUrl: './cart-item.component.scss',
})
export class CartItemComponent {
  item = input.required<CartItem>();
  cartService = inject(CartService);

  incrementQuantity() {
    this.cartService.addItemToCart(this.item());
  }

  decrementQuantity() {
    this.cartService.removeItemFromCart(this.item().id);
  }

  removeItemFromCart() {
    this.cartService.removeItemFromCart(this.item().id, this.item().quantity);
  }
}
