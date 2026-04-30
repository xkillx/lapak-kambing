import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService, Toast } from '../../core/services/toast.service';
import { Observable, Subscription } from 'rxjs';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
      @for (toast of toasts; track toast.id) {
        <div
          [ngClass]="{
            'bg-green-500': toast.type === 'success',
            'bg-red-500': toast.type === 'error',
            'bg-blue-500': toast.type === 'info',
            'bg-yellow-500': toast.type === 'warning'
          }"
          class="text-white px-6 py-3 rounded-lg shadow-lg flex items-center gap-3 min-w-[300px] animate-slide-in"
          role="alert"
        >
          <!-- Icon -->
          <span class="text-xl">
            @switch (toast.type) {
              @case ('success') {
                ✓
              }
              @case ('error') {
                ✕
              }
              @case ('info') {
                ℹ
              }
              @case ('warning') {
                ⚠
              }
            }
          </span>

          <!-- Message -->
          <span class="flex-1">{{ toast.message }}</span>

          <!-- Close button -->
          <button
            (click)="removeToast(toast.id)"
            class="text-white/80 hover:text-white transition-colors"
            aria-label="Close"
          >
            ✕
          </button>
        </div>
      }
    </div>

    <style>
      @keyframes slide-in {
        from {
          transform: translateX(100%);
          opacity: 0;
        }
        to {
          transform: translateX(0);
          opacity: 1;
        }
      }

      .animate-slide-in {
        animation: slide-in 0.3s ease-out;
      }
    </style>
  `
})
export class ToastComponent implements OnInit, OnDestroy {
  private toastService = inject(ToastService);
  private subscription?: Subscription;

  toasts: Toast[] = [];

  ngOnInit(): void {
    this.subscription = this.toastService.toasts$.subscribe(toast => {
      this.toasts = [...this.toasts, toast];

      // Auto remove after duration
      const duration = toast.duration || 3000;
      setTimeout(() => {
        this.removeToast(toast.id);
      }, duration);
    });
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }

  removeToast(id: number): void {
    this.toasts = this.toasts.filter(t => t.id !== id);
  }
}
