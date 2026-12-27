
import { Component, OnDestroy, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DecimalPipe } from '@angular/common';
import { Subscription } from 'rxjs';
import { Cart, Product } from '../../services/cart';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [RouterLink, DecimalPipe],
  templateUrl: './cart.html',
  styleUrl: './cart.css'
})
export class CartComponent implements OnInit, OnDestroy {

  cartItems: Product[] = [];

  private subscription?: Subscription;

  constructor(public cartService: Cart) {}

  ngOnInit(): void {
    this.subscription = this.cartService.cartItems$.subscribe(items => {
      this.cartItems = items;
    });
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }

  increaseQuantity(product: Product): void {
    this.cartService.updateQuantity(
      product.id,
      product.quantity + 1
    );
  }

  decreaseQuantity(product: Product): void {
    this.cartService.updateQuantity(
      product.id,
      product.quantity - 1
    );
  }

  removeProduct(id: number): void {
    this.cartService.removeFromCart(id);
  }

  get grandTotal(): number {
    return this.cartService.getTotal();
  }
}
