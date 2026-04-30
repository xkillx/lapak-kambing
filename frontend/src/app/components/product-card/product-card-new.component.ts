import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

export interface Product {
  id: string;
  animal_type: string;
  name: string;
  price: number;
  weight_kg: number;
  age_years: number;
  gender: string;
  vaccine_status?: string;
  location: string;
  image_url?: string;
  seller_name?: string;
  available: boolean;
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

        <!-- Health Badge (Floating) -->
        <div
          *ngIf="product.vaccine_status"
          class="absolute top-4 left-4 glass-badge px-3 py-1 rounded-full flex items-center gap-2 backdrop-blur-md"
        >
          <span class="material-symbols-outlined text-sm material-symbols-filled">
            verified
          </span>
          <span class="text-xs font-bold tracking-widest uppercase">
            Health Certified
          </span>
        </div>

        <!-- Animal Type Badge -->
        <div
          class="absolute top-4 right-4 bg-primary-container/90 backdrop-blur text-on-primary-container px-3 py-1 rounded-full"
        >
          <span class="text-[10px] font-bold uppercase tracking-widest">
            {{ product.animal_type }}
          </span>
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
          <span class="text-2xl font-black text-primary">
            {{ formatPrice(product.price) }}
          </span>
          <span class="text-xs text-on-surface-variant">/ ekor</span>
        </div>

        <!-- Quick Stats -->
        <div class="flex gap-2 mb-8">
          <div class="bg-surface-container-low px-3 py-2 rounded-lg flex-1 text-center">
            <span class="block text-[10px] text-outline font-label-sm uppercase tracking-tighter">
              Berat
            </span>
            <span class="text-sm font-extrabold text-on-surface">
              {{ product.weight_kg }}kg
            </span>
          </div>
          <div class="bg-surface-container-low px-3 py-2 rounded-lg flex-1 text-center">
            <span class="block text-[10px] text-outline font-label-sm uppercase tracking-tighter">
              Umur
            </span>
            <span class="text-sm font-extrabold text-on-surface">
              {{ product.age_years }} Thn
            </span>
          </div>
          <div class="bg-surface-container-low px-3 py-2 rounded-lg flex-1 text-center">
            <span class="block text-[10px] text-outline font-label-sm uppercase tracking-tighter">
              Kelamin
            </span>
            <span class="text-sm font-extrabold text-on-surface">
              {{ product.gender === 'jantan' ? 'Jantan' : 'Betina' }}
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
  @Input() product!: Product;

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
