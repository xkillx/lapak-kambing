import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ProductService, CreateProductDto } from '../../../core/services/product.service';
import { ToastService } from '../../../core/services/toast.service';
import { LoadingService } from '../../../core/services/loading.service';
import { SellerSidebarComponent } from '../../../components/seller-sidebar/seller-sidebar.component';

@Component({
  selector: 'app-create-listing',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, SellerSidebarComponent],
  template: `
    <div class="flex min-h-screen bg-surface">
      <app-seller-sidebar />

      <!-- Main Content -->
      <main class="flex-1 ml-60 min-h-screen pb-32">
        <!-- TopAppBar -->
        <header class="sticky top-0 w-full z-40 bg-[#f9f9f8]/80 backdrop-blur-md flex items-center justify-between px-8 py-4 font-headline text-sm font-medium">
          <div class="flex items-center space-x-2">
            <span class="text-xl font-extrabold tracking-tighter text-[#2D5A27]">The Pastoral Editorial</span>
            <span class="text-[#191c1c]/40 mx-2">/</span>
            <span class="text-[#191c1c] font-semibold">Add New Listing</span>
          </div>
          <div class="flex items-center space-x-6">
            <div class="relative">
              <span class="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#191c1c]/40 text-sm">search</span>
              <input class="bg-surface-container-low border-none rounded-full py-2 pl-10 pr-4 w-64 focus:ring-2 focus:ring-primary text-xs" placeholder="Search marketplace..." type="text"/>
            </div>
            <div class="flex items-center space-x-4">
              <button class="material-symbols-outlined text-[#191c1c] opacity-80 hover:opacity-100 duration-200">notifications</button>
              <button class="material-symbols-outlined text-[#191c1c] opacity-80 hover:opacity-100 duration-200">chat_bubble</button>
            </div>
          </div>
        </header>

        <!-- Content Canvas -->
        <div class="max-w-5xl mx-auto px-12 py-12">
          <div class="mb-12">
            <h2 class="font-display text-4xl font-extrabold text-primary tracking-tight mb-4">Create New Listing</h2>
            <p class="font-body text-on-surface-variant max-w-2xl leading-relaxed">
              Showcase your livestock with professional editorial standards. High-quality imagery and detailed health metrics ensure premium positioning in the pastoral marketplace.
            </p>
          </div>

          <form [formGroup]="listingForm" (ngSubmit)="onSubmit()" class="space-y-16 pb-24">
            <!-- Section 1: Basic Info & Media (Bento Style) -->
            <div class="grid grid-cols-12 gap-8">
              <!-- Photo Upload Area (Editorial Focus) -->
              <div class="col-span-12 lg:col-span-7 bg-surface-container-low rounded-xl p-8 flex flex-col items-center justify-center border-2 border-dashed border-outline-variant/30 min-h-[400px]">
                @if (!previewImage) {
                  <div class="text-center">
                    <span class="material-symbols-outlined text-5xl text-primary opacity-20 mb-4">add_a_photo</span>
                    <h3 class="font-display text-xl font-bold mb-2">Primary Listing Photography</h3>
                    <p class="font-body text-sm text-on-surface-variant mb-6 px-12">
                      For best results, use natural daylight. Show the animal from the side to display physical confirmation.
                    </p>
                    <label class="bg-primary text-on-primary px-8 py-3 rounded-full font-bold text-sm hover:opacity-90 transition-opacity cursor-pointer">
                      Select Images
                      <input type="file" (change)="onFileSelect($event)" accept="image/jpeg,image/png,image/webp" class="hidden"/>
                    </label>
                  </div>
                } @else {
                  <div class="w-full">
                    <img [src]="previewImage" class="w-full h-80 object-cover rounded-lg mb-4" />
                    <label class="text-primary hover:underline font-semibold text-sm cursor-pointer">
                      Change Image
                      <input type="file" (change)="onFileSelect($event)" accept="image/jpeg,image/png,image/webp" class="hidden"/>
                    </label>
                  </div>
                }
                @if (uploadProgress > 0 && uploadProgress < 100) {
                  <p class="text-primary mt-4 font-medium">Uploading: {{ uploadProgress }}%</p>
                }
              </div>

              <!-- Basic Stats Column -->
              <div class="col-span-12 lg:col-span-5 flex flex-col space-y-8">
                <div class="space-y-2">
                  <label class="font-display text-xs font-bold uppercase tracking-widest text-primary/60">Listing Title</label>
                  <input formControlName="name" class="w-full bg-surface-container-low border-none rounded-lg p-4 font-body focus:ring-2 focus:ring-primary focus:bg-surface-container-lowest transition-all" placeholder="e.g., Premium Boer Buck - Healthy & Active" type="text"/>
                  @if (listingForm.get('name')?.invalid && listingForm.get('name')?.touched) {
                    <p class="text-error text-xs mt-1">Title is required</p>
                  }
                </div>

                <div class="space-y-4">
                  <label class="font-display text-xs font-bold uppercase tracking-widest text-primary/60">Animal Category</label>
                  <div class="flex gap-4">
                    <label class="flex-1 cursor-pointer group">
                      <input class="hidden peer" formControlName="animal_type" value="kambing" type="radio"/>
                      <div class="bg-surface-container-low group-hover:bg-surface-container-high peer-checked:bg-primary peer-checked:text-white p-4 rounded-xl text-center transition-all">
                        <span class="material-symbols-outlined block text-2xl mb-1">pets</span>
                        <span class="font-body text-xs font-bold">Kambing</span>
                      </div>
                    </label>
                    <label class="flex-1 cursor-pointer group">
                      <input class="hidden peer" formControlName="animal_type" value="sapi" type="radio"/>
                      <div class="bg-surface-container-low group-hover:bg-surface-container-high peer-checked:bg-primary peer-checked:text-white p-4 rounded-xl text-center transition-all">
                        <span class="material-symbols-outlined block text-2xl mb-1">eco</span>
                        <span class="font-body text-xs font-bold">Sapi</span>
                      </div>
                    </label>
                    <label class="flex-1 cursor-pointer group">
                      <input class="hidden peer" formControlName="animal_type" value="domba" type="radio"/>
                      <div class="bg-surface-container-low group-hover:bg-surface-container-high peer-checked:bg-primary peer-checked:text-white p-4 rounded-xl text-center transition-all">
                        <span class="material-symbols-outlined block text-2xl mb-1">grass</span>
                        <span class="font-body text-xs font-bold">Domba</span>
                      </div>
                    </label>
                  </div>
                  @if (listingForm.get('animal_type')?.invalid && listingForm.get('animal_type')?.touched) {
                    <p class="text-error text-xs mt-1">Animal type is required</p>
                  }
                </div>

                <div class="space-y-2">
                  <label class="font-display text-xs font-bold uppercase tracking-widest text-primary/60">Breed / Variety</label>
                  <select formControlName="breed" class="w-full bg-surface-container-low border-none rounded-lg p-4 font-body focus:ring-2 focus:ring-primary transition-all">
                    <option value="">Select breed</option>
                    <option value="Boer">Boer</option>
                    <option value="Etawa">Etawa</option>
                    <option value="Saanen">Saanen</option>
                    <option value="Limousin">Limousin</option>
                    <option value="Brahman">Brahman</option>
                    <option value="FH">FH</option>
                    <option value="Bali">Bali</option>
                    <option value="Garut">Garut</option>
                  </select>
                </div>
              </div>
            </div>

            <!-- Section 2: Technical Specifications & Pricing -->
            <div class="bg-surface-container-low rounded-xl p-10">
              <div class="flex items-center space-x-4 mb-10">
                <div class="h-px flex-1 bg-outline-variant/30"></div>
                <h3 class="font-display text-sm font-black uppercase tracking-widest text-primary">Technical & Financial</h3>
                <div class="h-px flex-1 bg-outline-variant/30"></div>
              </div>
              <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div class="space-y-2">
                  <label class="font-display text-xs font-bold uppercase tracking-widest text-primary/60">Weight (KG)</label>
                  <div class="relative">
                    <input formControlName="weight_kg" class="w-full bg-surface-container-lowest border-none rounded-lg p-4 font-body focus:ring-2 focus:ring-primary transition-all pr-12" placeholder="0.0" type="number" step="0.1"/>
                    <span class="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-primary/40">KG</span>
                  </div>
                  @if (listingForm.get('weight_kg')?.invalid && listingForm.get('weight_kg')?.touched) {
                    <p class="text-error text-xs mt-1">Required</p>
                  }
                </div>
                <div class="space-y-2">
                  <label class="font-display text-xs font-bold uppercase tracking-widest text-primary/60">Age</label>
                  <input formControlName="age_years" class="w-full bg-surface-container-lowest border-none rounded-lg p-4 font-body focus:ring-2 focus:ring-primary transition-all" placeholder="e.g., 2 Years 4 Months" type="number" step="0.1"/>
                  @if (listingForm.get('age_years')?.invalid && listingForm.get('age_years')?.touched) {
                    <p class="text-error text-xs mt-1">Required</p>
                  }
                </div>
                <div class="space-y-2">
                  <label class="font-display text-xs font-bold uppercase tracking-widest text-primary/60">Gender</label>
                  <select formControlName="gender" class="w-full bg-surface-container-lowest border-none rounded-lg p-4 font-body focus:ring-2 focus:ring-primary transition-all">
                    <option value="">Select gender</option>
                    <option value="jantan">Male</option>
                    <option value="betina">Female</option>
                  </select>
                  @if (listingForm.get('gender')?.invalid && listingForm.get('gender')?.touched) {
                    <p class="text-error text-xs mt-1">Required</p>
                  }
                </div>
              </div>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-8 mt-8">
                <div class="space-y-2">
                  <label class="font-display text-xs font-bold uppercase tracking-widest text-primary/60">Price (IDR)</label>
                  <div class="relative">
                    <span class="absolute left-4 top-1/2 -translate-y-1/2 text-xs font-bold text-primary/40">Rp</span>
                    <input formControlName="price" class="w-full bg-surface-container-lowest border-none rounded-lg p-4 pl-12 font-body focus:ring-2 focus:ring-primary transition-all" placeholder="0" type="number"/>
                  </div>
                  @if (listingForm.get('price')?.invalid && listingForm.get('price')?.touched) {
                    <p class="text-error text-xs mt-1">Required</p>
                  }
                </div>
                <div class="space-y-2">
                  <label class="font-display text-xs font-bold uppercase tracking-widest text-primary/60">Location (City/Region)</label>
                  <div class="relative">
                    <span class="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-primary/40">location_on</span>
                    <input formControlName="location" class="w-full bg-surface-container-lowest border-none rounded-lg p-4 pl-12 font-body focus:ring-2 focus:ring-primary transition-all" placeholder="Garut, Jawa Barat" type="text"/>
                  </div>
                  @if (listingForm.get('location')?.invalid && listingForm.get('location')?.touched) {
                    <p class="text-error text-xs mt-1">Required</p>
                  }
                </div>
              </div>
            </div>

            <!-- Section 3: Health & Certification (Visual Trust) -->
            <div class="grid grid-cols-12 gap-8">
              <div class="col-span-12 lg:col-span-4 bg-tertiary-container/10 p-8 rounded-xl flex flex-col justify-between">
                <div>
                  <div class="w-12 h-12 bg-tertiary-container rounded-full flex items-center justify-center text-on-tertiary-container mb-6">
                    <span class="material-symbols-outlined" style="font-variation-settings: 'FILL' 1;">verified_user</span>
                  </div>
                  <h3 class="font-display text-xl font-bold text-tertiary mb-2">Health Assurance</h3>
                  <p class="font-body text-sm text-on-surface-variant leading-relaxed mb-6">
                    Listings with verified health certificates receive up to 40% more engagement and trust from high-end buyers.
                  </p>
                </div>
                <label class="flex items-center space-x-3 cursor-pointer p-4 bg-surface-container-lowest rounded-lg border border-tertiary-container/20">
                  <input formControlName="vaccination_complete" class="w-5 h-5 rounded text-tertiary focus:ring-tertiary" type="checkbox"/>
                  <span class="font-body text-sm font-semibold text-tertiary">Vaccination Complete</span>
                </label>
              </div>
              <div class="col-span-12 lg:col-span-8 flex flex-col space-y-8">
                <div class="space-y-2">
                  <label class="font-display text-xs font-bold uppercase tracking-widest text-primary/60">Vaccination Status</label>
                  <input formControlName="vaccine_status" class="w-full bg-surface-container-low border-none rounded-lg p-4 font-body focus:ring-2 focus:ring-primary transition-all" placeholder="e.g., PMK, CD, CCV" type="text"/>
                </div>
                <div class="space-y-2">
                  <label class="font-display text-xs font-bold uppercase tracking-widest text-primary/60">Seller's Notes & Description</label>
                  <textarea formControlName="description" class="w-full bg-surface-container-low border-none rounded-lg p-4 font-body focus:ring-2 focus:ring-primary transition-all" placeholder="Describe the animal's temperament, feeding habits, and lineage details..." rows="4"></textarea>
                </div>
              </div>
            </div>

            <!-- Action Buttons -->
            <div class="flex flex-wrap items-center justify-end gap-4 pt-4">
              <button type="button" (click)="router.navigate(['/seller/listings'])" class="px-8 py-3 rounded-full text-sm font-bold border border-outline-variant/30 text-on-surface hover:bg-surface-container-low transition-colors">
                Cancel
              </button>
              <button type="submit" [disabled]="isSubmitting || listingForm.invalid" class="px-10 py-3 rounded-full text-sm font-bold bg-primary text-on-primary shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50">
                @if (isSubmitting) {
                  <span>Publishing...</span>
                } @else {
                  <span>Publish Listing</span>
                }
              </button>
              <button type="button" class="flex items-center space-x-2 px-6 py-3 rounded-full text-sm font-bold bg-tertiary text-on-tertiary shadow-lg shadow-tertiary/20 hover:opacity-90 transition-all">
                <span class="material-symbols-outlined text-sm">chat</span>
                <span>WhatsApp Preview</span>
              </button>
            </div>
          </form>

          <!-- Error Message -->
          @if (errorMessage) {
            <div class="bg-error-container border border-error text-on-error-container px-4 py-3 rounded-lg mt-4">
              {{ errorMessage }}
            </div>
          }
        </div>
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

    .font-display {
      font-family: 'Manrope', sans-serif;
    }

    .font-body {
      font-family: 'Inter', sans-serif;
    }

    .material-symbols-outlined {
      font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24;
    }

    /* Color variables */
    :host {
      --primary: #154212;
      --on-primary: #ffffff;
      --primary-container: #2d5a27;
      --on-primary-container: #9dd090;
      --secondary: #805533;
      --tertiary: #00431a;
      --tertiary-container: #005d27;
      --on-tertiary-container: #37de6f;
      --error: #ba1a1a;
      --error-container: #ffdad6;
      --surface: #f9f9f8;
      --surface-container: #edeeed;
      --surface-container-low: #f3f4f3;
      --surface-container-lowest: #ffffff;
      --surface-container-highest: #e1e3e2;
      --surface-bright: #f9f9f8;
      --surface-variant: #e1e3e2;
      --on-surface: #191c1c;
      --on-surface-variant: #42493e;
      --outline: #72796e;
      --outline-variant: #c2c9bb;
    }

    .bg-surface { background-color: var(--surface); }
    .bg-surface-container { background-color: var(--surface-container); }
    .bg-surface-container-low { background-color: var(--surface-container-low); }
    .bg-surface-container-lowest { background-color: var(--surface-container-lowest); }
    .bg-surface-container-highest { background-color: var(--surface-container-highest); }
    .bg-surface-bright { background-color: var(--surface-bright); }
    .bg-surface-variant { background-color: var(--surface-variant); }
    .bg-primary { background-color: var(--primary); }
    .bg-primary-container { background-color: var(--primary-container); }
    .bg-tertiary-container { background-color: var(--tertiary-container); }
    .bg-tertiary { background-color: var(--tertiary); }
    .bg-error-container { background-color: var(--error-container); }
    .bg-error { background-color: var(--error); }

    .text-on-surface { color: var(--on-surface); }
    .text-on-surface-variant { color: var(--on-surface-variant); }
    .text-on-primary { color: var(--on-primary); }
    .text-on-primary-container { color: var(--on-primary-container); }
    .text-on-tertiary-container { color: var(--on-tertiary-container); }
    .text-on-tertiary { color: #ffffff; }
    .text-error { color: var(--error); }
    .text-on-error-container { color: #93000a; }
    .text-primary { color: var(--primary); }
    .text-tertiary { color: var(--tertiary); }
    .text-outline { color: var(--outline); }
  `]
})
export class CreateListingComponent {
  private fb = inject(FormBuilder);
  private productService = inject(ProductService);
  router = inject(Router);
  private toastService = inject(ToastService);
  private loadingService = inject(LoadingService);

