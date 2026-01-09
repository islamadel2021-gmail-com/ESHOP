import { Component, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { OrderSummaryComponent } from '../../shared/components/order-summary/order-summary.component';
import { MatStepper, MatStepperModule } from '@angular/material/stepper';
import { MatButton } from '@angular/material/button';
import { Router, RouterLink } from '@angular/router';
import { StripeService } from '../../core/services/stripe.service';
import {
  ConfirmationToken,
  StripeAddressElement,
  StripeAddressElementChangeEvent,
  StripePaymentElement,
  StripePaymentElementChangeEvent,
} from '@stripe/stripe-js';
import { SnackbarService } from '../../core/services/snackbar.service';
import {
  MatCheckboxChange,
  MatCheckboxModule,
} from '@angular/material/checkbox';
import { StepperSelectionEvent } from '@angular/cdk/stepper';
import { Address } from '../../shared/models/user';
import { AccountService } from '../../core/services/account.service';
import { CheckoutDeliveryComponent } from './checkout-delivery/checkout-delivery.component';
import { CartService } from '../../core/services/cart.service';
import { CheckoutReviewComponent } from './checkout-review/checkout-review.component';
import { OrderForCreate, ShippingAddress } from '../../shared/models/order';
import { OrderService } from '../../core/services/order.service';

@Component({
  selector: 'app-checkout',
  imports: [
    OrderSummaryComponent,
    MatStepperModule,
    MatButton,
    RouterLink,
    MatCheckboxModule,
    CheckoutDeliveryComponent,
    CheckoutReviewComponent,
  ],
  templateUrl: './checkout.component.html',
  styleUrl: './checkout.component.scss',
})
export class CheckoutComponent implements OnInit, OnDestroy {
  private stripeService = inject(StripeService);
  private addressElement?: StripeAddressElement;
  private paymentElement?: StripePaymentElement;
  private snackbarService = inject(SnackbarService);
  private accountService = inject(AccountService);
  private orderService = inject(OrderService);
  private router = inject(Router);
  cartService = inject(CartService);
  confirmationToken?: ConfirmationToken;
  isDefaultAddress = false;
  completionStatus = signal({
    address: false,
    shipping: false,
    payment: false,
  });

  async ngOnInit() {
    try {
      this.addressElement = await this.stripeService.createAddressElement();
      this.addressElement.mount('#address-element');
      this.addressElement.on('change', this.handleAddressChange);

      this.paymentElement = await this.stripeService.createPaymentElement();
      this.paymentElement.mount('#payment-element');
      this.paymentElement.on('change', this.handlePaymentChange);
    } catch (error: any) {
      this.snackbarService.error(error.message);
    }
  }

  ngOnDestroy(): void {
    this.stripeService.disposeElements();
  }

  setAsDefaultAddress(event: MatCheckboxChange) {
    this.isDefaultAddress = event.checked;
  }

  async getConfirmationToken() {
    try {
      if (Object.values(this.completionStatus()).every(Boolean)) {
        const { confirmationToken, error } =
          await this.stripeService.CreateConfirmationToken();
        if (error) throw new Error(error.message);
        this.confirmationToken = confirmationToken;
        console.log(this.confirmationToken);
      }
    } catch (error) {}
  }

  async onStepChange(event: StepperSelectionEvent) {
    if (event.selectedIndex === 1) {
      if (this.isDefaultAddress) {
        const address = (await this.getAddressFormStripeAddress()) as Address;
        address && this.accountService.updateAddress(address).subscribe();
      }
    }
    if (event.selectedIndex === 2) {
      this.stripeService.createOrUpdatePaymentIntent().subscribe();
    }
    if (event.selectedIndex === 3) {
      await this.getConfirmationToken();
    }
  }
  private async getAddressFormStripeAddress(): Promise<
    Address | ShippingAddress | null
  > {
    const result = await this.addressElement?.getValue();
    const address = result?.value.address;
    return address
      ? {
          ...address,
          name: result.value.name,
          line2: address.line2 || undefined,
        }
      : null;
  }

  handleAddressChange = (event: StripeAddressElementChangeEvent) => {
    this.completionStatus.update((state) => {
      state.address = event.complete;
      return state;
    });
  };

  handlePaymentChange = (event: StripePaymentElementChangeEvent) => {
    this.completionStatus.update((state) => {
      state.payment = event.complete;
      return state;
    });
  };

  handleShippingChange = (event: boolean) => {
    this.completionStatus.update((state) => {
      state.shipping = event;
      return state;
    });
  };

  async checkout(stepper: MatStepper) {
    try {
      if (this.confirmationToken) {
        const result = await this.stripeService.confirmPayment(
          this.confirmationToken
        );
        setTimeout(async () => {
          if (result.paymentIntent?.status === 'succeeded') {
            const orderForCreate = await this.createOrderModel();
            this.orderService.createOrder(orderForCreate).subscribe({
              next: (order) => {
                this.cartService.deleteCart();
                this.cartService.selectedDeliveryMethod.set(null);
                this.router.navigateByUrl('/checkout/success');
              },
              error: (error) => {
                throw new Error(error.message);
              },
            });
          }
        }, 100);
        if (result.error) {
          throw new Error(result.error.message);
        }
      }
    } catch (error: any) {
      this.snackbarService.error(error.message);
      stepper.previous();
    }
  }

  private async createOrderModel(): Promise<OrderForCreate> {
    const cart = this.cartService.cart();
    const shippingAddress =
      (await this.getAddressFormStripeAddress()) as ShippingAddress;
    const card = this.confirmationToken?.payment_method_preview.card;

    if (!cart?.id || !cart.deliveryMethodId || !card || !shippingAddress) {
      throw new Error('Problem creating order');
    }

    const orderForCreate: OrderForCreate = {
      cartId: cart.id,
      paymentSummary: {
        last4: +card.last4,
        brand: card.brand,
        expMonth: card.exp_month,
        expYear: card.exp_year,
      },
      deliveryMethodId: cart.deliveryMethodId,
      shippingAddress,
      discount: this.cartService.totals()?.discount,
    };
    return orderForCreate;
  }
}
