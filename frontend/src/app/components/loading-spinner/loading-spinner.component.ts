import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-loading-spinner',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="flex items-center justify-center">
      <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      @if (showText) {
        <p class="ml-3 text-gray-600">{{ text }}</p>
      }
    </div>
  `,
  styles: []
})
export class LoadingSpinnerComponent {
  text = 'Loading...';
  showText = false;
}
