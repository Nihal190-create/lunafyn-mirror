
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Cart, Product } from '../../services/cart';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class Home {

  constructor(private cartService: Cart) {}

  products: Product[] = [
    {
      id: 1,
      name: 'Elegant Round Wall Mirror',
      price: 2499,
      quantity: 1
    },
    {
      id: 2,
      name: 'Premium LED Mirror',
      price: 4999,
      quantity: 1
    },
    {
      id: 3,
      name: 'Full Length Floor Mirror',
      price: 5499,
      quantity: 1
    },
    {
      id: 4,
      name: 'Decorative Designer Mirror',
      price: 3499,
      quantity: 1
    }
  ];

  addToCart(product: Product): void {
    this.cartService.addToCart(product);
    alert(product.name + ' added to cart successfully!');
  }
}
