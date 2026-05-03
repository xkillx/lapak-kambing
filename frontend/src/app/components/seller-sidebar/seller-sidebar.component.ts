import { Component, inject, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-seller-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <aside class="h-screen w-60 fixed left-0 top-0 bg-[#f3f4f3] flex flex-col h-full py-6 gap-2 border-r border-outline-variant/10 z-50">
      <!-- Logo -->
      <div class="px-5 mb-8">
        <h1 class="text-base font-semibold text-[#2D5A27] font-headline">Seller Dashboard</h1>
        <p class="text-[11px] text-on-surface-variant opacity-70">Manage your livestock</p>
      </div>

      <!-- Navigation -->
      <nav class="flex-1">
        <a
          routerLink="/seller/listings"
          class="text-[#191c1c] opacity-70 px-4 py-2.5 mx-2 flex items-center gap-3 hover:bg-[#e7e8e7] rounded-md transition-colors duration-200"
          routerLinkActive="bg-[#2D5A27] text-white"
          [routerLinkActiveOptions]="{ exact: true }"
        >
          <span class="material-symbols-outlined">list_alt</span>
          <span class="font-medium text-sm">My Listings</span>
        </a>
        <a
          routerLink="/seller/listings/create"
          class="text-[#191c1c] opacity-70 px-4 py-2.5 mx-2 flex items-center gap-3 hover:bg-[#e7e8e7] rounded-md transition-colors duration-200"
          routerLinkActive="bg-[#2D5A27] text-white"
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

      <!-- User Section -->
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
  `,
  styles: [`
    @import url("https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap");

    .material-symbols-outlined {
      font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24;
    }

    :host {
      --primary: #0c6b2e;
      --on-primary: #ffffff;
      --primary-container: #2d5a27;
      --on-primary-container: #9dd090;
      --surface: #f9f9f8;
      --surface-container: #edeeed;
      --surface-container-low: #f3f4f3;
      --surface-container-highest: #e1e3e2;
      --on-surface: #191c1c;
      --on-surface-variant: #42493e;
      --outline: #72796e;
      --outline-variant: #c2c9bb;
      --error: #ba1a1a;
      --tertiary: #0a5a26;
      --tertiary-container: #0c6b2e;
      --on-tertiary-container: #c9f3d7;
      --primary-fixed: #3de273;
      --secondary-fixed: #ffdcc5;
      --on-secondary-fixed-variant: #653d1e;
      --inverse-surface: #2e3131;
      --surface-bright: #f9f9f8;
      --surface-dim: #d9dad9;
      --inverse-on-surface: #f0f1f0;
      --on-tertiary-fixed: #002109;
    }

    .font-headline {
      font-family: 'Manrope', sans-serif;
    }

    .bg-primary { background-color: var(--primary); }
    .bg-primary-container { background-color: var(--primary-container); }
    .bg-surface { background-color: var(--surface); }
    .bg-surface-container-low { background-color: var(--surface-container-low); }
    .bg-surface-bright { background-color: var(--surface-bright); }
    .bg-surface-container-highest { background-color: var(--surface-container-highest); }
    .bg-surface-variant { background-color: var(--surface-container-highest); }

    .text-on-surface { color: var(--on-surface); }
    .text-on-surface-variant { color: var(--on-surface-variant); }
    .text-on-primary { color: var(--on-primary); }
    .text-on-primary-container { color: var(--on-primary-container); }
    .text-error { color: var(--error); }
    .text-tertiary { color: var(--tertiary); }
    .text-outline { color: var(--outline); }
    .text-outline-variant { color: var(--outline-variant); }
    .text-primary { color: var(--primary); }
  `]
})
export class SellerSidebarComponent {
  private authService = inject(AuthService);
  private router = inject(Router);

  userName = '';
  userInitials = '';

  ngOnInit(): void {
    this.loadUserInfo();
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

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
