
import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { Subscription, finalize } from 'rxjs';
import { CustomerAuth, Customer } from '../../services/customer-auth';

@Component({
  selector: 'app-customer-profile',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './customer-profile.html',
  styleUrl: './customer-profile.css'
})
export class CustomerProfile implements OnInit, OnDestroy {

  customer: Customer | null = null;

  editMode = false;
  fullName = '';
  mobile = '';

  successMessage = '';
  errorMessage = '';
  loading = false;

  private customerSubscription?: Subscription;

  constructor(
    private authService: CustomerAuth,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.customerSubscription = this.authService.customer$.subscribe(
      customer => {
        this.customer = customer;
      }
    );
  }

  ngOnDestroy(): void {
    this.customerSubscription?.unsubscribe();
  }

  editProfile(): void {
    if (!this.customer) return;

    this.fullName = this.customer.name;
    this.mobile = this.customer.mobile;

    this.successMessage = '';
    this.errorMessage = '';
    this.editMode = true;
  }

  cancelEdit(): void {
    this.editMode = false;
    this.errorMessage = '';
    this.successMessage = '';
  }

  saveProfile(): void {

    this.errorMessage = '';
    this.successMessage = '';

    if (!this.customer) return;

    const updatedName = this.fullName.trim();
    const updatedMobile = this.mobile.trim();

    if (!updatedName || !updatedMobile) {
      this.errorMessage = 'Please fill all required fields.';
      return;
    }

    if (!/^[0-9]{10,15}$/.test(updatedMobile)) {
      this.errorMessage = 'Please enter a valid mobile number.';
      return;
    }

    this.loading = true;

    this.authService.updateProfile(
      this.customer.customerId,
      {
        fullName: updatedName,
        mobile: updatedMobile
      }
    ).pipe(
      finalize(() => {
        this.loading = false;
      })
    ).subscribe({

      next: (response) => {
        this.customer = {
          customerId: response.customerId,
          name: response.name,
          email: response.email,
          mobile: response.mobile
        };

        this.editMode = false;
        this.successMessage = response.message;
      },

      error: (error) => {
        console.error('Profile Update Error:', error);

        this.errorMessage =
          error.error?.message || 'Unable to update profile.';
      }

    });
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/customer/login']);
  }

}
