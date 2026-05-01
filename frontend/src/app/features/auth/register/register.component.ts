import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService, RegisterRequest } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="min-h-screen relative flex items-center justify-center bg-surface py-12 px-4 sm:px-6 lg:px-8">
      <!-- Subtle background image for editorial context -->
      <div class="absolute inset-0 z-0">
        <img
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuD6niAwU0GFNAQunBhYVyOCkyz4KEg2e68JUjnV_brl2eG_w7bSDnrG6LEE5X-1SJd1xOzEeHTOsEXszNj0WmxJJgaQbp2PK5HdRRh2yhHftN4MEvJpw1jpN5t92rAjsWVNrwoWunN8Hx2rg9giPma6fUOYnnMDZnrAnJRpBuG7hFe3nY_72sKm1WPjFkzd4Kz5NZ87v6uSDpT4thj6BBJxGYnjbiGU-aUfVHXM3rYnX5Cfvw4RCkvljLINYKJnpyWGgQF2IripY6Y"
          alt="pastoral background"
          class="w-full h-full object-cover object-right opacity-25"
        />
        <div class="absolute inset-0 bg-gradient-to-r from-surface/98 via-surface/92 to-surface/80"></div>
      </div>

      <div class="relative z-10 max-w-lg w-full space-y-8">
        <!-- Header -->
        <div class="text-center space-y-3">
          <h2 class="text-4xl md:text-5xl font-extrabold text-primary font-headline tracking-tight">
            Bergabung Bersama Kami
          </h2>
          <p class="body-md text-on-surface-variant">
            Platform digital untuk peternak hewan kurban terpercaya
          </p>
        </div>

        <form class="mt-8 space-y-6" [formGroup]="registerForm" (ngSubmit)="onSubmit()">
          <div class="glass-card bg-surface/90 rounded-2xl p-8 editorial-shadow-lg space-y-6">
            <!-- Name -->
            <div>
              <label for="name" class="block text-label-md font-bold text-on-surface mb-2 uppercase tracking-widest">
                Nama Lengkap
              </label>
              <input
                id="name"
                type="text"
                formControlName="name"
                class="input-minimal w-full"
                placeholder="Nama Anda"
              />
            </div>

            <!-- Email -->
            <div>
              <label for="email" class="block text-label-md font-bold text-on-surface mb-2 uppercase tracking-widest">
                Email <span class="text-error">*</span>
              </label>
              <input
                id="email"
                type="email"
                formControlName="email"
                class="input-minimal w-full"
                [class.input-error]="emailField.invalid && emailField.touched"
                placeholder="nama@email.com"
              />
              @if (emailField.invalid && emailField.touched) {
                <p class="mt-2 text-sm text-error">
                  @if (emailField.errors?.['required']) {
                    Email wajib diisi
                  } @else if (emailField.errors?.['email']) {
                    Masukkan email yang valid
                  }
                </p>
              }
            </div>

            <!-- Password -->
            <div>
              <label for="password" class="block text-label-md font-bold text-on-surface mb-2 uppercase tracking-widest">
                Kata Sandi <span class="text-error">*</span>
              </label>
              <input
                id="password"
                type="password"
                formControlName="password"
                class="input-minimal w-full"
                [class.input-error]="passwordField.invalid && passwordField.touched"
                placeholder="Minimal 8 karakter"
              />
              @if (passwordField.invalid && passwordField.touched) {
                <p class="mt-2 text-sm text-error">
                  @if (passwordField.errors?.['required']) {
                    Kata sandi wajib diisi
                  } @else if (passwordField.errors?.['minlength']) {
                    Minimal 8 karakter
                  }
                </p>
              }

              <!-- Password strength indicator -->
              @if (passwordField.value && passwordField.value.length >= 8) {
                <div class="mt-3">
                  <div class="flex gap-1">
                    <div class="h-1.5 flex-1 rounded-lg"
                      [ngClass]="{
                        'bg-error': passwordStrength < 2,
                        'bg-soil-light': passwordStrength >= 2 && passwordStrength < 4,
                        'bg-tertiary': passwordStrength >= 4
                      }">
                    </div>
                    <div class="h-1.5 flex-1 rounded-lg"
                      [ngClass]="{
                        'bg-surface-container-high': passwordStrength < 2,
                        'bg-error': passwordStrength >= 2 && passwordStrength < 4,
                        'bg-tertiary': passwordStrength >= 4
                      }">
                    </div>
                    <div class="h-1.5 flex-1 rounded-lg"
                      [ngClass]="{
                        'bg-surface-container-high': passwordStrength < 4,
                        'bg-tertiary': passwordStrength >= 4
                      }">
                    </div>
                  </div>
                  <p class="mt-2 text-label-sm font-bold"
                    [ngClass]="{
                      'text-error': passwordStrength < 2,
                      'text-soil-dark': passwordStrength >= 2 && passwordStrength < 4,
                      'text-tertiary': passwordStrength >= 4
                    }">
                    {{ passwordStrengthText }}
                  </p>
                </div>
              }

              <!-- Password requirements -->
              @if (passwordField.value && passwordField.value.length > 0) {
                <div class="mt-3 text-body-sm space-y-2">
                  <p [ngClass]="passwordField.value?.length >= 8 ? 'text-tertiary' : 'text-on-surface-variant'">
                    <span class="material-symbols-outlined text-sm align-middle">
                      {{ passwordField.value?.length >= 8 ? 'check_circle' : 'radio_button_unchecked' }}
                    </span>
                    Minimal 8 karakter
                  </p>
                  <p [ngClass]="hasUpperCase ? 'text-tertiary' : 'text-on-surface-variant'">
                    <span class="material-symbols-outlined text-sm align-middle">
                      {{ hasUpperCase ? 'check_circle' : 'radio_button_unchecked' }}
                    </span>
                    Satu huruf kapital
                  </p>
                  <p [ngClass]="hasLowerCase ? 'text-tertiary' : 'text-on-surface-variant'">
                    <span class="material-symbols-outlined text-sm align-middle">
                      {{ hasLowerCase ? 'check_circle' : 'radio_button_unchecked' }}
                    </span>
                    Satu huruf kecil
                  </p>
                  <p [ngClass]="hasDigit ? 'text-tertiary' : 'text-on-surface-variant'">
                    <span class="material-symbols-outlined text-sm align-middle">
                      {{ hasDigit ? 'check_circle' : 'radio_button_unchecked' }}
                    </span>
                    Satu angka
                  </p>
                </div>
              }
            </div>

            <!-- Confirm Password -->
            <div>
              <label for="confirmPassword" class="block text-label-md font-bold text-on-surface mb-2 uppercase tracking-widest">
                Konfirmasi Kata Sandi <span class="text-error">*</span>
              </label>
              <input
                id="confirmPassword"
                type="password"
                formControlName="confirmPassword"
                class="input-minimal w-full"
                [class.input-error]="confirmPasswordField.invalid && confirmPasswordField.touched"
                placeholder="Ulangi kata sandi"
              />
              @if (confirmPasswordField.invalid && confirmPasswordField.touched) {
                <p class="mt-2 text-sm text-error">
                  @if (confirmPasswordField.errors?.['required']) {
                    Konfirmasi kata sandi wajib diisi
                  } @else if (confirmPasswordField.errors?.['mismatch']) {
                    Kata sandi tidak cocok
                  }
                </p>
              }
            </div>

            <!-- Role -->
            <div>
              <label for="role" class="block text-label-md font-bold text-on-surface mb-2 uppercase tracking-widest">
                Daftar Sebagai <span class="text-error">*</span>
              </label>
              <select
                id="role"
                formControlName="role"
                class="input-minimal w-full"
                [class.input-error]="roleField.invalid && roleField.touched"
              >
                <option value="">Pilih peran</option>
                <option value="buyer">Pembeli</option>
                <option value="seller">Penjual</option>
              </select>
              @if (roleField.invalid && roleField.touched) {
                <p class="mt-2 text-sm text-error">
                  Pilih peran Anda
                </p>
              }
            </div>
          </div>

          <!-- Error Message -->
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
              [disabled]="registerForm.invalid || isLoading"
              class="w-full bg-primary text-on-primary py-4 rounded-xl font-bold flex items-center justify-center gap-3 hover:opacity-90 transition-opacity shadow-float disabled:opacity-50 disabled:cursor-not-allowed"
            >
              @if (isLoading) {
                <svg class="animate-spin h-5 w-5 text-on-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span>Memproses...</span>
              } @else {
                <span>Daftar Sekarang</span>
              }
            </button>
          </div>

          <!-- Login Link -->
          <div class="text-center">
            <span class="text-sm text-on-surface-variant">Sudah punya akun? </span>
            <a routerLink="/login" class="font-bold text-primary hover:opacity-80 transition-opacity">
              Masuk
            </a>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: []
})
export class RegisterComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  private toastService = inject(ToastService);

  registerForm: FormGroup;
  isLoading = false;
  errorMessage = '';

  // Password strength indicators
  passwordStrength = 0;
  passwordStrengthText = '';

  constructor() {
    this.registerForm = this.fb.group({
      name: [''],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', Validators.required],
      role: ['', Validators.required]
    }, { validators: this.passwordMatchValidator });
  }

  // Getters for form fields
  get nameField() { return this.registerForm.get('name')!; }
  get emailField() { return this.registerForm.get('email')!; }
  get passwordField() { return this.registerForm.get('password')!; }
  get confirmPasswordField() { return this.registerForm.get('confirmPassword')!; }
  get roleField() { return this.registerForm.get('role')!; }

  // Password strength helpers
  get hasUpperCase(): boolean {
    return this.passwordField.value ? /[A-Z]/.test(this.passwordField.value) : false;
  }

  get hasLowerCase(): boolean {
    return this.passwordField.value ? /[a-z]/.test(this.passwordField.value) : false;
  }

  get hasDigit(): boolean {
    return this.passwordField.value ? /\d/.test(this.passwordField.value) : false;
  }

  // Custom validator for password matching
  passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
    const password = control.get('password')?.value;
    const confirmPassword = control.get('confirmPassword')?.value;

    if (password !== confirmPassword) {
      control.get('confirmPassword')?.setErrors({ mismatch: true });
      return { mismatch: true };
    }

    control.get('confirmPassword')?.setErrors(null);
    return null;
  }

  // Update password strength
  updatePasswordStrength(): void {
    const password = this.passwordField.value || '';
    let strength = 0;

    if (password.length >= 8) strength++;
    if (password.length >= 12) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/\d/.test(password)) strength++;
    if (/[^A-Za-z0-9]/.test(password)) strength++;

    this.passwordStrength = strength;

    if (strength <= 2) {
      this.passwordStrengthText = 'Weak password';
    } else if (strength <= 4) {
      this.passwordStrengthText = 'Moderate password';
    } else {
      this.passwordStrengthText = 'Strong password';
    }
  }

  ngOnInit(): void {
    // Watch password changes to update strength
    this.passwordField.valueChanges.subscribe(() => {
      this.updatePasswordStrength();
    });
  }

  onSubmit(): void {
    if (this.registerForm.invalid) {
      // Mark all fields as touched to show validation errors
      Object.keys(this.registerForm.controls).forEach(key => {
        const control = this.registerForm.get(key);
        control?.markAsTouched();
      });
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    const registerData: RegisterRequest = {
      email: this.registerForm.value.email,
      password: this.registerForm.value.password,
      role: this.registerForm.value.role,
      name: this.registerForm.value.name || undefined
    };

    this.authService.register(registerData).subscribe({
      next: (response) => {
        if (response.success) {
          this.toastService.success('Registration successful! Redirecting...');
          setTimeout(() => {
            const role = registerData.role;
            if (role === 'seller') {
              this.router.navigate(['/seller/listings']);
            } else {
              this.router.navigate(['/marketplace']);
            }
          }, 1500);
        }
      },
      error: (error: any) => {
        this.errorMessage = error.error?.message || 'Registration failed. Please try again.';
        this.toastService.error(this.errorMessage);
        this.isLoading = false;
      },
      complete: () => {
        this.isLoading = false;
      }
    });
  }
}