  listingForm: FormGroup;
  selectedFile: File | null = null;
  previewImage: string | null = null;
  isSubmitting = false;
  uploadProgress = 0;
  errorMessage: string | null = null;

  constructor() {
    this.listingForm = this.fb.group({
      animal_type: ['', Validators.required],
      name: ['', Validators.required],
      breed: [''],
      price: ['', [Validators.required, Validators.min(0)]],
      weight_kg: ['', [Validators.required, Validators.min(0)]],
      age_years: ['', [Validators.required, Validators.min(0)]],
      gender: ['', Validators.required],
      vaccine_status: [''],
      vaccination_complete: [false],
      description: [''],
      location: ['', Validators.required]
    });
  }

  onFileSelect(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        this.errorMessage = 'Ukuran file maksimal 5MB';
        this.toastService.error(this.errorMessage);
        return;
      }

      // Validate file type
      const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
      if (!validTypes.includes(file.type)) {
        this.errorMessage = 'Format file harus jpg, png, atau webp';
        this.toastService.error(this.errorMessage);
        return;
      }

      this.selectedFile = file;
      this.errorMessage = null;
      this.toastService.success('File selected successfully');

      // Create preview
      const reader = new FileReader();
      reader.onload = () => {
        this.previewImage = reader.result as string;
      };
      reader.readAsDataURL(file);
    }
  }

  async onSubmit(): Promise<void> {
    if (this.listingForm.invalid || this.isSubmitting) {
      // Mark all fields as touched to show validation errors
      Object.keys(this.listingForm.controls).forEach(key => {
        const control = this.listingForm.get(key);
        control?.markAsTouched();
      });
      return;
    }

    this.isSubmitting = true;
    this.errorMessage = null;
    this.loadingService.show();

    try {
      let imageUrl: string | undefined;

      // Upload image if selected
      if (this.selectedFile) {
        this.uploadProgress = 50;
        this.toastService.info('Uploading image...');

        const uploadResponse = await this.productService.uploadFile(this.selectedFile).toPromise();

        if (uploadResponse?.success && uploadResponse?.url) {
          imageUrl = uploadResponse.url;
          this.uploadProgress = 100;
          this.toastService.success('Image uploaded successfully');
        } else {
          throw new Error(uploadResponse?.message || 'Upload gagal');
        }
      }

      // Create product
      this.toastService.info('Creating listing...');
      const productData: CreateProductDto = {
        ...this.listingForm.value,
        image_url: imageUrl
      };

      await this.productService.createProduct(productData).toPromise();
      this.toastService.success('Listing created successfully!');
      this.router.navigate(['/seller/listings']);
    } catch (error: any) {
      console.error('Error creating listing:', error);

      // Handle different error types
      if (error.status === 401) {
        this.errorMessage = 'Unauthorized. Please login again.';
      } else if (error.status === 403) {
        this.errorMessage = 'You do not have permission to create listings.';
      } else if (error.status === 400) {
        this.errorMessage = error.error?.message || 'Invalid input data. Please check your form.';
      } else if (error.status === 0) {
        this.errorMessage = 'Network error. Please check your connection.';
      } else {
        this.errorMessage = error.error?.message || 'Failed to create listing. Please try again.';
      }

      this.toastService.error(this.errorMessage || 'Failed to create listing. Please try again.');
      this.isSubmitting = false;
      this.uploadProgress = 0;
    } finally {
      this.loadingService.hide();
    }
  }
}
