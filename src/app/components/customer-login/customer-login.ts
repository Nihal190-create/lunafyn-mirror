
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { CustomerAuth } from '../../services/customer-auth';

@Component({
  selector: 'app-customer-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './customer-login.html',
  styleUrl: './customer-login.css'
})
export class CustomerLogin {

  email = '';
  password = '';

  loading = false;
  errorMessage = '';
  successMessage = '';

  constructor(
    private authService: CustomerAuth,
    private router: Router
  ) {}

  login(): void {

    this.errorMessage = '';
    this.successMessage = '';

    if (!this.email.trim() || !this.password) {
      this.errorMessage = 'Please enter email and password.';
      return;
    }

    this.loading = true;

    this.authService.login(this.email.trim(), this.password).subscribe({

      next: (response) => {
        this.loading = false;
        this.successMessage = response.message || 'Login successful!';

        this.router.navigate(['/my-orders']);
      },

      error: (error) => {
        this.loading = false;

        this.errorMessage =
          error.error?.message || 'Invalid email or password.';
      }

    });
  }
}
