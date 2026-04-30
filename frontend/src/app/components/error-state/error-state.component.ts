import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-error-state',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="flex flex-col items-center justify-center p-8 text-center">
      <!-- Error Icon -->
      <div class="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
        <svg class="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      </div>

      <!-- Error Message -->
      <h3 class="text-lg font-semibold text-gray-900 mb-2">
        {{ title }}
      </h3>

      <p class="text-gray-600 mb-6 max-w-md">
        {{ message }}
      </p>

      <!-- Retry Button -->
      @if (showRetry) {
        <button
          (click)="retry.emit()"
          class="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
        >
          Coba Lagi
        </button>
      }

      <!-- Go Back Button -->
      @if (showBack) {
        <button
          (click)="back.emit()"
          class="mt-3 px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
        >
          Kembali
        </button>
      }
    </div>
  `
})
export class ErrorStateComponent {
  @Input() title = 'Terjadi Kesalahan';
  @Input() message = 'Mohon coba lagi nanti atau hubungi administrator jika masalah berlanjut.';
  @Input() showRetry = true;
  @Input() showBack = false;

  // Event emitters for actions
  retry = new EventEmitter<void>();
  back = new EventEmitter<void>();
}

import { Output, EventEmitter } from '@angular/core';
