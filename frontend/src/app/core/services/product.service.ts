import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

const API_URL = 'http://127.0.0.1:8000';

export interface Product {
  id: string;
  seller_id: string;
  animal_type: 'kambing' | 'sapi' | 'domba';
  name: string;
  breed?: string;
  price: number;
  weight_kg: number;
  age_years: number;
  gender: 'jantan' | 'betina';
  vaccine_status?: string;
  vaccination_complete?: boolean;
  description?: string;
  location: string;
  image_url?: string;
  available: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProductDetail extends Product {
  seller_name?: string;
  seller_phone?: string;
}

export interface CreateProductDto {
  animal_type: 'kambing' | 'sapi' | 'domba';
  name: string;
  breed?: string;
  price: number;
  weight_kg: number;
  age_years: number;
  gender: 'jantan' | 'betina';
  vaccine_status?: string;
  vaccination_complete?: boolean;
  description?: string;
  location: string;
  image_url?: string;
}

export interface UpdateProductDto {
  animal_type?: 'kambing' | 'sapi' | 'domba';
  name?: string;
  breed?: string;
  price?: number;
  weight_kg?: number;
  age_years?: number;
  gender?: 'jantan' | 'betina';
  vaccine_status?: string;
  vaccination_complete?: boolean;
  description?: string;
  location?: string;
  image_url?: string;
  available?: boolean;
}

export interface UploadResponse {
  success: boolean;
  url?: string;
  message?: string;
}

export interface ApiResponse<T> {
  success?: boolean;
  message?: string;
  data?: T;
}

export interface ProductList {
  id: string;
  animal_type: string;
  name: string;
  price: number;
  location: string;
  image_url?: string;
  seller_name?: string;
  created_at: string;
}

export interface ProductFilters {
  type?: string;
  min_price?: number;
  max_price?: number;
  location?: string;
  search?: string;
  limit?: number;
  offset?: number;
}

export interface FilterOptions {
  types: string[];
  genders: string[];
  locations: string[];
}

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private http = inject(HttpClient);

  createProduct(data: CreateProductDto): Observable<Product> {
    return this.http.post<Product>(`${API_URL}/products`, data);
  }

  getProduct(id: string): Observable<ProductDetail> {
    return this.http.get<ProductDetail>(`${API_URL}/products/${id}`);
  }

  updateProduct(id: string, data: UpdateProductDto): Observable<Product> {
    return this.http.put<Product>(`${API_URL}/products/${id}`, data);
  }

  deleteProduct(id: string): Observable<{ success: boolean; message: string }> {
    return this.http.delete<{ success: boolean; message: string }>(`${API_URL}/products/${id}`);
  }

  getSellerProducts(limit: number = 10, offset: number = 0): Observable<Product[]> {
    return this.http.get<Product[]>(`${API_URL}/seller/products`, {
      params: { limit: limit.toString(), offset: offset.toString() }
    });
  }

  uploadFile(file: File): Observable<UploadResponse> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<UploadResponse>(`${API_URL}/upload`, formData);
  }

  getProducts(filters?: ProductFilters): Observable<ProductList[]> {
    let params: { [key: string]: string } = {};
    if (filters) {
      if (filters.type) params['type'] = filters.type;
      if (filters.min_price !== undefined) params['min_price'] = filters.min_price.toString();
      if (filters.max_price !== undefined) params['max_price'] = filters.max_price.toString();
      if (filters.location) params['location'] = filters.location;
      if (filters.search) params['search'] = filters.search;
      if (filters.limit !== undefined) params['limit'] = filters.limit.toString();
      if (filters.offset !== undefined) params['offset'] = filters.offset.toString();
    }
    return this.http.get<ProductList[]>(`${API_URL}/products`, { params });
  }

  getFilterOptions(): Observable<FilterOptions> {
    return this.http.get<FilterOptions>(`${API_URL}/options`);
  }
}
