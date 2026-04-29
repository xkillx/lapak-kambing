import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ProductService, ProductList, FilterOptions, ProductFilters } from '../../../core/services/product.service';
import { ProductCardComponent } from '../../../components/product-card/product-card.component';
import { Subject, debounceTime, distinctUntilChanged, takeUntil } from 'rxjs';

@Component({
  selector: 'app-marketplace',
  imports: [CommonModule, FormsModule, ProductCardComponent],
  templateUrl: './marketplace.component.html',
  styleUrl: './marketplace.component.css'
})
export class MarketplaceComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  products: ProductList[] = [];
  filterOptions: FilterOptions | null = null;
  loading = false;
  empty = false;

  filters: ProductFilters = {
    limit: 12,
    offset: 0
  };

  searchSubject = new Subject<string>();

  constructor(
    private productService: ProductService,
    private router: Router
  ) {}

  ngOnInit() {
    this.loadFilterOptions();
    this.loadProducts();

    this.searchSubject.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      takeUntil(this.destroy$)
    ).subscribe(() => {
      this.applyFilters();
    });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadFilterOptions() {
    this.productService.getFilterOptions().subscribe({
      next: (options) => {
        this.filterOptions = options;
      },
      error: (err) => {
        console.error('Failed to load filter options:', err);
        this.filterOptions = {
          types: ['kambing', 'sapi', 'domba'],
          genders: ['jantan', 'betina'],
          locations: ['Jabodetabek', 'Bandung', 'Surabaya', 'Semarang', 'Yogyakarta', 'Medan', 'Palembang', 'Makassar', 'Denpasar', 'Lainnya']
        };
      }
    });
  }

  loadProducts() {
    this.loading = true;
    this.empty = false;

    this.productService.getProducts(this.filters).subscribe({
      next: (products) => {
        this.products = products;
        this.empty = products.length === 0;
        this.loading = false;
      },
      error: (err) => {
        console.error('Failed to load products:', err);
        this.products = [];
        this.empty = true;
        this.loading = false;
      }
    });
  }

  onSearchChange(event: Event) {
    const value = (event.target as HTMLInputElement).value;
    this.searchSubject.next(value);
  }

  applyFilters() {
    this.filters.offset = 0;
    this.loadProducts();
  }

  resetFilters() {
    this.filters = {
      limit: 12,
      offset: 0
    };
    this.loadProducts();
  }

  loadMore() {
    this.filters.offset = (this.filters.offset || 0) + 12;
    this.productService.getProducts(this.filters).subscribe({
      next: (products) => {
        this.products = [...this.products, ...products];
      },
      error: (err) => {
        console.error('Failed to load more products:', err);
      }
    });
  }

  onProductClick(productId: string) {
    this.router.navigate(['/products', productId]);
  }
}
