
import { Component } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Cart } from '../../services/cart';
import { CustomerAuth, Customer } from '../../services/customer-auth';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './header.html',
  styleUrl: './header.css'
})
export class Header {

  cartCount = 0;
  customer: Customer | null = null;
  searchTerm = '';

  constructor(
    private cartService: Cart,
    private authService: CustomerAuth,
    private router: Router
  ) {

    this.cartService.cartItems$.subscribe(items => {
      this.cartCount = items.reduce(
        (total, item) => total + item.quantity,
        0
      );
    });

    this.authService.customer$.subscribe(customer => {
      this.customer = customer;
    });
  }

  updateSearch(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.searchTerm = input.value;
  }

  searchProducts(): void {
    const query = this.searchTerm.trim();

    this.router.navigate(['/products'], {
      queryParams: {
        search: query || null
      }
    });
  }

  logout(): void {
    this.authService.logout();
  }
}
