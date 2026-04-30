import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ProductService, Product, ProductDetail } from '../../core/services/product.service';
import { LoadingService } from '../../core/services/loading.service';
import { ToastService } from '../../core/services/toast.service';
import { LoadingSpinnerComponent } from '../../components/loading-spinner/loading-spinner.component';
import { ErrorStateComponent } from '../../components/error-state/error-state.component';
import { EmptyStateComponent } from '../../components/empty-state/empty-state.component';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    LoadingSpinnerComponent,
    ErrorStateComponent,
    EmptyStateComponent
  ],
  template: `
    <div class="min-h-screen bg-surface pb-16" *ngIf="!isLoading && !error">
      <!-- Breadcrumb -->
      <nav class="max-w-screen-2xl mx-auto px-4 md:px-8 pt-8">
        <div class="flex items-center gap-2 text-on-surface-variant text-sm overflow-x-auto hide-scrollbar">
          <a [routerLink]="['/']" class="hover:text-primary transition-colors">Marketplace</a>
          <span class="material-symbols-outlined text-sm">chevron_right</span>
          <span class="text-on-surface font-semibold">Product Detail</span>
        </div>
      </nav>

      <!-- Product Detail Content -->
      <main class="max-w-screen-2xl mx-auto px-4 md:px-8 py-8 lg:py-12">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16">
          <!-- Left Column: Visuals -->
          <div class="lg:col-span-7 space-y-6">
            <!-- Hero Image with Asymmetry -->
            <div class="relative overflow-hidden rounded-2xl aspect-[4/3] editorial-shadow bg-surface-container-low">
              <img
                [src]="product?.image_url || 'https://via.placeholder.com/800x600?text=Product+Image'"
                [alt]="product?.name"
                class="w-full h-full object-cover"
              />

              <!-- Floating Badges -->
              <div *ngIf="product" class="absolute top-6 left-6 flex flex-col gap-2">
                <div
                  *ngIf="product.vaccine_status"
                  class="glass-badge px-4 py-2 rounded-full flex items-center gap-2 backdrop-blur-md"
                >
                  <span class="material-symbols-outlined material-symbols-filled text-lg">verified</span>
                  <span class="text-xs font-bold tracking-widest uppercase">
                    Health Certified
                  </span>
                </div>
              </div>
            </div>

            <!-- Description Section -->
            <div *ngIf="product" class="pt-8 space-editorial">
              <h3 class="headline-lg text-on-surface mb-4">Deskripsi</h3>
              <p class="text-on-surface-variant leading-relaxed max-w-2xl">
                {{ product.description || 'Tidak ada deskripsi tersedia untuk produk ini.' }}
              </p>

              <!-- Additional Info -->
              <div class="pt-6 space-y-4">
                <div class="bg-surface-container-low p-6 rounded-xl">
                  <h4 class="font-bold text-on-surface mb-4">Informasi Tambahan</h4>
                  <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div class="flex items-center gap-2">
                      <span class="material-symbols-outlined text-primary">location_on</span>
                      <span class="text-on-surface-variant">{{ product.location }}</span>
                    </div>
                    <div class="flex items-center gap-2">
                      <span class="material-symbols-outlined text-primary">calendar_today</span>
                      <span class="text-on-surface-variant">
                        Ditambahkan: {{ formatDate(product.created_at) }}
                      </span>
                    </div>
                    <div class="flex items-center gap-2">
                      <span class="material-symbols-outlined" [class.text-tertiary]="product.available" [class.text-error]="!product.available">
                        {{ product.available ? 'check_circle' : 'cancel' }}
                      </span>
                      <span [class.text-tertiary]="product.available" [class.text-error]="!product.available">
                        {{ product.available ? 'Tersedia' : 'Tidak Tersedia' }}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Right Column: Specs & CTA -->
          <div class="lg:col-span-5 space-y-8">
            <!-- Header -->
            <header class="space-y-2" *ngIf="product">
              <div class="flex items-center gap-2 text-primary font-label-sm font-bold uppercase tracking-widest">
                <span class="capitalize">{{ product.animal_type }}</span>
                <span class="w-1 h-1 rounded-full bg-outline-variant"></span>
                <span class="capitalize">{{ product.location }}</span>
              </div>

              <h1 class="display-sm text-on-surface tracking-tight leading-tight">
                {{ product.name }}
              </h1>

              <div class="flex items-baseline gap-2 pt-4">
                <span class="display-md text-primary">
                  {{ formatPrice(product.price) }}
                </span>
                <span class="text-on-surface-variant text-sm">/ ekor</span>
              </div>
            </header>

            <!-- Detailed Specs Grid -->
            <div *ngIf="product" class="grid grid-cols-2 gap-4">
              <div class="bg-surface-container-low p-5 rounded-xl flex flex-col gap-1">
                <span class="text-on-surface-variant text-xs font-label uppercase tracking-widest">
                  Berat
                </span>
                <span class="text-lg font-bold text-on-surface">
                  {{ product.weight_kg }} kg
                </span>
              </div>

              <div class="bg-surface-container-low p-5 rounded-xl flex flex-col gap-1">
                <span class="text-on-surface-variant text-xs font-label uppercase tracking-widest">
                  Umur
                </span>
                <span class="text-lg font-bold text-on-surface">
                  {{ product.age_years }} Tahun
                </span>
              </div>

              <div class="bg-surface-container-low p-5 rounded-xl flex flex-col gap-1">
                <span class="text-on-surface-variant text-xs font-label uppercase tracking-widest">
                  Jenis Kelamin
                </span>
                <span class="text-lg font-bold text-on-surface">
                  {{ product.gender === 'jantan' ? 'Jantan' : 'Betina' }}
                </span>
              </div>

              <div class="bg-surface-container-low p-5 rounded-xl flex flex-col gap-1">
                <span class="text-on-surface-variant text-xs font-label uppercase tracking-widest">
                  Status Vaksin
                </span>
                <span class="text-lg font-bold" [class.text-tertiary]="product.vaccine_status" [class.text-outline]="!product.vaccine_status">
                  {{ product.vaccine_status || 'Belum divaksin' }}
                </span>
              </div>
            </div>

            <!-- Seller Profile Card -->
            <div *ngIf="product" class="bg-surface-container-lowest p-6 rounded-2xl editorial-shadow">
              <div class="flex items-center gap-4 mb-4">
                <div class="w-16 h-16 rounded-full overflow-hidden bg-surface-container-high flex items-center justify-center">
                  <span class="material-symbols-outlined text-3xl text-outline">person</span>
                </div>
                <div class="flex-1">
                  <h4 class="font-bold text-lg text-on-surface">
                    {{ product.seller_name || 'Peternak' }}
                  </h4>
                  <div class="flex items-center gap-3 text-sm text-on-surface-variant">
                    <span class="flex items-center gap-1">
                      <span class="material-symbols-outlined text-sm">location_on</span>
                      {{ product.location }}
                    </span>
                  </div>
                </div>
              </div>

              <!-- WhatsApp CTA -->
              <button
                (click)="contactViaWhatsApp()"
                class="w-full bg-tertiary text-white py-4 rounded-xl font-bold flex items-center justify-center gap-3 hover:opacity-90 transition-opacity shadow-float"
              >
                <span class="material-symbols-outlined text-2xl">chat</span>
                <span>Hubungi via WhatsApp</span>
              </button>
            </div>

            <!-- Trust Indicators -->
            <div class="bg-surface-container-low p-6 rounded-xl">
              <h4 class="font-bold text-on-surface mb-4">Garansi & Kepercayaan</h4>
              <div class="space-y-3">
                <div class="flex items-center gap-3 text-sm">
                  <span class="material-symbols-outlined text-tertiary">verified_user</span>
                  <span class="text-on-surface-variant">Terverifikasi oleh Lapak Kambing</span>
                </div>
                <div class="flex items-center gap-3 text-sm">
                  <span class="material-symbols-outlined text-primary">health_and_safety</span>
                  <span class="text-on-surface-variant">Standar kesehatan livestock</span>
                </div>
                <div class="flex items-center gap-3 text-sm">
                  <span class="material-symbols-outlined text-primary">paid</span>
                  <span class="text-on-surface-variant">Pembayaran COD di tempat</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>

    <!-- Loading State -->
    <div *ngIf="isLoading" class="flex justify-center items-center min-h-screen">
      <app-loading-spinner></app-loading-spinner>
    </div>

    <!-- Error State -->
    <app-error-state
      *ngIf="error"
      title="Produk Tidak Ditemukan"
      message="Maaf, produk yang Anda cari tidak ditemukan atau telah dihapus."
      [showRetry]="true"
      (retry)="loadProduct()"
    ></app-error-state>

    <!-- Floating WhatsApp Button (Fixed) -->
    <button
      *ngIf="!error && !isLoading"
      (click)="contactViaWhatsApp()"
      class="fixed bottom-8 right-8 bg-tertiary text-white p-4 rounded-full shadow-float flex items-center justify-center group z-50 hover:scale-105 transition-transform"
      aria-label="Hubungi via WhatsApp"
    >
      <span class="material-symbols-outlined text-3xl">chat</span>
    </button>
  `,
  styles: []
})
export class ProductDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private productService = inject(ProductService);
  private authService = inject(AuthService);
  private loadingService = inject(LoadingService);
  private toastService = inject(ToastService);

  product: ProductDetail | null = null;
  isLoading = false;
  error = false;

  ngOnInit(): void {
    this.loadProduct();
  }

  async loadProduct(): Promise<void> {
    this.isLoading = true;
    this.loadingService.show();

    try {
      const productId = this.route.snapshot.paramMap.get('id');
      if (!productId) {
        this.error = true;
        return;
      }

      const response = await this.productService.getProduct(productId).toPromise();
      if (response) {
        this.product = response;
      } else {
        this.error = true;
      }
    } catch (error) {
      console.error('Error loading product:', error);
      this.error = true;
      this.toastService.error('Gagal memuat detail produk.');
    } finally {
      this.isLoading = false;
      this.loadingService.hide();
    }
  }

  formatPrice(price: number): string {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(price);
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }).format(date);
  }

  contactViaWhatsApp(): void {
    if (!this.product) return;

    const phoneNumber = this.product.seller_phone || '628123456789'; // Default or seller's phone

    const message = `
Halo, saya tertarik membeli:

*Detail Hewan:*
Jenis: ${this.product.animal_type}
Nama: ${this.product.name}
Harga: ${this.formatPrice(this.product.price)}
Berat: ${this.product.weight_kg} kg
Umur: ${this.product.age_years} tahun
Jenis Kelamin: ${this.product.gender}
Status Vaksin: ${this.product.vaccine_status || 'Belum divaksin'}
Lokasi: ${this.product.location}

Apakah masih tersedia?
    `.trim();

    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodedMessage}`;

    window.open(whatsappUrl, '_blank');
    this.toastService.success('Membuka WhatsApp...');
  }
}
