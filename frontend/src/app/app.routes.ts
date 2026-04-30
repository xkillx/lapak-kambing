import { Routes } from '@angular/router';
import { authGuard, sellerGuard } from './core/guards/auth.guard';
import { LoginComponent } from './features/auth/login/login.component';
import { RegisterComponent } from './features/auth/register/register.component';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { CreateListingComponent } from './features/seller/create-listing/create-listing.component';
import { MyListingsComponent } from './features/seller/my-listings/my-listings.component';
import { MarketplaceComponent } from './features/marketplace/marketplace/marketplace.component';
import { ProductDetailComponent } from './features/product-detail/product-detail.component';

export const routes: Routes = [
  { path: '', redirectTo: '/marketplace', pathMatch: 'full' },
  { path: 'marketplace', component: MarketplaceComponent },
  { path: 'products/:id', component: ProductDetailComponent },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'dashboard', component: DashboardComponent, canActivate: [authGuard] },
  {
    path: 'seller/listings',
    component: MyListingsComponent,
    canActivate: [sellerGuard]
  },
  {
    path: 'seller/listings/create',
    component: CreateListingComponent,
    canActivate: [sellerGuard]
  },
  { path: '**', redirectTo: '/marketplace' }
];
