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
    <main class="min-h-screen flex">
      <!-- Left Side: Visual/Editorial Section -->
      <section class="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-primary items-center justify-center p-16">
        <div class="absolute inset-0 z-0">
          <img
            class="w-full h-full object-cover opacity-60 mix-blend-overlay"
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuD562vtOgwU8VNDyAII4uoIu3wk-B-_1QjutE_mNf3raaTvrNO-C-rPOoXWlrFNOnLkPTiPooVxC02WghVS4uYXgv47ckHTdaqF_EIDJy6PUouk2wOQBIWSD9s0-heId-Y_Us6JZFJx9UYIWi6W4j-SclKK9v7ql38H0SzjlmZU9zehyWQDysgK0_xn5SRvk7SaQaPMbckqruZOhydBfgsy43wdMWPXvLUKbJZHokft3xHqeEQ7LauU8vIxlLpfN4DdiLQlfw--pF4c"
            alt="A high-fidelity editorial photograph of a majestic Boer goat standing proudly in a lush, rolling green pasture at dawn"
          />
        </div>

        <!-- Glassmorphism Editorial Card -->
        <div class="relative z-10 max-w-md w-full bg-surface/10 backdrop-blur-2xl rounded-xl p-10 border border-white/10">
          <h1 class="font-headline font-black text-white text-5xl tracking-tight mb-6 leading-none">
            Lapak Kambing
          </h1>
          <p class="text-white/90 text-lg leading-relaxed font-body mb-8">
            Join the premium digital marketplace for livestock. We facilitate high-stakes transactions with agrarian soul and digital precision.
          </p>
          <div class="flex items-center gap-4">
            <div class="flex -space-x-3">
              <div class="w-10 h-10 rounded-full border-2 border-primary bg-secondary-container"></div>
              <div class="w-10 h-10 rounded-full border-2 border-primary bg-tertiary-container"></div>
              <div class="w-10 h-10 rounded-full border-2 border-primary bg-primary-container"></div>
            </div>
            <span class="text-white/80 text-sm font-medium font-body">Trusted by 5,000+ breeders</span>
          </div>
        </div>
      </section>

      <!-- Right Side: Registration Form -->
      <main class="w-full lg:w-1/2 flex flex-col items-center justify-center p-6 md:p-12 lg:p-20 bg-surface relative">
        <!-- Mobile Branding -->
        <div class="lg:hidden absolute top-8 left-8">
          <span class="text-2xl font-black text-primary tracking-[-2%] font-headline">Lapak Kambing</span>
        </div>

        <div class="w-full max-w-md space-y-8">
          <!-- Header -->
          <header class="text-left">
            <h2 class="font-headline text-3xl font-extrabold text-on-surface tracking-tight mb-2">Create Account</h2>
            <p class="text-on-surface-variant font-body leading-relaxed">Enter your details to start trading livestock professionally.</p>
          </header>

          <form class="space-y-6" [formGroup]="registerForm" (ngSubmit)="onSubmit()">
            <!-- Role Selection (Organic UI) -->
            <div class="space-y-3">
              <label class="text-xs font-bold uppercase tracking-widest text-outline font-body">I want to join as a</label>
              <div class="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  (click)="selectRole('buyer')"
                  [ngClass]="roleField.value === 'buyer'
                    ? 'flex items-center justify-center gap-3 py-4 px-6 rounded-xl bg-surface-container-high border-2 border-primary text-primary transition-all duration-200'
                    : 'flex items-center justify-center gap-3 py-4 px-6 rounded-xl bg-surface-container-low text-on-surface-variant hover:bg-surface-container-high transition-all duration-200'"
                >
                  <span class="material-symbols-outlined">shopping_cart</span>
                  <span class="font-bold font-headline">Buyer</span>
                </button>
                <button
                  type="button"
                  (click)="selectRole('seller')"
                  [ngClass]="roleField.value === 'seller'
                    ? 'flex items-center justify-center gap-3 py-4 px-6 rounded-xl bg-surface-container-high border-2 border-primary text-primary transition-all duration-200'
                    : 'flex items-center justify-center gap-3 py-4 px-6 rounded-xl bg-surface-container-low text-on-surface-variant hover:bg-surface-container-high transition-all duration-200'"
                >
                  <span class="material-symbols-outlined">storefront</span>
                  <span class="font-bold font-headline">Seller</span>
                </button>
              </div>
              @if (roleField.invalid && roleField.touched) {
                <p class="mt-2 text-sm text-error font-body">
                  Pilih peran Anda
                </p>
              }
            </div>

            <!-- Input Groups -->
            <div class="space-y-4">
              <!-- Full Name -->
              <div class="space-y-1">
                <div class="relative group">
                  <input
                    class="w-full bg-surface-container-low border-none rounded-xl px-4 py-4 text-on-surface placeholder:text-outline focus:ring-2 focus:ring-primary focus:bg-surface-container-lowest transition-all outline-none font-body"
                    type="text"
                    formControlName="name"
                    placeholder="Full Name"
                  />
                </div>
              </div>

              <!-- Email -->
              <div class="space-y-1">
                <div class="relative group">
                  <input
                    class="w-full bg-surface-container-low border-none rounded-xl px-4 py-4 text-on-surface placeholder:text-outline focus:ring-2 focus:ring-primary focus:bg-surface-container-lowest transition-all outline-none font-body"
                    type="email"
                    formControlName="email"
                    placeholder="Email Address"
                  />
                </div>
                @if (emailField.invalid && emailField.touched) {
                  <p class="mt-2 text-sm text-error font-body">
                    @if (emailField.errors?.['required']) {
                      Email wajib diisi
                    } @else if (emailField.errors?.['email']) {
                      Masukkan email yang valid
                    }
                  </p>
                }
              </div>

              <!-- WhatsApp (Crucial for Platform) -->
              <div class="space-y-1">
                <div class="relative group flex">
                  <span class="flex items-center justify-center bg-tertiary-container/10 px-4 rounded-l-xl text-tertiary-container">
                    <span class="material-symbols-outlined" style="font-variation-settings: 'FILL' 1;">call</span>
                  </span>
                  <input
                    class="w-full bg-surface-container-low border-none rounded-r-xl px-4 py-4 text-on-surface placeholder:text-outline focus:ring-2 focus:ring-primary focus:bg-surface-container-lowest transition-all outline-none font-body"
                    type="tel"
                    placeholder="WhatsApp Number"
                  />
                </div>
                <p class="text-[10px] text-tertiary-container font-medium pl-1 font-body">Required for instant livestock health certificate verification.</p>
              </div>

              <!-- Password -->
              <div class="space-y-1">
                <div class="relative group">
                  <input
                    class="w-full bg-surface-container-low border-none rounded-xl px-4 py-4 text-on-surface placeholder:text-outline focus:ring-2 focus:ring-primary focus:bg-surface-container-lowest transition-all outline-none font-body"
                    type="password"
                    formControlName="password"
                    placeholder="Create Password"
                  />
                </div>
                @if (passwordField.invalid && passwordField.touched) {
                  <p class="mt-2 text-sm text-error font-body">
                    @if (passwordField.errors?.['required']) {
                      Kata sandi wajib diisi
                    } @else if (passwordField.errors?.['minlength']) {
                      Minimal 8 karakter
                    }
                  </p>
                }
              </div>

              <!-- Confirm Password -->
              <div class="space-y-1">
                <div class="relative group">
                  <input
                    class="w-full bg-surface-container-low border-none rounded-xl px-4 py-4 text-on-surface placeholder:text-outline focus:ring-2 focus:ring-primary focus:bg-surface-container-lowest transition-all outline-none font-body"
                    type="password"
                    formControlName="confirmPassword"
                    placeholder="Confirm Password"
                  />
                </div>
                @if (confirmPasswordField.invalid && confirmPasswordField.touched) {
                  <p class="mt-2 text-sm text-error font-body">
                    @if (confirmPasswordField.errors?.['required']) {
                      Konfirmasi kata sandi wajib diisi
                    } @else if (confirmPasswordField.errors?.['mismatch']) {
                      Kata sandi tidak cocok
                    }
                  </p>
                }
              </div>
            </div>

            <!-- Terms & Register -->
            <div class="space-y-6 pt-2">
              <p class="text-xs text-on-surface-variant text-center leading-relaxed font-body">
                By clicking Register, you agree to our <a class="text-primary font-bold hover:underline" href="#">Terms of Service</a> and our commitment to <a class="text-primary font-bold hover:underline" href="#">Ethical Trading</a>.
              </p>

              <!-- Error Message -->
              @if (errorMessage) {
                <div class="bg-error-container text-on-error-container px-4 py-3 rounded-xl flex items-start gap-3">
                  <span class="material-symbols-outlined text-xl">error</span>
                  <span class="text-sm flex-1 font-body">{{ errorMessage }}</span>
                </div>
              }

              <button
                type="submit"
                [disabled]="registerForm.invalid || isLoading"
                class="w-full bg-primary text-on-primary font-headline font-bold py-5 rounded-xl shadow-lg hover:opacity-90 active:scale-95 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                @if (isLoading) {
                  <svg class="animate-spin h-5 w-5 text-on-primary inline mx-auto" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span class="ml-2">Memproses...</span>
                } @else {
                  Register Account
                }
              </button>
            </div>
          </form>

          <!-- Footer Links -->
          <footer class="text-center pt-4">
            <p class="text-on-surface-variant font-body text-sm">
              Already a member?
              <button
                type="button"
                (click)="goToLogin()"
                class="text-primary font-bold ml-1 hover:underline"
              >
                Login to Portal
              </button>
            </p>
          </footer>
        </div>
      </main>

      <!-- Contextual Branding Footer (Mobile Only) -->
      <div class="lg:hidden fixed bottom-0 left-0 w-full p-4 bg-surface/80 backdrop-blur-xl border-t border-outline-variant/10 flex justify-between items-center px-8">
        <span class="font-headline font-black text-primary text-xl tracking-tight">Lapak Kambing</span>
        <span class="text-[10px] uppercase tracking-widest font-bold text-on-surface-variant opacity-60 font-body">Agrarian Digital</span>
      </div>
    </main>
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

  // Role selection handler
  selectRole(role: string): void {
    this.roleField.setValue(role);
  }

  goToLogin(): void {
    this.router.navigate(['/login']);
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
