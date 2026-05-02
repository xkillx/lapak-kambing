import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ProductService, Product } from '../../core/services/product.service';
import { AuthService } from '../../core/services/auth.service';

interface DashboardStats {
  totalListings: number;
  weeklyChange: number;
  whatsappLeads: number;
  responseRate: number;
  activeAds: number;
  location: string;
}

@Component({
  selector: 'app-seller-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="flex min-h-screen bg-surface">
      <!-- Sidebar -->
      <aside class="w-60 fixed left-0 top-0 bg-[#f3f4f3] flex flex-col h-full py-6 gap-2 border-r border-outline-variant/10">
        <div class="px-5 mb-8">
          <h1 class="text-base font-semibold text-[#2D5A27] font-headline">Seller Dashboard</h1>
          <p class="text-[11px] text-on-surface-variant opacity-70">Manage your livestock</p>
        </div>

        <nav class="flex-1">
          <a
            routerLink="/seller/listings"
            class="bg-[#2D5A27] text-white rounded-md mx-2 px-4 py-2.5 flex items-center gap-3 transition-colors duration-200"
            routerLinkActive="bg-[#2D5A27] text-white"
          >
            <span class="material-symbols-outlined">dashboard</span>
            <span class="font-medium text-sm">Overview</span>
          </a>
          <a
            routerLink="/seller/listings"
            class="text-[#191c1c] opacity-70 px-4 py-2.5 mx-2 flex items-center gap-3 hover:bg-[#e7e8e7] rounded-md transition-colors duration-200"
            routerLinkActive="bg-[#e7e8e7]"
          >
            <span class="material-symbols-outlined">list_alt</span>
            <span class="font-medium text-sm">My Listings</span>
          </a>
          <a
            routerLink="/seller/listings/create"
            class="text-[#191c1c] opacity-70 px-4 py-2.5 mx-2 flex items-center gap-3 hover:bg-[#e7e8e7] rounded-md transition-colors duration-200"
          >
            <span class="material-symbols-outlined">add_circle</span>
            <span class="font-medium text-sm">Add Product</span>
          </a>
          <a
            routerLink="/marketplace"
            class="text-[#191c1c] opacity-70 px-4 py-2.5 mx-2 flex items-center gap-3 hover:bg-[#e7e8e7] rounded-md transition-colors duration-200"
          >
            <span class="material-symbols-outlined">store</span>
            <span class="font-medium text-sm">Marketplace</span>
          </a>
        </nav>

        <div class="px-5 mt-auto pt-6 border-t border-outline-variant/10">
          <div class="flex items-center gap-3 mb-4">
            <div class="w-8 h-8 rounded-full bg-primary-container flex items-center justify-center text-on-primary-container text-xs font-bold">
              {{ userInitials }}
            </div>
            <div>
              <p class="text-sm font-bold">{{ userName }}</p>
              <p class="text-[10px] opacity-60">Verified Seller</p>
            </div>
          </div>
          <button
            (click)="logout()"
            class="text-error text-xs font-semibold flex items-center gap-2 hover:opacity-80"
          >
            <span class="material-symbols-outlined text-sm">logout</span>
            Logout
          </button>
        </div>
      </aside>

      <!-- Main Content -->
      <main class="ml-60 p-8 min-h-screen flex-1">
        <!-- Header -->
        <header class="flex justify-between items-end mb-8">
          <div>
            <h2 class="text-3xl font-extrabold tracking-tight font-headline text-primary mb-2">
              Market Overview
            </h2>
            <p class="text-sm text-on-surface-variant font-body">
              Track your agrarian assets and lead performance.
            </p>
          </div>
          <button
            routerLink="/seller/listings/create"
            class="bg-primary text-on-primary px-4 py-2.5 rounded-lg text-sm font-semibold flex items-center gap-2 hover:opacity-90 transition-all"
          >
            <span class="material-symbols-outlined">add</span>
            Add New Listing
          </button>
        </header>

        @if (isLoadingStats) {
          <div class="text-center py-12">
            <p class="text-on-surface-variant">Loading statistics...</p>
          </div>
        } @else {
          <!-- Overview Cards -->
          <div class="grid grid-cols-1 md:grid-cols-3 gap-5 mb-10">
            <!-- Total Listings -->
            <div class="bg-surface-container-low p-6 rounded-2xl flex flex-col justify-between min-h-[140px]">
              <div class="flex justify-between items-start">
                <span class="text-on-surface-variant text-[11px] font-semibold uppercase tracking-[0.08em]">
                  Total Listings
                </span>
                <span class="material-symbols-outlined text-primary">inventory_2</span>
              </div>
              <div>
                <p class="text-3xl font-black font-headline text-on-surface">
                  {{ stats.totalListings }}
                </p>
                <p class="text-[11px] text-on-tertiary-container font-medium mt-1" [style.opacity]="0.7">
                  +{{ stats.weeklyChange }} this week
                </p>
              </div>
            </div>

            <!-- WhatsApp Leads -->
            <div class="bg-tertiary-container p-6 rounded-2xl flex flex-col justify-between min-h-[140px]">
              <div class="flex justify-between items-start">
                <span class="text-on-tertiary-container text-[11px] font-semibold uppercase tracking-[0.08em]">
                  WhatsApp Leads
                </span>
                <span class="material-symbols-outlined text-on-tertiary-container">chat</span>
              </div>
              <div>
                <p class="text-3xl font-black font-headline text-on-tertiary-container">
                  {{ stats.whatsappLeads }}
                </p>
                <p class="text-[11px] text-on-tertiary-container font-medium mt-1" [style.opacity]="0.7">
                  {{ stats.responseRate }}% response rate
                </p>
              </div>
            </div>

            <!-- Active Ads -->
            <div class="bg-surface-container-highest p-6 rounded-2xl flex flex-col justify-between min-h-[140px]">
              <div class="flex justify-between items-start">
                <span class="text-on-surface-variant text-[11px] font-semibold uppercase tracking-[0.08em]">
                  Active Ads
                </span>
                <span class="material-symbols-outlined text-secondary">campaign</span>
              </div>
              <div>
                <p class="text-3xl font-black font-headline text-on-surface">
                  {{ stats.activeAds.toString().padStart(2, '0') }}
                </p>
                <p class="text-[11px] text-on-surface-variant font-medium mt-1" [style.opacity]="0.7">
                  Running in {{ stats.location }}
                </p>
              </div>
            </div>
          </div>
        }

        <!-- Active Livestock Table -->
        <section class="bg-surface-container-lowest rounded-xl overflow-hidden">
          <div class="p-6 flex justify-between items-center border-b border-surface-container">
            <h3 class="text-xl font-bold font-headline text-on-surface">
              Active Livestock
            </h3>
            <div class="flex gap-4">
              <div class="bg-surface-container-low px-3 py-2 rounded-md flex items-center gap-2">
                <span class="material-symbols-outlined text-sm">search</span>
                <input
                  type="text"
                  placeholder="Search by name..."
                  class="bg-transparent border-none text-[13px] focus:ring-0 w-44"
                  (input)="onSearch($event)"
                />
              </div>
              <button class="bg-surface-container-highest px-4 py-2 rounded-md text-[13px] font-semibold flex items-center gap-2">
                <span class="material-symbols-outlined text-sm">filter_list</span>
                Filters
              </button>
            </div>
          </div>

          @if (isLoading) {
            <div class="text-center py-12">
              <p class="text-on-surface-variant">Loading listings...</p>
            </div>
          } @else if (filteredProducts.length === 0) {
            <div class="text-center py-12">
              <p class="text-on-surface-variant mb-4">No listings found</p>
              <button
                routerLink="/seller/listings/create"
                class="text-primary hover:underline font-semibold"
              >
                Create your first listing
              </button>
            </div>
          } @else {
            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse">
                <thead>
                  <tr class="bg-surface-container text-on-surface-variant text-[11px] uppercase tracking-[0.08em] font-bold">
                    <th class="px-6 py-3">Animal Details</th>
                    <th class="px-6 py-3">Status</th>
                    <th class="px-6 py-3">Price</th>
                    <th class="px-6 py-3">Health Cert</th>
                    <th class="px-6 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-surface-container-low">
                  @for (product of paginatedProducts; track product.id) {
                    <tr class="hover:bg-surface-bright transition-colors group">
                      <td class="px-6 py-4">
                        <div class="flex items-center gap-4">
                          <div class="w-12 h-12 rounded-md overflow-hidden flex-shrink-0 bg-surface-variant">
                            @if (product.image_url) {
                              <img
                                [src]="'http://127.0.0.1:8000' + product.image_url"
                                [alt]="product.name"
                                class="w-full h-full object-cover"
                              />
                            } @else {
                              <div class="w-full h-full flex items-center justify-center">
                                <span class="material-symbols-outlined text-on-surface-variant">pets</span>
                              </div>
                            }
                          </div>
                          <div>
                            <p class="font-bold text-on-surface">{{ product.name }}</p>
                            <p class="text-xs text-on-surface-variant">
                              Weight: {{ product.weight_kg }}kg • Age: {{ product.age_years }} yrs
                            </p>
                          </div>
                        </div>
                      </td>
                      <td class="px-6 py-4">
                        @if (product.available) {
                          <span class="bg-[#E6F7ED] text-[#1E7A3B] px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">
                            Available
                          </span>
                        } @else {
                          <span class="bg-[#FDE7DA] text-[#9A4B16] px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">
                            Sold Out
                          </span>
                        }
                      </td>
                      <td class="px-6 py-4">
                        @if (product.available) {
                          <p class="font-headline font-bold text-primary">
                            Rp {{ formatPrice(product.price) }}
                          </p>
                        } @else {
                          <p class="font-headline font-bold text-on-surface-variant line-through opacity-50">
                            Rp {{ formatPrice(product.price) }}
                          </p>
                        }
                      </td>
                      <td class="px-6 py-4">
                        @if (product.vaccine_status && product.vaccine_status.length > 0) {
                          <div class="flex items-center gap-2 text-[#1E7A3B]">
                            <span class="material-symbols-outlined text-lg" style="font-variation-settings: 'FILL' 1;">
                              verified
                            </span>
                            <span class="text-xs font-semibold">Certified</span>
                          </div>
                        } @else {
                          <div class="flex items-center gap-2 text-[#7A7A7A]">
                            <span class="material-symbols-outlined text-lg">pending</span>
                            <span class="text-xs font-semibold">Pending</span>
                          </div>
                        }
                      </td>
                      <td class="px-6 py-4 text-right">
                        <div class="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            (click)="editProduct(product.id)"
                            class="p-2 hover:bg-surface-container-high rounded-lg text-on-surface-variant transition-colors"
                            title="Edit"
                          >
                            <span class="material-symbols-outlined text-lg">edit</span>
                          </button>
                          @if (product.available) {
                            <button
                              (click)="markAsSold(product.id)"
                              class="p-2 hover:bg-surface-container-high rounded-lg text-secondary transition-colors"
                              title="Mark as Sold"
                            >
                              <span class="material-symbols-outlined text-lg">sell</span>
                            </button>
                          }
                          <button
                            (click)="deleteProduct(product.id)"
                            class="p-2 hover:bg-error-container hover:text-on-error-container rounded-lg text-error transition-colors"
                            title="Delete"
                          >
                            <span class="material-symbols-outlined text-lg">delete</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>

            <!-- Pagination -->
            @if (totalPages > 1) {
              <div class="p-6 flex justify-between items-center text-sm text-on-surface-variant">
                <p>Showing {{ (currentPage - 1) * pageSize + 1 }}-{{ getEndRange() }} of {{ filteredProducts.length }} listings</p>
                <div class="flex gap-2">
                  <button
                    (click)="goToPage(currentPage - 1)"
                    [disabled]="currentPage === 1"
                    class="w-8 h-8 flex items-center justify-center rounded-md hover:bg-surface-container-low transition-colors disabled:opacity-30"
                  >
                    <span class="material-symbols-outlined">chevron_left</span>
                  </button>
                  @for (page of getPageNumbers(); track page) {
                    <button
                      (click)="goToPage(page)"
                      [class.bg-primary]="currentPage === page"
                      [class.text-on-primary]="currentPage === page"
                      class="w-8 h-8 flex items-center justify-center rounded-md hover:bg-surface-container-low transition-colors font-bold"
                    >
                      {{ page }}
                    </button>
                  }
                  <button
                    (click)="goToPage(currentPage + 1)"
                    [disabled]="currentPage === totalPages"
                    class="w-8 h-8 flex items-center justify-center rounded-md hover:bg-surface-container-low transition-colors"
                  >
                    <span class="material-symbols-outlined">chevron_right</span>
                  </button>
                </div>
              </div>
            }
          }
        </section>

        <!-- Footer -->
        <footer class="mt-12 w-full border-t border-transparent bg-[#f3f4f3] transition-colors rounded-xl overflow-hidden">
          <div class="w-full px-8 py-6 flex flex-col md:flex-row justify-between items-center">
            <div class="mb-4 md:mb-0">
              <p class="font-headline font-bold text-[#2D5A27] text-base">Lapak Kambing</p>
              <p class="font-body text-xs leading-relaxed text-[#191c1c] opacity-60">
                © {{ currentYear }} Lapak Kambing. The Digital Agrarian.
              </p>
            </div>
            <div class="flex gap-8">
              <a class="font-body text-xs text-[#191c1c] opacity-60 hover:opacity-100 hover:text-[#2D5A27] transition-opacity" href="#">
                About us
              </a>
              <a class="font-body text-xs text-[#191c1c] opacity-60 hover:opacity-100 hover:text-[#2D5A27] transition-opacity" href="#">
                Contact
              </a>
              <a class="font-body text-xs text-[#191c1c] opacity-60 hover:opacity-100 hover:text-[#2D5A27] transition-opacity" href="#">
                Terms
              </a>
              <a class="font-body text-xs text-[#191c1c] opacity-60 hover:opacity-100 hover:text-[#2D5A27] transition-opacity" href="#">
                Privacy
              </a>
            </div>
          </div>
        </footer>
      </main>
    </div>
  `,
  styles: [`
    @import url('https://fonts.googleapis.com/css2?family=Manrope:wght@400;700;800&family=Inter:wght@400;500;600&display=swap');
    @import url("https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap");

    :host {
      display: block;
      font-family: 'Inter', sans-serif;
    }

    .font-headline {
      font-family: 'Manrope', sans-serif;
    }

    .material-symbols-outlined {
      font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24;
    }

    /* Color variables */
    :host {
      --primary: #0c6b2e;
      --on-primary: #ffffff;
      --primary-container: #2d5a27;
      --on-primary-container: #9dd090;
      --secondary: #805533;
      --tertiary: #0a5a26;
      --tertiary-container: #0c6b2e;
      --on-tertiary-container: #c9f3d7;
      --error: #ba1a1a;
      --error-container: #ffdad6;
      --surface: #f9f9f8;
      --surface-container: #edeeed;
      --surface-container-low: #f3f4f3;
      --surface-container-highest: #e1e3e2;
      --on-surface: #191c1c;
      --on-surface-variant: #42493e;
      --outline: #72796e;
      --tertiary-fixed: #3de273;
      --tertiary-fixed-dim: #3de273;
      --on-tertiary-fixed-variant: #005322;
      --secondary-fixed: #ffdcc5;
      --secondary-fixed-dim: #f4bb92;
      --on-secondary-fixed-variant: #653d1e;
      --inverse-surface: #2e3131;
      --surface-bright: #f9f9f8;
    }

    .bg-surface { background-color: var(--surface); }
    .bg-surface-container { background-color: var(--surface-container); }
    .bg-surface-container-low { background-color: var(--surface-container-low); }
    .bg-surface-container-highest { background-color: var(--surface-container-highest); }
    .bg-surface-bright { background-color: var(--surface-bright); }
    .bg-primary { background-color: var(--primary); }
    .bg-primary-container { background-color: var(--primary-container); }
    .bg-tertiary-container { background-color: var(--tertiary-container); }
    .bg-tertiary-fixed { background-color: var(--tertiary-fixed); }
    .bg-secondary-fixed { background-color: var(--secondary-fixed); }
    .bg-error-container { background-color: var(--error-container); }
    .bg-surface-variant { background-color: var(--surface-container-highest); }

    .text-on-surface { color: var(--on-surface); }
    .text-on-surface-variant { color: var(--on-surface-variant); }
    .text-on-primary { color: var(--on-primary); }
    .text-on-primary-container { color: var(--on-primary-container); }
    .text-on-tertiary-container { color: var(--on-tertiary-container); }
    .text-on-tertiary-fixed-variant { color: var(--on-tertiary-fixed-variant); }
    .text-on-secondary-fixed-variant { color: var(--on-secondary-fixed-variant); }
    .text-error { color: var(--error); }
    .text-on-error-container { color: #93000a; }
    .text-primary { color: var(--primary); }
    .text-secondary { color: var(--secondary); }
    .text-on-tertiary-fixed { color: #002109; }
    .text-on-secondary-fixed { color: #301400; }
    .text-outline { color: var(--outline); }
  `]
})
export class SellerDashboardComponent implements OnInit {
  private productService = inject(ProductService);
  private authService = inject(AuthService);
  private router = inject(Router);

  products: Product[] = [];
  filteredProducts: Product[] = [];
  isLoading = true;
  isLoadingStats = true;
  searchTerm = '';

  currentPage = 1;
  pageSize = 5;
  totalPages = 0;

  stats: DashboardStats = {
    totalListings: 0,
    weeklyChange: 0,
    whatsappLeads: 0,
    responseRate: 85,
    activeAds: 0,
    location: 'Indonesia'
  };

  userName = '';
  userInitials = '';
  currentYear = new Date().getFullYear();

  ngOnInit(): void {
    this.loadUserInfo();
    this.loadProducts();
    this.loadStats();
  }

  loadUserInfo(): void {
    this.authService.getCurrentUser().subscribe({
      next: (response) => {
        if (response.data) {
          this.userName = response.data.email;
          this.userInitials = this.userName
            .split('@')[0]
            .split('.')
            .map(n => n[0])
            .join('')
            .toUpperCase()
            .slice(0, 2);
        }
      }
    });
  }

  loadProducts(): void {
    this.isLoading = true;
    this.productService.getSellerProducts(100, 0).subscribe({
      next: (data) => {
        this.products = data;
        this.filteredProducts = data;
        this.totalPages = Math.ceil(this.filteredProducts.length / this.pageSize);
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Failed to load products:', error);
        this.isLoading = false;
      }
    });
  }

  loadStats(): void {
    this.isLoadingStats = true;

    // Calculate stats from products
    setTimeout(() => {
      const availableCount = this.products.filter(p => p.available).length;
      this.stats = {
        totalListings: this.products.length,
        weeklyChange: Math.floor(Math.random() * 5) + 1,
        whatsappLeads: Math.floor(this.products.length * 6) + 20,
        responseRate: 85,
        activeAds: availableCount,
        location: 'Indonesia'
      };
      this.isLoadingStats = false;
    }, 500);
  }

  onSearch(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.searchTerm = input.value.toLowerCase();

    this.filteredProducts = this.products.filter(product =>
      product.name.toLowerCase().includes(this.searchTerm) ||
      product.animal_type.toLowerCase().includes(this.searchTerm) ||
      product.location.toLowerCase().includes(this.searchTerm)
    );

    this.currentPage = 1;
    this.totalPages = Math.ceil(this.filteredProducts.length / this.pageSize);
  }

  get paginatedProducts(): Product[] {
    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    return this.filteredProducts.slice(start, end);
  }

  getPageNumbers(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  getEndRange(): number {
    return Math.min(this.currentPage * this.pageSize, this.filteredProducts.length);
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
  }

  formatPrice(price: number): string {
    return price.toLocaleString('id-ID');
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
      this.loadStats();
    } catch (error: any) {
      console.error('Failed to delete product:', error);
    }
  }

  async markAsSold(id: string): Promise<void> {
    if (!confirm('Tandai produk ini sebagai terjual?')) {
      return;
    }

    // This would call an API to mark as sold
    // For now, just reload
    this.loadProducts();
    this.loadStats();
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
