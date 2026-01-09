import {
  AfterViewInit,
  Component,
  inject,
  OnInit,
  ViewChild,
} from '@angular/core';
import { ProductService } from '../../core/services/product.service';
import { Product } from '../../shared/models/product';
import { ProductItemComponent } from './product-item/product-item.component';
import { MatDialog } from '@angular/material/dialog';
import { FiltersDialogComponent } from './filters-dialog/filters-dialog.component';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { ProductParams } from '../../shared/models/ProductParams';
import { MatMenu, MatMenuTrigger } from '@angular/material/menu';
import {
  MatListOption,
  MatSelectionList,
  MatSelectionListChange,
} from '@angular/material/list';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { Pagination } from '../../shared/models/pagination';
import { FormsModule } from '@angular/forms';
import { MatFormField, MatSuffix } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { NgClass } from '@angular/common';
import { TranslationService } from '../../core/services/translation.service';
@Component({
  selector: 'app-shop',
  imports: [
    ProductItemComponent,
    MatButton,
    MatIcon,
    MatMenu,
    MatMenuTrigger,
    MatSelectionList,
    MatListOption,
    MatPaginator,
    FormsModule,
    MatFormField,
    MatInput,
    MatSuffix,
    MatProgressSpinner,
    TranslateModule,
    NgClass,
  ],
  templateUrl: './shop.component.html',
  styleUrls: ['./shop.component.css'],
})
export class ShopComponent implements OnInit, AfterViewInit {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  private productService = inject(ProductService);
  private dialogService = inject(MatDialog);
  translationService = inject(TranslationService);
  private translate = inject(TranslateService);
  products?: Pagination<Product>;
  productParams: ProductParams = new ProductParams();
  selectedSort: string = 'name';
  sortOptions = [
    { value: 'name', label: 'Alphabetical' },
    { value: 'priceAsc', label: 'Price: Low-High' },
    { value: 'priceDesc', label: 'Price: High-Low' },
  ];
  pageSizeOptions = [4, 8, 12, 16];

  ngOnInit(): void {
    this.initializeShop();
    this.translatePaginator();
    this.translate.onLangChange.subscribe(() => this.translatePaginator());
  }

  ngAfterViewInit(): void {
    this.translatePaginator();
    this.translate.onLangChange.subscribe(() => this.translatePaginator());
  }

  initializeShop() {
    this.productService.getBrands();
    this.productService.getTypes();
    this.getProducts();
  }
  getProducts() {
    this.productService.getProducts(this.productParams).subscribe({
      next: (response) => (this.products = response),
      error: (error) => console.log(error),
    });
  }
  openFiltersDialog() {
    const dialogRef = this.dialogService.open(FiltersDialogComponent, {
      minWidth: '500px',
      data: {
        selectedBrands: this.productParams.brands,
        selectedTypes: this.productParams.types,
      },
    });
    dialogRef.afterClosed().subscribe({
      next: (result) => {
        if (result) {
          this.productParams.brands = result.selectedBrands;
          this.productParams.types = result.selectedTypes;
          this.productParams.pageNumber = 1;
          this.getProducts();
        }
      },
    });
  }
  onSortChange(event: MatSelectionListChange) {
    const selectedOption = event.options[0];
    if (selectedOption) {
      this.productParams.sort = selectedOption.value;
      this.productParams.pageNumber = 1;
      this.getProducts();
    }
  }
  onPageChanged(event: PageEvent) {
    if (event.pageSize !== this.productParams.pageSize) {
      this.productParams.pageSize = event.pageSize;
      this.paginator?.firstPage();
    } else {
      this.productParams.pageNumber = event.pageIndex + 1;
      this.productParams.pageSize = event.pageSize;
    }
    this.getProducts();
  }

  onSearchChange() {
    this.productParams.pageNumber = 1;
    this.getProducts();
  }

  translatePaginator() {
    setTimeout(() => {
      this.translate
        .get(['PAGINATOR.ITEMS_PER_PAGE', 'PAGINATOR.RANGE_LABEL'])
        .subscribe((translations) => {
          this.paginator._intl.itemsPerPageLabel =
            translations['PAGINATOR.ITEMS_PER_PAGE'];
          // Custom getRangeLabel
          this.paginator._intl.getRangeLabel = (
            page: number,
            pageSize: number,
            length: number
          ) => {
            if (length === 0 || pageSize === 0) {
              return this.translate.instant('PAGINATOR.RANGE_LABEL_EMPTY', {
                length,
              });
            }
            const startIndex = page * pageSize;
            const endIndex = Math.min(startIndex + pageSize, length);
            return this.translate.instant('PAGINATOR.RANGE_LABEL', {
              start: startIndex + 1,
              end: endIndex,
              length,
            });
          };
          this.paginator._intl.changes.next();
        });
    }, 100);
  }
}
