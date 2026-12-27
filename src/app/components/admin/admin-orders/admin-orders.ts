
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-admin-orders',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin-orders.html',
  styleUrl: './admin-orders.css'
})
export class AdminOrders implements OnInit {

  private apiUrl = 'http://localhost:8080/api/orders/admin';
  private orderApiUrl = 'http://localhost:8080/api/orders';

  orders: any[] = [];

  loading = false;
  errorMessage = '';
  successMessage = '';

  updatingOrderId: number | null = null;
  cancellingOrderId: number | null = null;

  readonly orderStatuses = [
    'PLACED',
    'PROCESSING',
    'SHIPPED',
    'DELIVERED',
    'CANCELLED'
  ];

  constructor(
    private http: HttpClient,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadOrders();
  }

  // LOAD ALL ORDERS
  loadOrders(): void {

    this.loading = true;
    this.errorMessage = '';

    this.http.get<any[]>(this.apiUrl).subscribe({

      next: (data) => {
        console.log('ADMIN ORDERS API DATA:', data);

        this.orders = data || [];
        this.loading = false;

        this.cdr.detectChanges();
      },

      error: (error) => {
        console.error('Orders loading error:', error);

        this.errorMessage = 'Unable to load orders. Please try again.';
        this.loading = false;

        this.cdr.detectChanges();
      }

    });
  }

  // UPDATE ORDER STATUS
  updateOrderStatus(order: any, status: string): void {

    if (!status || status === order.orderStatus) {
      return;
    }

    this.successMessage = '';
    this.errorMessage = '';
    this.updatingOrderId = order.orderId;

    this.http.put<any>(
      `${this.orderApiUrl}/${order.orderId}/status`,
      { status: status }
    ).subscribe({

      next: (response) => {

        this.successMessage =
          response.message || 'Order status updated successfully.';

        this.updatingOrderId = null;
        this.loadOrders();

        this.cdr.detectChanges();
      },

      error: (error) => {

        console.error('Status update error:', error);

        this.errorMessage =
          error.error?.message || 'Unable to update order status.';

        this.updatingOrderId = null;
        this.loadOrders();

        this.cdr.detectChanges();
      }

    });
  }

  // CANCEL ORDER
  cancelOrder(order: any): void {

    if (order.orderStatus === 'CANCELLED'
        || order.orderStatus === 'DELIVERED'
        || order.orderStatus === 'SHIPPED') {
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to cancel Order #${order.orderId}?`
    );

    if (!confirmed) {
      return;
    }

    this.successMessage = '';
    this.errorMessage = '';
    this.cancellingOrderId = order.orderId;

    this.http.put<any>(
      `${this.orderApiUrl}/${order.orderId}/cancel`,
      {}
    ).subscribe({

      next: (response) => {

        this.successMessage =
          response.message || 'Order cancelled successfully.';

        this.cancellingOrderId = null;
        this.loadOrders();

        this.cdr.detectChanges();
      },

      error: (error) => {

        console.error('Cancel order error:', error);

        this.errorMessage =
          error.error?.message || 'Unable to cancel order.';

        this.cancellingOrderId = null;
        this.loadOrders();

        this.cdr.detectChanges();
      }

    });
  }

  // CHECK IF ORDER CAN BE CANCELLED
  canCancelOrder(order: any): boolean {

    return order.orderStatus !== 'CANCELLED'
      && order.orderStatus !== 'DELIVERED'
      && order.orderStatus !== 'SHIPPED';
  }

  // CHECK IF ORDER STATUS CAN BE UPDATED
  canUpdateStatus(order: any): boolean {

    return order.orderStatus !== 'CANCELLED'
      && order.orderStatus !== 'DELIVERED';
  }

  // TOTAL ORDERS
  get totalOrders(): number {
    return this.orders.length;
  }

  // TOTAL REVENUE FROM PAID ORDERS
  get totalRevenue(): number {
    return this.orders
      .filter(order => order.paymentStatus === 'PAID')
      .reduce(
        (total, order) => total + Number(order.totalAmount || 0),
        0
      );
  }

  // TOTAL PENDING ORDERS
  get pendingOrders(): number {
    return this.orders.filter(
      order => order.paymentStatus === 'PENDING'
    ).length;
  }

  // REFRESH ORDERS
  refreshOrders(): void {
    this.successMessage = '';
    this.errorMessage = '';
    this.loadOrders();
  }

}


