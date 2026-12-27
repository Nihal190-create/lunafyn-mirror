
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService, Product } from '../../../services/product';

@Component({
  selector: 'app-admin-products',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-products.html',
  styleUrl: './admin-products.css'
})
export class AdminProducts implements OnInit {

  products: Product[] = [];

  loading = false;
  saving = false;
  errorMessage = '';
  successMessage = '';

  product: Product = this.emptyProduct();
  editMode = false;

  constructor(
    private productService: ProductService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadProducts();
  }

  emptyProduct(): Product {
    return {
      id: 0,
      name: '',
      price: 0,
      category: '',
      image: '',
      description: ''
    };
  }

  loadProducts(): void {
    this.loading = true;
    this.errorMessage = '';

    this.productService.getProducts().subscribe({

      next: (data) => {
        console.log('PRODUCTS RECEIVED:', data);

        this.products = data || [];
        this.loading = false;

        this.cdr.detectChanges();
      },

      error: (error) => {
        console.error('LOAD ERROR:', error);

        this.errorMessage = 'Unable to load products.';
        this.loading = false;

        this.cdr.detectChanges();
      }

    });
  }

  saveProduct(): void {

    this.errorMessage = '';
    this.successMessage = '';

    if (
      !this.product.name.trim() ||
      !this.product.category.trim() ||
      !this.product.description.trim() ||
      this.product.price <= 0
    ) {
      this.errorMessage = 'Please fill all required fields correctly.';
      return;
    }

    const imageUrl = (this.product.image || '').trim();

    if (!this.isValidImageUrl(imageUrl)) {
      this.errorMessage = 'Please enter a valid image URL or local image path.';
      return;
    }

    this.saving = true;

    const productData: Product = {
      ...this.product,
      name: this.product.name.trim(),
      category: this.product.category.trim(),
      description: this.product.description.trim(),
      image: imageUrl
    };

    const request = this.editMode
      ? this.productService.updateProduct(this.product.id, productData)
      : this.productService.addProduct(productData);

    request.subscribe({

      next: () => {

        this.successMessage = this.editMode
          ? 'Product updated successfully!'
          : 'Product added successfully!';

        this.saving = false;

        this.resetForm();
        this.loadProducts();
      },

      error: (error) => {
        console.error('SAVE ERROR:', error);

        this.errorMessage = 'Unable to save product.';
        this.saving = false;

        this.cdr.detectChanges();
      }

    });
  }

  isValidImageUrl(url: string): boolean {

    if (!url) {
      return true;
    }

    if (url.startsWith('/Images/')) {
      return true;
    }

    try {
      const parsedUrl = new URL(url);

      return (
        parsedUrl.protocol === 'https:' ||
        parsedUrl.protocol === 'http:'
      );

    } catch {
      return false;
    }
  }

  editProduct(item: Product): void {
    this.product = { ...item };
    this.editMode = true;

    this.errorMessage = '';
    this.successMessage = '';
  }

  deleteProduct(id: number): void {

    if (!confirm('Are you sure you want to delete this product?')) {
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.productService.deleteProduct(id).subscribe({

      next: () => {
        this.successMessage = 'Product deleted successfully!';
        this.loading = false;

        this.loadProducts();
      },

      error: (error) => {
        console.error('DELETE ERROR:', error);

        this.errorMessage = 'Unable to delete product.';
        this.loading = false;

        this.cdr.detectChanges();
      }

    });
  }

  resetForm(): void {
    this.product = this.emptyProduct();
    this.editMode = false;
    this.errorMessage = '';
  }

}
