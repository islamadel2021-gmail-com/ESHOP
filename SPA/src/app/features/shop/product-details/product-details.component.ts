import { Component, inject, OnInit } from '@angular/core';
import { ProductService } from '../../../core/services/product.service';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Product } from '../../../shared/models/product';
import { MatIcon } from '@angular/material/icon';
import { MatButton } from '@angular/material/button';
import { MatDivider } from '@angular/material/divider';
import { MatFormField } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { PinchZoomComponent } from '@meddv/ngx-pinch-zoom';
import { CartService } from '../../../core/services/cart.service';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { NgClass } from '@angular/common';
import { TranslationService } from '../../../core/services/translation.service';

@Component({
  selector: 'app-product-details',
  imports: [
    MatIcon,
    MatButton,
    MatDivider,
    MatFormField,
    MatInput,
    RouterLink,
    PinchZoomComponent,
    FormsModule,
    TranslateModule,
    NgClass,
  ],
  templateUrl: './product-details.component.html',
  styleUrl: './product-details.component.scss',
})
export class ProductDetailsComponent implements OnInit {
  private productService = inject(ProductService);
  private activatedRoute = inject(ActivatedRoute);
  private cartService = inject(CartService);
  translationService = inject(TranslationService);
  product?: Product;
  quantityInCart = 0;
  quantity = 1;
  ngOnInit(): void {
    const id = this.activatedRoute.snapshot.paramMap.get('id');
    if (id) {
      this.productService.getProduct(+id).subscribe({
        next: (response) => {
          this.product = response;
          this.updateQuantityInCart();
        },
        error: (error) => console.log(error),
      });
    }
  }

  updateQuantityInCart() {
    this.quantityInCart =
      this.cartService.cart()?.items.find((i) => i.id === this.product?.id)
        ?.quantity || 0;
    this.quantity = this.quantityInCart || 1;
  }

  getButtonText() {
    if (this.translationService.getCurrentLanguage() === 'en')
      return this.quantityInCart > 0 ? 'Update cart' : 'Add to cart';
    return this.quantityInCart > 0 ? 'تحديث السلة' : 'أضف إلى السلة';
  }

  updateCart() {
    if (!this.product) return;
    if (this.quantity > this.quantityInCart) {
      const itemsToAdd = this.quantity - this.quantityInCart;
      this.quantityInCart += itemsToAdd;
      this.cartService.addItemToCart(this.product, itemsToAdd);
    } else {
      const itemsToRemove = this.quantityInCart - this.quantity;
      this.quantityInCart -= itemsToRemove;
      this.cartService.removeItemFromCart(this.product.id, itemsToRemove);
    }
  }
}
