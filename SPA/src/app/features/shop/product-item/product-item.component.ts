import { Component, inject, Input, OnInit } from '@angular/core';
import { Product } from '../../../shared/models/product';
import { NgClass, SlicePipe } from '@angular/common';
import { MatButton } from '@angular/material/button';
import {
  MatCard,
  MatCardContent,
  MatCardActions,
} from '@angular/material/card';
import { MatIcon } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { CartService } from '../../../core/services/cart.service';
import { TranslateModule } from '@ngx-translate/core';
import { TranslationService } from '../../../core/services/translation.service';

@Component({
  selector: 'app-product-item',
  imports: [
    MatCard,
    MatCardContent,
    MatCardActions,
    MatIcon,
    MatButton,
    SlicePipe,
    RouterLink,
    TranslateModule,
    NgClass,
  ],
  templateUrl: './product-item.component.html',
  styleUrls: ['./product-item.component.css'],
})
export class ProductItemComponent {
  @Input() product?: Product;
  cartService = inject(CartService);
  translationService = inject(TranslationService);
}
