
import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface Product {
  id: number;
  name: string;
  price: number;
  quantity: number;
}

@Injectable({
  providedIn: 'root'
})
export class Cart {

  private cartItems = new BehaviorSubject<Product[]>([]);

  cartItems$ = this.cartItems.asObservable();

  addToCart(product: Product): void {

    const currentItems = this.cartItems.value;

    const existingProduct = currentItems.find(
      item => item.id === product.id
    );

    if (existingProduct) {

      this.cartItems.next(
        currentItems.map(item =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      );

    } else {

      this.cartItems.next([
        ...currentItems,
        { ...product, quantity: 1 }
      ]);

    }
  }

  updateQuantity(id: number, quantity: number): void {

    if (quantity < 1) return;

    const updatedItems = this.cartItems.value.map(item =>
      item.id === id ? { ...item, quantity } : item
    );

    this.cartItems.next(updatedItems);
  }

  removeFromCart(id: number): void {

    const updatedItems = this.cartItems.value.filter(
      item => item.id !== id
    );

    this.cartItems.next(updatedItems);
  }

  getTotal(): number {

    return this.cartItems.value.reduce(
      (total, item) => total + item.price * item.quantity,
      0
    );
  }

  clearCart(): void {
    this.cartItems.next([]);
  }
}
