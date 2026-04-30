import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { ProductService, ProductDetail } from '../../core/services/product.service';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';

@Component({
  selector: 'app-product-detail',
  imports: [CommonModule],
  templateUrl: './product-detail.component.html',
  styleUrl: './product-detail.component.css'
})
export class ProductDetailComponent implements OnInit {
  product: ProductDetail | null = null;
  loading = true;
  error = false;
  productId: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private productService: ProductService,
    private sanitizer: DomSanitizer
  ) {}

  ngOnInit() {
    this.productId = this.route.snapshot.paramMap.get('id');
    if (this.productId) {
      this.loadProduct();
    } else {
      this.error = true;
      this.loading = false;
    }
  }

  loadProduct() {
    if (!this.productId) return;

    this.productService.getProduct(this.productId).subscribe({
      next: (product) => {
        this.product = product;
        this.loading = false;
      },
      error: (err) => {
        console.error('Failed to load product:', err);
        this.error = true;
        this.loading = false;
      }
    });
  }

  formatPrice(price: number): string {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(price);
  }

  getAnimalTypeIcon(type: string): string {
    const icons: { [key: string]: string } = {
      'kambing': '🐐',
      'sapi': '🐄',
      'domba': '🐑'
    };
    return icons[type] || '🐾';
  }

  contactViaWhatsApp() {
    if (!this.product || !this.product.seller_phone) {
      alert('Maaf, nomor telepenjual tidak tersedia. Silakan hubungi admin.');
      return;
    }

    const phone = this.product.seller_phone.replace(/^0/, '62').replace(/\+/g, '').replace(/[^0-9]/g, '');
    const message = this.generateWhatsAppMessage();
    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${phone}?text=${encodedMessage}`;

    window.open(whatsappUrl, '_blank');
  }

  generateWhatsAppMessage(): string {
    if (!this.product) return '';

    const vaccineStatus = this.product.vaccine_status || 'Tidak tersedia';
    const description = this.product.description || 'Tidak ada deskripsi';

    return `Halo, saya tertarik membeli:

Jenis: ${this.product.animal_type}
Nama: ${this.product.name}
Harga: ${this.formatPrice(this.product.price)}
Berat: ${this.product.weight_kg} kg
Umur: ${this.product.age_years} tahun
Jenis Kelamin: ${this.product.gender}
Status Vaksin: ${vaccineStatus}
Lokasi: ${this.product.location}

Deskripsi: ${description}

Apakah masih tersedia?`;
  }

  shareProduct() {
    const url = window.location.href;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url).then(() => {
        alert('Link produk berhasil disalin!');
      }).catch(() => {
        alert('Gagal menyalin link. Silakan coba lagi.');
      });
    } else {
      alert('Browser Anda tidak mendukung fitur copy ke clipboard.');
    }
  }

  goBack() {
    this.router.navigate(['/marketplace']);
  }

  get sellerHasPhone(): boolean {
    return !!(this.product?.seller_phone);
  }
}
