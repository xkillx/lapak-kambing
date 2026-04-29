import { Component, Input, Output, EventEmitter } from '@angular/core';
import { Router } from '@angular/router';
import { ProductList } from '../../core/services/product.service';

@Component({
  selector: 'app-product-card',
  imports: [],
  templateUrl: './product-card.component.html',
  styleUrl: './product-card.component.css'
})
export class ProductCardComponent {
  @Input({ required: true }) product!: ProductList;
  @Output() clicked = new EventEmitter<string>();

  constructor(private router: Router) {}

  onClick() {
    this.clicked.emit(this.product.id);
    this.router.navigate(['/products', this.product.id]);
  }

  formatPrice(price: number): string {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(price);
  }

  getTypeLabel(type: string): string {
    const labels: { [key: string]: string } = {
      'kambing': 'Kambing',
      'sapi': 'Sapi',
      'domba': 'Domba'
    };
    return labels[type] || type;
  }
}
