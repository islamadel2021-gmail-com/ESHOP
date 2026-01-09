import { Component, inject, OnInit, output } from '@angular/core';
import { CheckoutService } from '../../../core/services/checkout.service';
import { MatRadioModule } from '@angular/material/radio';
import { CartService } from '../../../core/services/cart.service';
import { DeliveryMethod } from '../../../shared/models/deliveryMethod';
@Component({
  selector: 'app-checkout-delivery',
  imports: [MatRadioModule],
  templateUrl: './checkout-delivery.component.html',
  styleUrl: './checkout-delivery.component.scss',
})
export class CheckoutDeliveryComponent implements OnInit {
  checkoutService = inject(CheckoutService);
  cartService = inject(CartService);
  shippingComplete = output<boolean>();
  ngOnInit(): void {
    this.checkoutService.getDeliveryMethods().subscribe((methods) => {
      if (this.cartService.cart()?.deliveryMethodId) {
        const currentMethod = methods.find(
          (m) => m.id === this.cartService.cart()?.deliveryMethodId
        );
        currentMethod &&
          this.cartService.selectedDeliveryMethod.set(currentMethod);
        currentMethod && this.shippingComplete.emit(true);
      }
    });
  }

  updateDeliveryMethod(deliveryMethod: DeliveryMethod) {
    this.cartService.selectedDeliveryMethod.set(deliveryMethod);
    const cart = this.cartService.cart();
    if (cart) {
      cart.deliveryMethodId = deliveryMethod.id;
      this.cartService.setCart(cart);
      this.shippingComplete.emit(true);
    }
  }
}
