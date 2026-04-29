import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

const API_URL = 'http://127.0.0.1:8000';

export interface Product {
  id: string;
  seller_id: string;
  animal_type: 'kambing' | 'sapi' | 'domba';
  name: string;
  price: number;
  weight_kg: number;
  age_years: number;
  gender: 'jantan' | 'betina';
  vaccine_status?: string;
  description?: string;
  location: string;
  image_url?: string;
  available: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProductDetail extends Product {
  seller_name?: string;
}

export interface CreateProductDto {
  animal_type: 'kambing' | 'sapi' | 'domba';
  name: string;
  price: number;
  weight_kg: number;
  age_years: number;
  gender: 'jantan' | 'betina';
  vaccine_status?: string;
  description?: string;
  location: string;
  image_url?: string;
}

export interface UpdateProductDto {
  animal_type?: 'kambing' | 'sapi' | 'domba';
  name?: string;
  price?: number;
  weight_kg?: number;
  age_years?: number;
  gender?: 'jantan' | 'betina';
  vaccine_status?: string;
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
}
