import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="min-h-screen bg-gray-50">
      <nav class="bg-white shadow">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="flex justify-between h-16">
            <div class="flex">
              <div class="flex-shrink-0 flex items-center">
                <h1 class="text-xl font-bold text-gray-900">Lapak Kambing</h1>
              </div>
            </div>
            <div class="flex items-center" *ngIf="currentUser">
              <span class="text-gray-700 mr-4">{{ currentUser.email }}</span>
              <span class="inline-flex items-center px-3 py-0.5 rounded-full text-sm font-medium bg-indigo-100 text-indigo-800">
                {{ currentUser.role }}
              </span>
              <button
                (click)="logout()"
                class="ml-4 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main class="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div class="px-4 py-6 sm:px-0">
          <div class="border-4 border-dashed border-gray-200 rounded-lg p-12 text-center">
            <h2 class="text-2xl font-bold text-gray-900 mb-4">
              Welcome to Lapak Kambing!
            </h2>
            <p class="text-gray-600 mb-4" *ngIf="currentUser">
              You are logged in as <strong>{{ currentUser.role }}</strong>
            </p>
            <p class="text-gray-500">
              Dashboard functionality will be implemented in upcoming days.
            </p>
          </div>
        </div>
      </main>
    </div>
  `,
  styles: []
})
export class DashboardComponent implements OnInit {
  private authService = inject(AuthService);
  private router = inject(Router);

  currentUser: { id: string; email: string; role: string; name?: string } | null = null;

  ngOnInit(): void {
    this.authService.currentUser$.subscribe((user: { id: string; email: string; role: string; name?: string } | null) => {
      this.currentUser = user;
      if (user?.role === 'seller') {
        this.router.navigate(['/seller/listings']);
      } else if (user?.role === 'buyer') {
        this.router.navigate(['/marketplace']);
      }
    });
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
