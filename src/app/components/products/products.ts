
import {
  Component,
  OnInit,
  OnDestroy,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';

import { ProductService, Product } from '../../services/product';
import { Cart } from '../../services/cart';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './products.html',
  styleUrl: './products.css'
})
export class Products implements OnInit, OnDestroy {

  products: Product[] = [];
  allProducts: Product[] = [];

  loading = false;
  errorMessage = '';
  searchTerm = '';

  private searchSubscription?: Subscription;

  constructor(
    private productService: ProductService,
    private cartService: Cart,
    private route: ActivatedRoute,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loading = true;

    this.searchSubscription =
      this.route.queryParamMap.subscribe(params => {

        this.searchTerm = params.get('search') || '';
        this.filterProducts();

        this.cdr.detectChanges();
      });

    this.loadProducts();
  }

  ngOnDestroy(): void {
    this.searchSubscription?.unsubscribe();
  }

  loadProducts(): void {

    this.loading = true;
    this.errorMessage = '';

    this.productService.getProducts().subscribe({

      next: (data: Product[]) => {

        console.log('API SUCCESS:', data);

        this.allProducts = data || [];

        this.filterProducts();

        this.loading = false;

        this.cdr.detectChanges();

        console.log('LOADING STATUS:', this.loading);
        console.log('FILTERED PRODUCTS:', this.products);

      },

      error: (error) => {

        console.error('API ERROR:', error);

        this.errorMessage =
          'Unable to load products. Please try again.';

        this.loading = false;

        this.cdr.detectChanges();

      }

    });
  }

  filterProducts(): void {

    const query = this.searchTerm.trim().toLowerCase();

    if (!query) {
      this.products = [...this.allProducts];
      return;
    }

    this.products = this.allProducts.filter(product => {

      const name = (product.name || '').toLowerCase();
      const category = (product.category || '').toLowerCase();
      const description = (product.description || '').toLowerCase();

      return (
        name.includes(query) ||
        category.includes(query) ||
        description.includes(query)
      );

    });
  }

  addToCart(product: Product): void {

    this.cartService.addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      quantity: 1
    });

    alert('Product added to cart successfully!');

  }

}
