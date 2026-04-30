import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ProductService, CreateProductDto } from '../../../core/services/product.service';
import { ToastService } from '../../../core/services/toast.service';
import { LoadingService } from '../../../core/services/loading.service';

@Component({
  selector: 'app-create-listing',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="max-w-2xl mx-auto p-6">
      <h1 class="text-3xl font-bold mb-6">Buat Listing Hewan Baru</h1>

      <form [formGroup]="listingForm" (ngSubmit)="onSubmit()" class="space-y-6">
        <!-- Animal Type -->
        <div>
          <label class="block text-sm font-medium mb-2">Jenis Hewan *</label>
          <select formControlName="animal_type" class="w-full p-3 border rounded-lg">
            <option value="">Pilih jenis hewan</option>
            <option value="kambing">Kambing</option>
            <option value="sapi">Sapi</option>
            <option value="domba">Domba</option>
          </select>
          @if (listingForm.get('animal_type')?.invalid && listingForm.get('animal_type')?.touched) {
            <p class="text-red-500 text-sm mt-1">Jenis hewan wajib dipilih</p>
          }
        </div>

        <!-- Name -->
        <div>
          <label class="block text-sm font-medium mb-2">Nama Hewan *</label>
          <input
            type="text"
            formControlName="name"
            class="w-full p-3 border rounded-lg"
            placeholder="Contoh: Kambing Etawa Sehat"
          />
          @if (listingForm.get('name')?.invalid && listingForm.get('name')?.touched) {
            <p class="text-red-500 text-sm mt-1">Nama hewan wajib diisi</p>
          }
        </div>

        <!-- Price -->
        <div>
          <label class="block text-sm font-medium mb-2">Harga (Rp) *</label>
          <input
            type="number"
            formControlName="price"
            class="w-full p-3 border rounded-lg"
            placeholder="Contoh: 2500000"
          />
          @if (listingForm.get('price')?.invalid && listingForm.get('price')?.touched) {
            <p class="text-red-500 text-sm mt-1">Harga wajib diisi dan harus > 0</p>
          }
        </div>

        <!-- Weight -->
        <div>
          <label class="block text-sm font-medium mb-2">Berat (kg) *</label>
          <input
            type="number"
            step="0.1"
            formControlName="weight_kg"
            class="w-full p-3 border rounded-lg"
            placeholder="Contoh: 25.5"
          />
          @if (listingForm.get('weight_kg')?.invalid && listingForm.get('weight_kg')?.touched) {
            <p class="text-red-500 text-sm mt-1">Berat wajib diisi dan harus > 0</p>
          }
        </div>

        <!-- Age -->
        <div>
          <label class="block text-sm font-medium mb-2">Umur (tahun) *</label>
          <input
            type="number"
            step="0.1"
            formControlName="age_years"
            class="w-full p-3 border rounded-lg"
            placeholder="Contoh: 1.5"
          />
          @if (listingForm.get('age_years')?.invalid && listingForm.get('age_years')?.touched) {
            <p class="text-red-500 text-sm mt-1">Umur wajib diisi dan harus > 0</p>
          }
        </div>

        <!-- Gender -->
        <div>
          <label class="block text-sm font-medium mb-2">Jenis Kelamin *</label>
          <select formControlName="gender" class="w-full p-3 border rounded-lg">
            <option value="">Pilih jenis kelamin</option>
            <option value="jantan">Jantan</option>
            <option value="betina">Betina</option>
          </select>
          @if (listingForm.get('gender')?.invalid && listingForm.get('gender')?.touched) {
            <p class="text-red-500 text-sm mt-1">Jenis kelamin wajib dipilih</p>
          }
        </div>

        <!-- Vaccine Status -->
        <div>
          <label class="block text-sm font-medium mb-2">Status Vaksin</label>
          <input
            type="text"
            formControlName="vaccine_status"
            class="w-full p-3 border rounded-lg"
            placeholder="Contoh: Sudah vaksin PMK"
          />
        </div>

        <!-- Description -->
        <div>
          <label class="block text-sm font-medium mb-2">Deskripsi</label>
          <textarea
            formControlName="description"
            rows="4"
            class="w-full p-3 border rounded-lg"
            placeholder="Jelaskan kondisi hewan, kesehatan, dll."
          ></textarea>
        </div>

        <!-- Location -->
        <div>
          <label class="block text-sm font-medium mb-2">Lokasi *</label>
          <input
            type="text"
            formControlName="location"
            class="w-full p-3 border rounded-lg"
            placeholder="Contoh: Bogor, Jawa Barat"
          />
          @if (listingForm.get('location')?.invalid && listingForm.get('location')?.touched) {
            <p class="text-red-500 text-sm mt-1">Lokasi wajib diisi</p>
          }
        </div>

        <!-- Image Upload -->
        <div>
          <label class="block text-sm font-medium mb-2">Foto Hewan</label>
          <input
            type="file"
            (change)="onFileSelect($event)"
            accept="image/jpeg,image/png,image/webp"
            class="w-full p-3 border rounded-lg"
          />
          @if (previewImage) {
            <div class="mt-4">
              <img [src]="previewImage" class="max-w-full h-64 object-cover rounded-lg" />
            </div>
          }
          @if (uploadProgress > 0 && uploadProgress < 100) {
            <p class="text-blue-500 mt-2">Uploading: {{ uploadProgress }}%</p>
          }
        </div>

        <!-- Submit Button -->
        <div class="flex gap-4">
          <button
            type="submit"
            [disabled]="isSubmitting || listingForm.invalid"
            class="flex-1 bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 disabled:bg-gray-400"
          >
            @if (isSubmitting) {
              <span>Menyimpan...</span>
            } @else {
              <span>Buat Listing</span>
            }
          </button>
          <button
            type="button"
            (click)="router.navigate(['/seller/listings'])"
            class="px-6 py-3 border rounded-lg hover:bg-gray-50"
          >
            Batal
          </button>
        </div>

        <!-- Error Message -->
        @if (errorMessage) {
          <div class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg">
            {{ errorMessage }}
          </div>
        }
      </form>
    </div>
  `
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
      price: ['', [Validators.required, Validators.min(0)]],
      weight_kg: ['', [Validators.required, Validators.min(0)]],
      age_years: ['', [Validators.required, Validators.min(0)]],
      gender: ['', Validators.required],
      vaccine_status: [''],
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
