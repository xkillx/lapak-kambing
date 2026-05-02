import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ProductService, ProductList } from '../../core/services/product.service';
import { LoadingService } from '../../core/services/loading.service';
import { LoadingSpinnerComponent } from '../../components/loading-spinner/loading-spinner.component';
import { EmptyStateComponent } from '../../components/empty-state/empty-state.component';
import { ToastService } from '../../core/services/toast.service';
import { ProductCardComponent } from '../../components/product-card/product-card-new.component';

@Component({
  selector: 'app-marketplace',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    LoadingSpinnerComponent,
    EmptyStateComponent,
    ProductCardComponent
  ],
  template: `
    <div class="min-h-screen bg-surface">
      <!-- Hero Section -->
      <section class="relative w-full min-h-[600px] flex items-center overflow-hidden">
        <!-- Background Image with Overlay -->
        <div class="absolute inset-0 z-0">
          <img
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuC8CTn-HPzxgvM9rvjBLgkZTpNf6clH5j2pU7qPI20s8zA3SibY5Agg2My8YCcwMar8CqSnaQyxVKYSn6qXKrmt5NTZSg-EmjL3LtLLDqc7ZddqNiO3fu7P9GCb-o_N7cw8MuLp06DcjN3rsxkTlgz3GvUY9wbvzDXqXtxHIwu9rKq95BLZcAoKw3Wu3ClB-5MvUcVBtaQUe1BosrKsxWMMybV-n3scFPAharufWUg3YfCG7JHr6MwEMp_MNE1Z_YNZWAp0J-NVKabB"
            alt="Wide shot of healthy white goats grazing in a lush green mountain pasture"
            class="w-full h-full object-cover object-right"
            loading="eager"
            decoding="async"
          />
          <div class="absolute inset-0 bg-gradient-to-r from-surface/90 via-surface/60 to-transparent"></div>
        </div>

        <!-- Hero Content -->
        <div class="relative z-10 max-w-screen-2xl mx-auto px-8 md:px-16 w-full">
          <div class="max-w-3xl">
            <span
              class="inline-block px-4 py-1 rounded-full glass-badge text-label-sm font-bold mb-4 tracking-wider uppercase"
            >
              The Digital Agrarian
            </span>
            <h1 class="text-5xl md:text-7xl font-extrabold text-primary leading-[1.02] tracking-[-2%] mb-6 font-headline">
              Cari Hewan Kurban<br />
              Terbaik & Terpercaya
            </h1>
            <p class="text-lg text-on-surface-variant max-w-xl mb-8 leading-relaxed">
              Kami memfasilitasi transaksi aman untuk kebutuhan ibadah Anda dengan standar kesehatan
              livestock tertinggi dan transparansi harga.
            </p>
            <div class="flex flex-wrap gap-4">
              <button
                (click)="scrollToProducts()"
                class="bg-primary text-on-primary px-8 py-4 rounded-xl font-bold flex items-center gap-2 btn-primary"
              >
                Eksplorasi Katalog
                <span class="material-symbols-outlined">arrow_forward</span>
              </button>
              <button
                class="btn-secondary px-8 py-4 flex items-center gap-2"
              >
                Hubungi Peternak
              </button>
            </div>
          </div>
        </div>
      </section>

      <!-- Trust Strip -->
      <section class="bg-surface-container-lowest border-y border-outline-variant/20">
        <div class="max-w-screen-2xl mx-auto px-4 md:px-8 py-6 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div class="flex items-center gap-3">
            <span class="material-symbols-outlined text-primary">verified</span>
            <div>
              <p class="text-sm font-bold text-primary">Terverifikasi & Transparan</p>
              <p class="text-xs text-on-surface-variant">Identitas dan harga jelas.</p>
            </div>
          </div>
          <div class="flex items-center gap-3">
            <span class="material-symbols-outlined text-primary">health_and_safety</span>
            <div>
              <p class="text-sm font-bold text-primary">Standar Kesehatan</p>
              <p class="text-xs text-on-surface-variant">Seleksi kesehatan ternak.</p>
            </div>
          </div>
          <div class="flex items-center gap-3">
            <span class="material-symbols-outlined text-primary">support_agent</span>
            <div>
              <p class="text-sm font-bold text-primary">Bantuan Responsif</p>
              <p class="text-xs text-on-surface-variant">Siap bantu selama transaksi.</p>
            </div>
          </div>
        </div>
      </section>

      <!-- Main Content -->
      <main class="max-w-screen-2xl mx-auto px-4 md:px-8 py-16" id="products">
        <div class="flex flex-col lg:flex-row gap-12">
          <!-- Sidebar Filters -->
          <aside class="w-full lg:w-72 flex-shrink-0">
            <div class="bg-surface-container-low rounded-2xl p-6 lg:sticky lg:top-24 space-editorial">
              <h3 class="headline-lg text-primary mb-6">Filter Pencarian</h3>

              <!-- Animal Type Filter -->
              <div class="mb-8">
                <label class="text-xs font-bold text-outline uppercase tracking-widest mb-4 block label-sm">
                  Jenis Hewan
                </label>
                <div class="space-y-3">
                  <label
                    *ngFor="let type of animalTypes"
                    class="flex items-center gap-3 cursor-pointer group"
                  >
                    <input
                      type="checkbox"
                      [value]="type.value"
                      (change)="toggleFilter('type', type.value)"
                      [checked]="filters.type.includes(type.value)"
                      class="w-5 h-5 rounded border-outline-variant text-primary focus:ring-primary"
                    />
                    <span class="text-sm font-medium group-hover:text-primary transition-colors">
                      {{ type.label }}
                    </span>
                  </label>
                </div>
              </div>

              <!-- Price Range Filter -->
              <div class="mb-8">
                <label class="text-xs font-bold text-outline uppercase tracking-widest mb-4 block label-sm">
                  Rentang Harga (juta)
                </label>
                <div class="space-y-4">
                  <input
                    type="range"
                    min="1"
                    max="50"
                    step="1"
                    [value]="filters.maxPrice / 1000000"
                    (input)="filters.maxPrice = $any($event.target).value * 1000000; applyFilters()"
                    class="w-full h-1 bg-outline-variant rounded-lg appearance-none cursor-pointer accent-primary"
                  />
                  <div class="flex justify-between text-xs font-bold text-on-surface-variant">
                    <span>IDR 1M</span>
                    <span>IDR {{ filters.maxPrice / 1000000 }}M</span>
                  </div>
                </div>
              </div>

              <!-- Weight Range Filter -->
              <div class="mb-8">
                <label class="text-xs font-bold text-outline uppercase tracking-widest mb-4 block label-sm">
                  Berat (kg)
                </label>
                <div class="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    placeholder="Min"
                    [value]="filters.minWeight"
                    (input)="filters.minWeight = $any($event.target).value; applyFilters()"
                    class="input-minimal"
                  />
                  <input
                    type="number"
                    placeholder="Max"
                    [value]="filters.maxWeight"
                    (input)="filters.maxWeight = $any($event.target).value; applyFilters()"
                    class="input-minimal"
                  />
                </div>
              </div>

              <!-- Location Filter -->
              <div class="mb-6">
                <label class="text-xs font-bold text-outline uppercase tracking-widest mb-4 block label-sm">
                  Lokasi
                </label>
                <select
                  [value]="filters.location"
                  (change)="filters.location = $any($event.target).value; applyFilters()"
                  class="w-full input-minimal"
                >
                  <option value="">Semua Lokasi</option>
                  <option *ngFor="let loc of locations" [value]="loc">
                    {{ loc }}
                  </option>
                </select>
              </div>
              <p class="text-xs text-on-surface-variant">
                Filter diterapkan otomatis.
              </p>
              <button
                (click)="resetFilters()"
                class="w-full bg-surface-container-high text-primary py-3 rounded-xl font-bold text-sm hover:bg-surface-container-highest transition-colors"
              >
                Reset Filter
              </button>
            </div>
          </aside>

          <!-- Product Grid -->
          <section class="flex-1">
            <!-- Header -->
            <div class="flex flex-col md:flex-row md:justify-between md:items-end gap-4 mb-8">
              <div>
                <h2 class="display-md text-primary tracking-tight">Katalog Unggulan</h2>
                <p class="text-on-surface-variant text-sm mt-1">
                  Menampilkan {{ products.length }} hewan pilihan peternak terbaik.
                </p>
              </div>
              <div class="flex items-center gap-2 text-sm font-medium text-on-surface-variant">
                <span>Urutkan:</span>
                <select
                  (change)="sortProducts($any($event.target).value)"
                  class="bg-transparent border-none font-bold text-primary focus:ring-0 cursor-pointer"
                >
                  <option value="newest">Terbaru</option>
                  <option value="price_low">Harga Terendah</option>
                  <option value="price_high">Harga Tertinggi</option>
                  <option value="weight">Bobot Tertinggi</option>
                </select>
              </div>
            </div>

            <!-- Loading State -->
            <div *ngIf="isLoading" class="flex justify-center items-center py-20">
              <app-loading-spinner></app-loading-spinner>
            </div>

            <!-- Empty State -->
            <app-empty-state
              *ngIf="!isLoading && filteredProducts.length === 0"
              title="Tidak Ada Produk"
              message="Tidak ada hewan yang sesuai dengan filter Anda. Coba filter berbeda."
              icon="search"
            ></app-empty-state>

            <!-- Products Grid -->
            <div
              *ngIf="!isLoading"
              class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8"
            >
              <app-product-card
                *ngFor="let product of paginatedProducts"
                [product]="product"
              ></app-product-card>
            </div>

            <!-- Pagination -->
            <nav
              *ngIf="!isLoading && filteredProducts.length > itemsPerPage"
              class="mt-12 flex flex-col items-center gap-4"
              aria-label="Pagination"
            >
              <div class="flex items-center gap-2">
                <button
                  (click)="goToPage(currentPage - 1)"
                  [disabled]="currentPage === 1"
                  class="h-10 px-3 rounded-lg border border-outline-variant/30 text-on-surface-variant font-bold transition-all
                         hover:bg-surface-container-high disabled:opacity-40 disabled:cursor-not-allowed"
                  aria-label="Previous page"
                >
                  <span class="material-symbols-outlined">chevron_left</span>
                </button>
                <button
                  *ngFor="let page of pageNumbers"
                  (click)="goToPage(page)"
                  [attr.aria-current]="currentPage === page ? 'page' : null"
                  [class]="['w-10', 'h-10', 'rounded-lg', 'font-bold', 'transition-all', 'border',
                            currentPage === page ? 'bg-primary' : '',
                            currentPage === page ? 'text-on-primary' : '',
                            currentPage === page ? 'border-primary' : 'border-outline-variant/30',
                            currentPage !== page ? 'text-on-surface-variant' : ''].join(' ')"
                >
                  {{ page }}
                </button>
                <button
                  (click)="goToPage(currentPage + 1)"
                  [disabled]="currentPage === totalPages"
                  class="h-10 px-3 rounded-lg border border-outline-variant/30 text-on-surface-variant font-bold transition-all
                         hover:bg-surface-container-high disabled:opacity-40 disabled:cursor-not-allowed"
                  aria-label="Next page"
                >
                  <span class="material-symbols-outlined">chevron_right</span>
                </button>
              </div>
              <p class="text-xs text-on-surface-variant">
                Halaman {{ currentPage }} dari {{ totalPages }}
              </p>
            </nav>
          </section>
        </div>
      </main>
    </div>
  `,
  styles: []
})
export class MarketplaceComponent implements OnInit {
  private productService = inject(ProductService);
  private loadingService = inject(LoadingService);
  private toastService = inject(ToastService);

