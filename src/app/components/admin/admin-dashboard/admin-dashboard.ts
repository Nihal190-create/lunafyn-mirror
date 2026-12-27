
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { HttpClient } from '@angular/common/http';

interface DashboardCustomer {
  id: number;
  name: string;
  email: string;
}

interface DashboardItem {
  productName: string;
  quantity: number;
  price: number;
}

interface RecentOrder {
  orderId: number;
  customer: DashboardCustomer;
  totalAmount: number;
  orderStatus: string;
  paymentStatus: string;
  createdAt: string;
  items: DashboardItem[];
}

interface AdminDashboardData {
  totalRevenue: number;
  totalOrders: number;
  totalProducts: number;
  totalCustomers: number;
  recentOrders: RecentOrder[];
}

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './admin-dashboard.html',
  styleUrl: './admin-dashboard.css'
})
export class AdminDashboard implements OnInit {

  dashboard: AdminDashboardData | null = null;
  loading = false;
  errorMessage = '';

  private apiUrl = 'http://localhost:8080/api/admin/dashboard';

  constructor(
    private http: HttpClient,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadDashboard();
  }

  loadDashboard(): void {
    this.loading = true;
    this.errorMessage = '';
    this.cdr.detectChanges();

    this.http.get<AdminDashboardData>(this.apiUrl).subscribe({

      next: (data) => {
        this.dashboard = data;
        this.loading = false;

        console.log('Dashboard data:', data);

        this.cdr.detectChanges();
      },

      error: (error) => {
        console.error('Dashboard API Error:', error);
        this.errorMessage = 'Unable to load dashboard data. Please try again.';
        this.loading = false;

        this.cdr.detectChanges();
      }
    });
  }
}
