
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { CustomerAuth, RegisterRequest } from '../../services/customer-auth';

@Component({
  selector: 'app-customer-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './customer-register.html',
  styleUrl: './customer-register.css'
})
export class CustomerRegister {

  customer: RegisterRequest = {
    fullName: '',
    email: '',
    mobile: '',
    password: ''
  };

  confirmPassword = '';
  loading = false;
  successMessage = '';
  errorMessage = '';

  constructor(
    private authService: CustomerAuth,
    private router: Router
  ) {}

  register(): void {

    this.successMessage = '';
    this.errorMessage = '';

    if (!this.customer.fullName.trim() ||
        !this.customer.email.trim() ||
        !this.customer.mobile.trim() ||
        !this.customer.password) {
      this.errorMessage = 'Please fill all fields.';
      return;
    }

    if (!/^\S+@\S+\.\S+$/.test(this.customer.email)) {
      this.errorMessage = 'Please enter a valid email address.';
      return;
    }

    if (!/^[0-9]{10}$/.test(this.customer.mobile)) {
      this.errorMessage = 'Please enter a valid 10-digit mobile number.';
      return;
    }

    if (this.customer.password.length < 8) {
      this.errorMessage = 'Password must be at least 8 characters.';
      return;
    }

    if (this.customer.password !== this.confirmPassword) {
      this.errorMessage = 'Passwords do not match.';
      return;
    }

    this.loading = true;

    this.authService.register(this.customer).subscribe({
      next: (response) => {
        this.loading = false;
        this.successMessage = response.message || 'Registration successful!';

        setTimeout(() => {
          this.router.navigate(['/customer/login']);
        }, 1500);
      },

      error: (error) => {
        this.loading = false;
        this.errorMessage =
          error.error?.message || 'Registration failed. Please try again.';
      }
    });
  }
}
