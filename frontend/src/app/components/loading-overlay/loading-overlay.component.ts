import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LoadingService } from '../../core/services/loading.service';
import { Observable, Subscription } from 'rxjs';

@Component({
  selector: 'app-loading-overlay',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (loading) {
      <div class="fixed inset-0 bg-black/30 backdrop-blur-sm z-40 flex items-center justify-center">
        <div class="bg-white rounded-lg p-6 shadow-xl flex items-center gap-4">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
          <span class="text-gray-700">Memuat...</span>
        </div>
      </div>
    }
  `
})
export class LoadingOverlayComponent implements OnInit, OnDestroy {
  private loadingService = inject(LoadingService);
  private subscription?: Subscription;

  loading = false;

  ngOnInit(): void {
    this.subscription = this.loadingService.loading$.subscribe(
      isLoading => {
        this.loading = isLoading;
      }
    );
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }
}
