import { Component, inject, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HeaderComponent } from './layout/header/header.component';
import { CartService } from './core/services/cart.service';
import { AccountService } from './core/services/account.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, HeaderComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent implements OnInit {
  title = 'ESHOP';
  private cartService = inject(CartService);
  private accountService = inject(AccountService);
  ngOnInit(): void {
    const cartId = localStorage.getItem('cart_id');
    if (cartId) this.cartService.getCart(cartId);
    this.accountService.getUserInfo();
  }
}
