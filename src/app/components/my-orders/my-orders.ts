
import {
  Component,
  OnInit,
  Inject,
  PLATFORM_ID,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Router, RouterLink } from '@angular/router';

import { OrderService } from '../../services/order-service';
import { CustomerAuth } from '../../services/customer-auth';

@Component({
  selector: 'app-my-orders',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './my-orders.html',
  styleUrl: './my-orders.css'
})
export class MyOrders implements OnInit {

  orders: any[] = [];
  isLoading = true;
  errorMessage = '';

  constructor(
    private orderService: OrderService,
    private customerAuth: CustomerAuth,
    private router: Router,
    private cdr: ChangeDetectorRef,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  ngOnInit(): void {

    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    const customer = this.customerAuth.getCustomer();

    console.log('Logged-in Customer:', customer);

    if (!customer) {
      this.isLoading = false;
      this.cdr.detectChanges();
      this.router.navigate(['/customer/login']);
      return;
    }

    this.orderService.getCustomerOrders(customer.customerId).subscribe({

      next: (response) => {

        console.log('Orders API Response:', response);

        this.orders = response;
        this.isLoading = false;

        this.cdr.detectChanges();

        console.log('Loading:', this.isLoading);
        console.log('Orders Count:', this.orders.length);
      },

      error: (error) => {

        console.error('Orders API Error:', error);

        this.errorMessage = 'Unable to load your orders. Please try again.';
        this.isLoading = false;

        this.cdr.detectChanges();
      }

    });

  }

}