  products: ProductList[] = [];
  filteredProducts: ProductList[] = [];
  isLoading = false;

  // Filters
  filters = {
    type: [] as string[],
    minPrice: 0,
    maxPrice: 50000000,
    minWeight: 0,
    maxWeight: 0,
    location: '',
    search: ''
  };

  // Pagination
  currentPage = 1;
  itemsPerPage = 9;

  // Options
  animalTypes = [
    { value: 'kambing', label: 'Kambing' },
    { value: 'sapi', label: 'Sapi' },
    { value: 'domba', label: 'Domba' }
  ];

  locations = ['Jabodetabek', 'Bandung', 'Surabaya', 'Semarang', 'Yogyakarta', 'Medan', 'Palembang', 'Makassar', 'Denpasar', 'Lainnya'];

  ngOnInit(): void {
    this.loadProducts();
  }

  async loadProducts(): Promise<void> {
    this.isLoading = true;
    this.loadingService.show();

    try {
      const allProducts = await this.productService.getProducts({
        type: this.filters.type.length > 0 ? this.filters.type[0] : undefined,
        min_price: this.filters.minPrice,
        max_price: this.filters.maxPrice,
        location: this.filters.location,
        search: this.filters.search
      }).toPromise();

      this.products = allProducts || [];
      this.applyFilters();
    } catch (error) {
      this.toastService.error('Gagal memuat produk. Silakan coba lagi.');
      console.error('Error loading products:', error);
    } finally {
      this.isLoading = false;
      this.loadingService.hide();
    }
  }

