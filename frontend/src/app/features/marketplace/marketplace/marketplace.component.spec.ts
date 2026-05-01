import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { of } from 'rxjs';
import { MarketplaceComponent } from './marketplace.component';
import { ProductService } from '../../../core/services/product.service';

describe('MarketplaceComponent', () => {
  let component: MarketplaceComponent;
  let fixture: ComponentFixture<MarketplaceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MarketplaceComponent, HttpClientTestingModule, RouterTestingModule],
      providers: [
        {
          provide: ProductService,
          useValue: {
            getFilterOptions: () => of({ types: [], genders: [], locations: [] }),
            getProducts: () => of([])
          }
        }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MarketplaceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
