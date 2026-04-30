import { Injectable } from '@angular/core';
import { Observable, Subject } from 'rxjs';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface Toast {
  id: number;
  type: ToastType;
  message: string;
  duration?: number;
}

@Injectable({
  providedIn: 'root'
})
export class ToastService {
  private toastSubject = new Subject<Toast>();
  private toastId = 0;

  toasts$: Observable<Toast> = this.toastSubject.asObservable();

  success(message: string, duration: number = 3000): void {
    this.show({ type: 'success', message, duration });
  }

  error(message: string, duration: number = 5000): void {
    this.show({ type: 'error', message, duration });
  }

  info(message: string, duration: number = 3000): void {
    this.show({ type: 'info', message, duration });
  }

  warning(message: string, duration: number = 4000): void {
    this.show({ type: 'warning', message, duration });
  }

  private show(toast: Omit<Toast, 'id'>): void {
    const newToast: Toast = {
      id: ++this.toastId,
      ...toast
    };
    this.toastSubject.next(newToast);
  }

  // Predefined messages
  static messages = {
    // Success messages
    productCreated: 'Listing berhasil dibuat',
    productUpdated: 'Listing berhasil diupdate',
    productDeleted: 'Listing berhasil dihapus',
    loginSuccess: 'Login berhasil',
    registerSuccess: 'Registrasi berhasil',

    // Error messages
    networkError: 'Terjadi kesalahan jaringan. Silakan coba lagi.',
    validationError: 'Mohon lengkapi semua field yang wajib diisi.',
    unauthorized: 'Anda tidak memiliki akses. Silakan login terlebih dahulu.',
    fileTooLarge: 'Ukuran file terlalu besar. Maksimal 5MB.',
    invalidFileType: 'Format file tidak valid. Hanya jpg, png, dan webp yang diperbolehkan.',
    uploadFailed: 'Gagal mengupload file. Silakan coba lagi.',

    // Info messages
    loading: 'Memuat data...',
    saving: 'Menyimpan data...',
    uploading: 'Mengupload file...',
  };
}
