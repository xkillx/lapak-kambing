import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService, LoginRequest } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="min-h-screen relative flex items-center justify-center bg-surface py-12 px-4 sm:px-6 lg:px-8">
      <!-- Subtle background image for editorial context -->
      <div class="absolute inset-0 z-0">
        <img
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuC8CTn-HPzxgvM9rvjBLgkZTpNf6clH5j2pU7qPI20s8zA3SibY5Agg2My8YCcwMar8CqSnaQyxVKYSn6qXKrmt5NTZSg-EmjL3LtLLDqc7ZddqNiO3fu7P9GCb-o_N7cw8MuLp06DcjN3rsxkTlgz3GvUY9wbvzDXqXtxHIwu9rKq95BLZcAoKw3Wu3ClB-5MvUcVBtaQUe1BosrKsxWMMybV-n3scFPAharufWUg3YfCG7JHr6MwEMp_MNE1Z_YNZWAp0J-NVKabB"
          alt="pastoral background"
          class="w-full h-full object-cover object-right opacity-25"
        />
        <div class="absolute inset-0 bg-gradient-to-r from-surface/98 via-surface/92 to-surface/80"></div>
      </div>

      <div class="relative z-10 max-w-lg w-full space-y-8">
        <!-- Header -->
        <div class="text-center space-y-3">
          <h2 class="text-4xl md:text-5xl font-extrabold text-primary font-headline tracking-tight">
            Selamat Datang Kembali
          </h2>
          <p class="body-md text-on-surface-variant">
            Masuk ke Lapak Kambing untuk melanjutkan
          </p>
        </div>

        <form class="mt-8 space-y-6" [formGroup]="loginForm" (ngSubmit)="onSubmit()">
          <div class="glass-card bg-surface/90 rounded-2xl p-8 editorial-shadow-lg space-y-6">
            <!-- Email -->
            <div>
              <label for="email" class="block text-label-md font-bold text-on-surface mb-2 uppercase tracking-widest">
                Email
              </label>
              <input
                id="email"
                type="email"
                formControlName="email"
                class="input-minimal w-full"
                [class.input-error]="emailField.invalid && emailField.touched"
                placeholder="nama@email.com"
                [disabled]="isLoading"
              />
            </div>

            <!-- Password -->
            <div>
              <label for="password" class="block text-label-md font-bold text-on-surface mb-2 uppercase tracking-widest">
                Kata Sandi
              </label>
              <input
                id="password"
                type="password"
                formControlName="password"
                class="input-minimal w-full"
                [class.input-error]="passwordField.invalid && passwordField.touched"
                placeholder="Kata sandi Anda"
                [disabled]="isLoading"
              />
            </div>
          </div>

          <!-- Validation Errors -->
          @if ((emailField.invalid && emailField.touched) || (passwordField.invalid && passwordField.touched)) {
            <div class="bg-error-container text-on-error-container px-4 py-3 rounded-xl flex items-start gap-3">
              <span class="material-symbols-outlined text-xl">error</span>
              <ul class="text-sm flex-1 list-disc list-inside">
                @if (emailField.invalid && emailField.touched) {
                  @if (emailField.errors?.['required']) {
                    <li>Email wajib diisi</li>
                  } @else if (emailField.errors?.['email']) {
                    <li>Masukkan email yang valid</li>
                  }
                }
                @if (passwordField.invalid && passwordField.touched) {
                  @if (passwordField.errors?.['required']) {
                    <li>Kata sandi wajib diisi</li>
                  }
                }
              </ul>
            </div>
          }

          <!-- Server Error Message -->
          @if (errorMessage) {
            <div class="bg-error-container text-on-error-container px-4 py-3 rounded-xl flex items-start gap-3">
              <span class="material-symbols-outlined text-xl">error</span>
              <span class="text-sm flex-1">{{ errorMessage }}</span>
            </div>
          }

          <!-- Submit Button -->
          <div>
            <button
              type="submit"
              [disabled]="loginForm.invalid || isLoading"
              class="w-full bg-primary text-on-primary py-4 rounded-xl font-bold flex items-center justify-center gap-3 hover:opacity-90 transition-opacity shadow-float disabled:opacity-50 disabled:cursor-not-allowed"
            >
              @if (isLoading) {
                <svg class="animate-spin h-5 w-5 text-on-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span>Memproses...</span>
              } @else {
                <span>Masuk</span>
              }
            </button>
          </div>

          <!-- Register Link -->
          <div class="text-center">
            <span class="text-sm text-on-surface-variant">Belum punya akun? </span>
            <a routerLink="/register" class="font-bold text-primary hover:opacity-80 transition-opacity">
              Daftar Sekarang
            </a>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: []
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  private toastService = inject(ToastService);

  loginForm: FormGroup;
  isLoading = false;
  errorMessage = '';

  constructor() {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required]
    });
  }

  // Getters for form fields
  get emailField() { return this.loginForm.get('email')!; }
  get passwordField() { return this.loginForm.get('password')!; }

  onSubmit(): void {
    if (this.loginForm.invalid) {
      // Mark all fields as touched to show validation errors
      Object.keys(this.loginForm.controls).forEach(key => {
        const control = this.loginForm.get(key);
        control?.markAsTouched();
      });
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    const loginData: LoginRequest = {
      email: this.loginForm.value.email,
      password: this.loginForm.value.password
    };

    this.authService.login(loginData).subscribe({
      next: (response) => {
        if (response.success) {
          this.toastService.success('Login successful!');
          const role = response.data?.user?.role;
          if (role === 'seller') {
            this.router.navigate(['/seller/listings']);
          } else {
            this.router.navigate(['/marketplace']);
          }
        }
      },
      error: (error: any) => {
        console.error('Login error:', error);

        // Handle different error types
        if (error.status === 401) {
          this.errorMessage = 'Invalid email or password';
        } else if (error.status === 429) {
          this.errorMessage = 'Too many login attempts. Please try again later.';
        } else if (error.status === 0) {
          this.errorMessage = 'Network error. Please check your connection.';
        } else {
          this.errorMessage = error.error?.message || 'Login failed. Please try again.';
        }

        this.toastService.error(this.errorMessage);
        this.isLoading = false;
      },
      complete: () => {
        this.isLoading = false;
      }
    });
  }
}
