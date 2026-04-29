import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ProductService, Product } from '../../../core/services/product.service';

@Component({
  selector: 'app-my-listings',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="max-w-6xl mx-auto p-6">
      <div class="flex justify-between items-center mb-6">
        <h1 class="text-3xl font-bold">Listing Saya</h1>
        <button
          (click)="router.navigate(['/seller/listings/create'])"
          class="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
        >
          + Tambah Listing
        </button>
      </div>

      @if (isLoading) {
        <div class="text-center py-12">
          <p class="text-gray-600">Memuat listings...</p>
        </div>
      } @else if (products.length === 0) {
        <div class="text-center py-12 bg-gray-50 rounded-lg">
          <p class="text-gray-600 mb-4">Belum ada listing</p>
          <button
            (click)="router.navigate(['/seller/listings/create'])"
            class="text-blue-600 hover:underline"
          >
            Buat listing pertama Anda
          </button>
        </div>
      } @else {
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          @for (product of products; track product.id) {
            <div class="bg-white rounded-lg shadow-md overflow-hidden">
              @if (product.image_url) {
                <img
                  [src]="'http://127.0.0.1:8000' + product.image_url"
                  [alt]="product.name"
                  class="w-full h-48 object-cover"
                />
              } @else {
                <div class="w-full h-48 bg-gray-200 flex items-center justify-center">
                  <span class="text-gray-400">Tidak ada foto</span>
                </div>
              }

              <div class="p-4">
                <div class="flex items-center justify-between mb-2">
                  <span class="text-xs font-semibold text-blue-600 uppercase">
                    {{ product.animal_type }}
                  </span>
                  @if (product.available) {
                    <span class="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">
                      Tersedia
                    </span>
                  } @else {
                    <span class="text-xs bg-gray-100 text-gray-800 px-2 py-1 rounded">
                      Tidak Tersedia
                    </span>
                  }
                </div>

                <h3 class="text-lg font-semibold mb-2">{{ product.name }}</h3>

                <p class="text-2xl font-bold text-blue-600 mb-2">
                  Rp {{ product.price.toLocaleString('id-ID') }}
                </p>

                <div class="text-sm text-gray-600 space-y-1">
                  <p>📍 {{ product.location }}</p>
                  <p>⚖️ {{ product.weight_kg }} kg</p>
                  <p>🎂 {{ product.age_years }} tahun</p>
                  <p>⚥ {{ product.gender === 'jantan' ? 'Jantan' : 'Betina' }}</p>
                </div>

                <div class="flex gap-2 mt-4">
                  <button
                    (click)="viewDetail(product.id)"
                    class="flex-1 bg-blue-50 text-blue-600 py-2 rounded-lg hover:bg-blue-100 text-sm"
                  >
                    Lihat Detail
                  </button>
                  <button
                    (click)="editProduct(product.id)"
                    class="flex-1 border border-blue-600 text-blue-600 py-2 rounded-lg hover:bg-blue-50 text-sm"
                  >
                    Edit
                  </button>
                  <button
                    (click)="deleteProduct(product.id)"
                    class="px-4 py-2 border border-red-600 text-red-600 rounded-lg hover:bg-red-50 text-sm"
                  >
                    Hapus
                  </button>
                </div>
              </div>
            </div>
          }
        </div>

        <!-- Pagination -->
        @if (totalPages > 1) {
          <div class="flex justify-center gap-2 mt-8">
            @for (page of getPageNumbers(); track page) {
              <button
                (click)="goToPage(page)"
                [class.bg-blue-600]="currentPage === page"
                [class.text-white]="currentPage === page"
                [class.bg-gray-200]="currentPage !== page"
                class="px-4 py-2 rounded-lg"
              >
                {{ page }}
              </button>
            }
          </div>
        }
      }

      @if (errorMessage) {
        <div class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg mt-4">
          {{ errorMessage }}
        </div>
      }
    </div>
  `
})
export class MyListingsComponent implements OnInit {
  private productService = inject(ProductService);
  router = inject(Router);

  products: Product[] = [];
  isLoading = true;
  errorMessage: string | null = null;
  currentPage = 1;
  pageSize = 10;
  totalProducts = 0;
  totalPages = 0;

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(): void {
    this.isLoading = true;
    this.errorMessage = null;

    const offset = (this.currentPage - 1) * this.pageSize;

    this.productService.getSellerProducts(this.pageSize, offset).subscribe({
      next: (data) => {
        this.products = data;
        this.totalProducts = data.length;
        this.totalPages = Math.ceil(this.totalProducts / this.pageSize);
        this.isLoading = false;
      },
      error: (error) => {
        this.errorMessage = error.message || 'Gagal memuat listings';
        this.isLoading = false;
      }
    });
  }

  viewDetail(id: string): void {
    this.router.navigate(['/products', id]);
  }

  editProduct(id: string): void {
    this.router.navigate(['/seller/listings', id, 'edit']);
  }

  async deleteProduct(id: string): Promise<void> {
    if (!confirm('Apakah Anda yakin ingin menghapus listing ini?')) {
      return;
    }

    try {
      await this.productService.deleteProduct(id).toPromise();
      this.loadProducts();
    } catch (error: any) {
      this.errorMessage = error.message || 'Gagal menghapus listing';
    }
  }

  getPageNumbers(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  goToPage(page: number): void {
    this.currentPage = page;
    this.loadProducts();
  }
}
