import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ProductList } from '../../core/services/product.service';

export interface Product {
  id: string;
  animal_type: string;
  name: string;
  price: number;
  location: string;
  image_url?: string;
  seller_name?: string;
  created_at: string;
}

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <article
      class="group bg-surface-container-lowest rounded-2xl overflow-hidden card-hover cursor-pointer"
      (click)="viewDetail()"
    >
      <!-- Product Image -->
      <div class="relative h-60 overflow-hidden bg-surface-container">
        <img
          [src]="product.image_url || 'https://via.placeholder.com/400x300?text=No+Image'"
          [alt]="product.name"
          class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
          decoding="async"
        />

        <div class="absolute inset-0 bg-gradient-to-t from-surface/60 via-transparent to-transparent"></div>

        <div class="absolute bottom-4 left-4 flex items-center gap-2 text-[11px] font-bold text-on-surface bg-surface/80 backdrop-blur-xl px-3 py-1 rounded-full">
          <span class="material-symbols-outlined text-[14px]">place</span>
          <span class="capitalize">{{ product.location }}</span>
        </div>
      </div>

      <!-- Product Info -->
      <div class="p-6 space-y-4">
        <!-- Title -->
        <div class="flex items-start justify-between gap-3">
          <h3
            class="text-xl font-extrabold text-on-surface group-hover:text-primary transition-colors line-clamp-2"
            [title]="product.name"
          >
            {{ product.name }}
          </h3>
          <span class="text-[11px] font-bold text-primary bg-primary-container/20 px-2 py-1 rounded-full capitalize">
            {{ product.animal_type }}
          </span>
        </div>

        <!-- Price -->
        <div class="flex items-baseline gap-2">
          <span class="text-2xl font-black text-primary">
            {{ formatPrice(product.price) }}
          </span>
          <span class="text-label-md text-on-surface-variant">/ ekor</span>
        </div>

        <!-- Meta -->
        <div class="flex flex-wrap gap-2 text-xs font-semibold text-on-surface-variant">
          <span class="inline-flex items-center gap-1 bg-surface-container-low px-3 py-1 rounded-full">
            <span class="material-symbols-outlined text-[14px]">schedule</span>
            Baru
          </span>
          <span
            *ngIf="product.seller_name"
            class="inline-flex items-center gap-1 bg-surface-container-low px-3 py-1 rounded-full"
          >
            <span class="material-symbols-outlined text-[14px]">storefront</span>
            {{ product.seller_name }}
          </span>
        </div>

        <!-- CTA Button -->
        <button
          class="w-full py-4 bg-primary text-on-primary font-bold rounded-xl
                 hover:opacity-90 transition-all flex justify-center items-center gap-2"
        >
          <span>Lihat Detail</span>
          <span class="material-symbols-outlined text-lg">visibility</span>
        </button>
      </div>
    </article>
  `,
  styles: [`
    .line-clamp-1 {
      display: -webkit-box;
      -webkit-line-clamp: 1;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
    .line-clamp-2 {
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
  `]
})
export class ProductCardComponent {
  @Input() product!: ProductList;

  constructor(private router: Router) {}

  formatPrice(price: number): string {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(price);
  }

  viewDetail(): void {
    this.router.navigate(['/products', this.product.id]);
  }
}