  get paginatedProducts(): ProductList[] {
    const start = (this.currentPage - 1) * this.itemsPerPage;
    return this.filteredProducts.slice(start, start + this.itemsPerPage);
  }

  get totalPages(): number {
    return Math.ceil(this.filteredProducts.length / this.itemsPerPage);
  }

  get pageNumbers(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  goToPage(page: number): void {
    this.currentPage = page;
    this.scrollToProducts();
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.scrollToProducts();
    }
  }

  toggleFilter(filterType: string, value: string): void {
    if (filterType === 'type') {
      const index = this.filters.type.indexOf(value);
      if (index === -1) {
        this.filters.type.push(value);
      } else {
        this.filters.type.splice(index, 1);
      }
    }
    this.applyFilters();
  }

  applyFilters(): void {
    this.filteredProducts = this.products.filter(product => {
      // Type filter
      if (this.filters.type.length > 0 && !this.filters.type.includes(product.animal_type)) {
        return false;
      }

      // Price filter
      if (product.price < this.filters.minPrice || product.price > this.filters.maxPrice) {
        return false;
      }

      // Location filter
      if (this.filters.location && product.location !== this.filters.location) {
        return false;
      }

      return true;
    });

    this.currentPage = 1;
  }

  sortProducts(sortBy: string): void {
    switch (sortBy) {
      case 'price_low':
        this.filteredProducts.sort((a, b) => a.price - b.price);
        break;
      case 'price_high':
        this.filteredProducts.sort((a, b) => b.price - a.price);
        break;
      default:
        this.filteredProducts.sort((a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
    }
  }

  resetFilters(): void {
    this.filters = {
      type: [],
      minPrice: 0,
      maxPrice: 50000000,
      minWeight: 0,
      maxWeight: 0,
      location: '',
      search: ''
    };
    this.applyFilters();
    this.loadProducts();
  }

  scrollToProducts(): void {
    document.getElementById('products')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}
