import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-nav',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <nav class="bg-surface sticky top-0 z-50 transition-colors duration-300">
      <div class="flex justify-between items-center w-full px-4 md:px-8 py-4 max-w-screen-2xl mx-auto">
        <!-- Logo -->
        <a
          [routerLink]="['/']"
          class="text-xl md:text-2xl font-black text-primary tracking-[-2%] font-headline hover:opacity-90 transition-opacity"
        >
          Lapak Kambing
        </a>

        <!-- Search Bar (Desktop) -->
        <div class="hidden md:flex flex-1 max-w-md mx-8">
          <div class="relative w-full group">
            <input
              type="text"
              placeholder="Cari hewan kurban..."
              class="input-minimal w-full pr-10"
            />
            <span class="material-symbols-outlined absolute right-3 top-3 text-outline group-focus:text-primary transition-colors">
              search
            </span>
          </div>
        </div>

        <!-- Navigation Links & Auth -->
        <div class="flex items-center gap-4 md:gap-6">
          <!-- Desktop Links -->
          <div class="hidden lg:flex items-center gap-6">
            <a
              [routerLink]="['/']"
              class="text-on-surface opacity-80 font-headline font-bold tracking-tight hover:text-primary transition-all text-sm"
            >
              Jelajah
            </a>
            <a
              *ngIf="isSeller"
              [routerLink]="['/seller/listings']"
              class="text-on-surface opacity-80 font-headline font-bold tracking-tight hover:text-primary transition-all text-sm"
            >
              Seller Center
            </a>
          </div>

          <!-- Auth Buttons (Desktop) -->
          <div class="hidden md:flex items-center gap-3" *ngIf="!isLoggedIn">
            <button
              [routerLink]="['/login']"
              class="px-4 py-2 text-sm font-bold text-on-surface opacity-80 hover:text-primary transition-all btn-secondary"
            >
              Login
            </button>
            <a
              [routerLink]="['/register']"
              class="bg-primary text-on-primary px-5 py-2 rounded-xl text-sm font-bold btn-primary"
            >
              Register
            </a>
          </div>

          <!-- User Menu (Logged In) -->
          <div class="hidden md:flex items-center gap-4" *ngIf="isLoggedIn">
            <span class="text-sm text-on-surface-variant">
              {{ userEmail }}
            </span>
            <button
              (click)="logout()"
              class="text-sm font-bold text-on-surface opacity-80 hover:text-primary transition-all"
            >
              Logout
            </button>
          </div>

          <!-- Mobile Menu Button -->
          <button
            (click)="mobileMenuOpen = !mobileMenuOpen"
            class="lg:hidden p-2 text-on-surface hover:text-primary transition-colors"
            aria-label="Toggle menu"
          >
            <span class="material-symbols-outlined">{{ mobileMenuOpen ? 'close' : 'menu' }}</span>
          </button>
        </div>
      </div>

      <!-- Mobile Menu Dropdown -->
      <div
        *ngIf="mobileMenuOpen"
        class="lg:hidden bg-surface-container-low border-t border-outline-variant/10 px-4 py-6 space-y-4"
      >
        <!-- Mobile Search -->
        <div class="relative">
          <input
            type="text"
            placeholder="Cari hewan kurban..."
            class="input-minimal w-full pr-10"
          />
          <span class="material-symbols-outlined absolute right-3 top-3 text-outline">search</span>
        </div>

        <!-- Mobile Links -->
        <a
          [routerLink]="['/']"
          (click)="mobileMenuOpen = false"
          class="block py-2 text-on-surface font-headline font-bold hover:text-primary transition-colors"
        >
          Jelajah
        </a>
        <a
          *ngIf="isSeller"
          [routerLink]="['/seller/listings']"
          (click)="mobileMenuOpen = false"
          class="block py-2 text-on-surface font-headline font-bold hover:text-primary transition-colors"
        >
          Seller Center
        </a>

        <!-- Mobile Auth -->
        <div class="pt-4 border-t border-outline-variant/10 space-y-3" *ngIf="!isLoggedIn">
          <a
            [routerLink]="['/login']"
            (click)="mobileMenuOpen = false"
            class="block w-full text-center py-3 font-bold text-on-surface opacity-80 btn-secondary"
          >
            Login
          </a>
          <a
            [routerLink]="['/register']"
            (click)="mobileMenuOpen = false"
            class="block w-full text-center py-3 font-bold text-on-primary btn-primary"
          >
            Register
          </a>
        </div>

        <!-- Mobile User Menu -->
        <div class="pt-4 border-t border-outline-variant/10" *ngIf="isLoggedIn">
          <div class="mb-4">
            <p class="text-sm text-on-surface-variant">{{ userEmail }}</p>
          </div>
          <button
            (click)="logout()"
            class="w-full py-3 font-bold text-on-surface opacity-80 btn-secondary"
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  `,
  styles: []
})
export class NavComponent implements OnInit, OnDestroy {
  private router = inject(Router);
  private authService = inject(AuthService);
  private destroy$ = new Subject<void>();

  mobileMenuOpen = false;
  isLoggedIn = false;
  userEmail = '';
  isSeller = false;

  ngOnInit(): void {
    this.checkAuthStatus();

    this.authService.currentUser$
      .pipe(takeUntil(this.destroy$))
      .subscribe((user) => {
        this.isLoggedIn = !!user || this.authService.isAuthenticated();
        this.userEmail = user?.email || '';
        this.isSeller = user?.role === 'seller';
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  checkAuthStatus(): void {
    const token = this.authService.getToken();
    this.isLoggedIn = !!token;
    this.userEmail = this.authService.getUserEmail() || '';
    this.isSeller = this.authService.getUserRole() === 'seller';
  }

  logout(): void {
    this.authService.logout();
    this.isLoggedIn = false;
    this.userEmail = '';
    this.isSeller = false;
    this.mobileMenuOpen = false;
    this.router.navigate(['/login']);
  }
}
