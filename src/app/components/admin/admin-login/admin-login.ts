
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  selector: 'app-admin-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-login.html',
  styleUrl: './admin-login.css'
})
export class AdminLogin {

  email: string = '';
  password: string = '';

  showPassword: boolean = false;
  rememberMe: boolean = false;

  errorMessage: string = '';

  constructor(private router: Router) {}

  login() {

    this.errorMessage = '';

    if (!this.email || !this.password) {
      this.errorMessage = 'Please enter email and password.';
      return;
    }

    // Temporary demo login credentials
    if (
      this.email === 'admin@lunafyn.com' &&
      this.password === 'Admin@123'
    ) {
      sessionStorage.setItem('adminLoggedIn', 'true');

      this.router.navigate(['/admin']);
    } else {
      this.errorMessage = 'Invalid email or password!';
    }
  }

  togglePassword() {
    this.showPassword = !this.showPassword;
  }
}
