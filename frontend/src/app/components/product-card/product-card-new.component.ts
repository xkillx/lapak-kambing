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
      <div class="relative h-64 overflow-hidden bg-surface-container">
        <img
          [src]="product.image_url || 'https://via.placeholder.com/400x300?text=No+Image'"
          [alt]="product.name"
          class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />

        <!-- Animal Type Badge -->
        <div class="absolute top-4 right-4 glass-badge px-3 py-1 rounded-full">
          <span class="text-[10px] font-bold uppercase tracking-widest material-symbols-filled mr-2">verified</span>
          <span class="text-[10px] font-bold uppercase tracking-widest">{{ product.animal_type }}</span>
        </div>
      </div>

      <!-- Product Info -->
      <div class="p-6">
        <!-- Title & Location -->
        <div class="flex justify-between items-start mb-2">
          <h3
            class="text-xl font-bold text-on-surface group-hover:text-primary transition-colors line-clamp-1"
            [title]="product.name"
          >
            {{ product.name }}
          </h3>
          <span class="text-xs font-bold text-outline bg-surface-container-low px-2 py-1 rounded">
            {{ product.location }}
          </span>
        </div>

        <!-- Price -->
        <div class="flex items-baseline gap-2 mb-6">
          <span class="text-display-sm font-black text-primary">
            {{ formatPrice(product.price) }}
          </span>
          <span class="text-label-md text-on-surface-variant">/ ekor</span>
        </div>

        <!-- Quick Stats -->
        <div class="flex gap-2 mb-8">
          <div class="bg-surface-container-low px-3 py-2 rounded-lg flex-1 text-center">
            <span class="block text-[10px] text-outline font-label-sm uppercase tracking-tighter">
              Berat
            </span>
            <span class="text-sm font-extrabold text-on-surface">
              {{ product.location }}
            </span>
          </div>
          <div class="bg-surface-container-low px-3 py-2 rounded-lg flex-1 text-center">
            <span class="block text-[10px] text-outline font-label-sm uppercase tracking-tighter">
              Jenis
            </span>
            <span class="text-sm font-extrabold text-on-surface capitalize">
              {{ product.animal_type }}
            </span>
          </div>
        </div>

        <!-- CTA Button -->
        <button
          class="w-full py-4 bg-surface-container-high text-primary font-bold rounded-xl
                 group-hover:bg-primary group-hover:text-on-primary transition-all
                 flex justify-center items-center gap-2"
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
