import { computed, inject, Injectable, signal } from '@angular/core';
import { environment } from '../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { Cart, CartItem, Coupon } from '../../shared/models/cart';
import { Product } from '../../shared/models/product';
import { Router } from '@angular/router';
import { DeliveryMethod } from '../../shared/models/deliveryMethod';

@Injectable({
  providedIn: 'root',
})
export class CartService {
  baseUrl = environment.apiUrl;
  private http = inject(HttpClient);
  private router = inject(Router);
  cart = signal<Cart | null>(null);
  selectedDeliveryMethod = signal<DeliveryMethod | null>(null);
  itemsCount = computed(() =>
    this.cart()?.items.reduce((sum, item) => sum + item.quantity, 0)
  );

  totals = computed(() => {
    const cart = this.cart();
    if (!cart) return;
    const delivery = this.selectedDeliveryMethod();
    const subtotal =
      cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0) /
      100;
    const deliveryFee = delivery ? delivery.price : 0;
    let discount = 0;
    if (cart.coupon) {
      if (cart.coupon.amountOff) {
        discount = cart.coupon.amountOff;
      } else if (cart.coupon.percentOff) {
        discount = (subtotal * cart.coupon.percentOff) / 100;
      }
    }
    return {
      subtotal,
      deliveryFee,
      discount,
      total: subtotal - discount + deliveryFee,
    };
  });

  getCart(id: string) {
    return this.http.get<Cart>(this.baseUrl + 'cart?id=' + id).subscribe({
      next: (cart) => this.cart.set(cart),
    });
  }

  setCart(cart: Cart) {
    return this.http.post<Cart>(this.baseUrl + 'cart', cart).subscribe({
      next: (cart) => this.cart.set(cart),
    });
  }

  addItemToCart(item: CartItem | Product, quantity = 1) {
    const cart = this.cart() ?? this.createCart();
    const items = cart.items;
    const index = items.findIndex((i) => i.id === item.id);
    if (index === -1) {
      if (this.isProduct(item)) {
        item = this.mapProductToCartItem(item);
      }
      item.quantity = quantity;
      items.push(item);
    } else {
      items[index].quantity += quantity;
    }
    this.setCart(cart);
  }

  removeItemFromCart(productId: number, quantity = 1) {
    const cart = this.cart();
    if (!cart) return;
    const index = cart.items.findIndex((i) => i.id === productId);
    if (index !== -1) {
      if (cart.items[index].quantity > quantity) {
        cart.items[index].quantity -= quantity;
      } else {
        cart.items.splice(index, 1);
      }
      if (cart.items.length === 0) {
        this.deleteCart();
        this.router.navigateByUrl('/catalog');
      } else {
        this.setCart(cart);
      }
    }
  }

  deleteCart() {
    this.http.delete(this.baseUrl + 'cart?id=' + this.cart()?.id).subscribe({
      next: () => {
        localStorage.removeItem('cart_id');
        this.cart.set(null);
      },
    });
  }

  createCart(): Cart {
    const cart = new Cart();
    localStorage.setItem('cart_id', cart.id);
    return cart;
  }
  private isProduct(item: CartItem | Product): item is Product {
    return (item as Product).quantityInStock !== undefined;
  }
  private mapProductToCartItem(item: Product): CartItem {
    return {
      id: item.id,
      name: item.name,
      arabicName: item.arabicName,
      price: item.price,
      quantity: 0,
      pictureUrl: item.pictureUrl,
      brand: item.brand,
      type: item.type,
    };
  }

  applyDiscount(code: string) {
    return this.http.get<Coupon>(this.baseUrl + 'coupon/' + code);
  }
}
