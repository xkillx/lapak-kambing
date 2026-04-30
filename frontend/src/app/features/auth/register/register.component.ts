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
    <div class="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div class="max-w-md w-full space-y-8">
        <div>
          <h2 class="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Create your account
          </h2>
          <p class="mt-2 text-center text-sm text-gray-600">
            Bergabung dengan Lapak Kambing
          </p>
        </div>

        <form class="mt-8 space-y-6" [formGroup]="registerForm" (ngSubmit)="onSubmit()">
          <div class="rounded-md shadow-sm space-y-4">
            <!-- Name -->
            <div>
              <label for="name" class="block text-sm font-medium text-gray-700">
                Name (optional)
              </label>
              <input
                id="name"
                type="text"
                formControlName="name"
                class="mt-1 appearance-none relative block w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                [ngClass]="{
                  'border-gray-300': nameField.pristine || nameField.valid,
                  'border-red-500': nameField.invalid && nameField.touched
                }"
                placeholder="Your name"
              />
            </div>

            <!-- Email -->
            <div>
              <label for="email" class="block text-sm font-medium text-gray-700">
                Email address <span class="text-red-500">*</span>
              </label>
              <input
                id="email"
                type="email"
                formControlName="email"
                class="mt-1 appearance-none relative block w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                [ngClass]="{
                  'border-gray-300': emailField.pristine || emailField.valid,
                  'border-red-500': emailField.invalid && emailField.touched
                }"
                placeholder="Email address"
              />
              @if (emailField.invalid && emailField.touched) {
                <p class="mt-1 text-sm text-red-600">
                  @if (emailField.errors?.['required']) {
                    Email is required
                  } @else if (emailField.errors?.['email']) {
                    Please enter a valid email address
                  }
                </p>
              }
            </div>

            <!-- Password -->
            <div>
              <label for="password" class="block text-sm font-medium text-gray-700">
                Password <span class="text-red-500">*</span>
              </label>
              <input
                id="password"
                type="password"
                formControlName="password"
                class="mt-1 appearance-none relative block w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                [ngClass]="{
                  'border-gray-300': passwordField.pristine || passwordField.valid,
                  'border-red-500': passwordField.invalid && passwordField.touched
                }"
                placeholder="Password (min 8 characters)"
              />
              @if (passwordField.invalid && passwordField.touched) {
                <p class="mt-1 text-sm text-red-600">
                  @if (passwordField.errors?.['required']) {
                    Password is required
                  } @else if (passwordField.errors?.['minlength']) {
                    Password must be at least 8 characters
                  } @else if (passwordField.errors?.['weak']) {
                    Password must contain uppercase, lowercase, and number
                  }
                </p>
              }

              <!-- Password strength indicator -->
              @if (passwordField.value && passwordField.value.length >= 8) {
                <div class="mt-2">
                  <div class="flex gap-1">
                    <div class="h-1 flex-1 rounded"
                      [ngClass]="{
                        'bg-red-500': passwordStrength < 2,
                        'bg-yellow-500': passwordStrength >= 2 && passwordStrength < 4,
                        'bg-green-500': passwordStrength >= 4
                      }">
                    </div>
                    <div class="h-1 flex-1 rounded"
                      [ngClass]="{
                        'bg-gray-200': passwordStrength < 2,
                        'bg-red-500': passwordStrength >= 2 && passwordStrength < 4,
                        'bg-green-500': passwordStrength >= 4
                      }">
                    </div>
                    <div class="h-1 flex-1 rounded"
                      [ngClass]="{
                        'bg-gray-200': passwordStrength < 4,
                        'bg-green-500': passwordStrength >= 4
                      }">
                    </div>
                  </div>
                  <p class="mt-1 text-xs"
                    [ngClass]="{
                      'text-red-600': passwordStrength < 2,
                      'text-yellow-600': passwordStrength >= 2 && passwordStrength < 4,
                      'text-green-600': passwordStrength >= 4
                    }">
                    {{ passwordStrengthText }}
                  </p>
                </div>
              }

              <!-- Password requirements -->
              @if (passwordField.value && passwordField.value.length > 0) {
                <div class="mt-2 text-xs space-y-1">
                  <p [ngClass]="passwordField.value?.length >= 8 ? 'text-green-600' : 'text-gray-500'">
                    ✓ At least 8 characters
                  </p>
                  <p [ngClass]="hasUpperCase ? 'text-green-600' : 'text-gray-500'">
                    ✓ One uppercase letter
                  </p>
                  <p [ngClass]="hasLowerCase ? 'text-green-600' : 'text-gray-500'">
                    ✓ One lowercase letter
                  </p>
                  <p [ngClass]="hasDigit ? 'text-green-600' : 'text-gray-500'">
                    ✓ One number
                  </p>
                </div>
              }
            </div>

            <!-- Confirm Password -->
            <div>
              <label for="confirmPassword" class="block text-sm font-medium text-gray-700">
                Confirm Password <span class="text-red-500">*</span>
              </label>
              <input
                id="confirmPassword"
                type="password"
                formControlName="confirmPassword"
                class="mt-1 appearance-none relative block w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                [ngClass]="{
                  'border-gray-300': confirmPasswordField.pristine || confirmPasswordField.valid,
                  'border-red-500': confirmPasswordField.invalid && confirmPasswordField.touched
                }"
                placeholder="Confirm your password"
              />
              @if (confirmPasswordField.invalid && confirmPasswordField.touched) {
                <p class="mt-1 text-sm text-red-600">
                  @if (confirmPasswordField.errors?.['required']) {
                    Please confirm your password
                  } @else if (confirmPasswordField.errors?.['mismatch']) {
                    Passwords do not match
                  }
                </p>
              }
            </div>

            <!-- Role -->
            <div>
              <label for="role" class="block text-sm font-medium text-gray-700">
                I want to <span class="text-red-500">*</span>
              </label>
              <select
                id="role"
                formControlName="role"
                class="mt-1 block w-full pl-3 pr-10 py-2 border rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                [ngClass]="{
                  'border-gray-300': roleField.pristine || roleField.valid,
                  'border-red-500': roleField.invalid && roleField.touched
                }"
              >
                <option value="">Select role</option>
                <option value="buyer">Buy animals</option>
                <option value="seller">Sell animals</option>
              </select>
              @if (roleField.invalid && roleField.touched) {
                <p class="mt-1 text-sm text-red-600">
                  Please select your role
                </p>
              }
            </div>
          </div>

          <!-- Error Message -->
          @if (errorMessage) {
            <div class="bg-red-50 border border-red-400 text-red-700 px-4 py-3 rounded relative">
              <span class="block sm:inline">{{ errorMessage }}</span>
            </div>
          }

          <!-- Submit Button -->
          <div>
            <button
              type="submit"
              [disabled]="registerForm.invalid || isLoading"
              class="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              @if (isLoading) {
                <svg class="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span>Creating account...</span>
              } @else {
                <span>Sign up</span>
              }
            </button>
          </div>

          <!-- Login Link -->
          <div class="text-center">
            <span class="text-sm text-gray-600">Already have an account? </span>
            <a routerLink="/login" class="font-medium text-indigo-600 hover:text-indigo-500">
              Sign in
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
          this.toastService.success('Registration successful! Redirecting to dashboard...');
          setTimeout(() => {
            this.router.navigate(['/dashboard']);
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
