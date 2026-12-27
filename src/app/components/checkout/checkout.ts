
import { Component, OnInit, OnDestroy } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';

import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import { Subscription } from 'rxjs';

import { Cart, Product } from '../../services/cart';
import { OrderService } from '../../services/order-service';
import { CustomerAuth } from '../../services/customer-auth';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [DecimalPipe, RouterLink, ReactiveFormsModule],
  templateUrl: './checkout.html',
  styleUrl: './checkout.css'
})
export class Checkout implements OnInit, OnDestroy {

  cartItems: Product[] = [];
  private subscription?: Subscription;

  checkoutForm: FormGroup;

  isSubmitting = false;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    public cartService: Cart,
    private orderService: OrderService,
    private customerAuth: CustomerAuth
  ) {

    this.checkoutForm = this.fb.group({

      fullName: ['', Validators.required],

      email: ['', [
        Validators.required,
        Validators.email
      ]],

      mobile: ['', [
        Validators.required,
        Validators.pattern(/^[6-9]\d{9}$/)
      ]],

      address: ['', Validators.required],

      city: ['', Validators.required],

      pincode: ['', [
        Validators.required,
        Validators.pattern(/^\d{6}$/)
      ]]

    });

  }

  ngOnInit(): void {

    this.subscription = this.cartService.cartItems$.subscribe(items => {
      this.cartItems = items;
    });

  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }

  get subtotal(): number {
    return this.cartService.getTotal();
  }

  get grandTotal(): number {
    return this.subtotal;
  }

  onSubmit(): void {

    if (this.checkoutForm.invalid) {
      this.checkoutForm.markAllAsTouched();
      alert('Please fill all required details correctly.');
      return;
    }

    if (this.cartItems.length === 0) {
      alert('Your cart is empty!');
      return;
    }

    const customer = this.customerAuth.getCustomer();

    if (!customer) {
      alert('Please login before placing your order.');
      this.router.navigate(['/customer/login']);
      return;
    }

    if (this.isSubmitting) {
      return;
    }

    const formData = this.checkoutForm.value;

    const orderData = {

      customerId: customer.customerId,

      address: formData.address,

      city: formData.city,

      pincode: formData.pincode,

      items: this.cartItems.map(item => ({
        id: item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity
      }))

    };

    this.isSubmitting = true;

    this.orderService.createOrder(orderData).subscribe({

      next: (response) => {

        const order = {
          orderId: response.orderId,
          customer: formData,
          items: this.cartItems.map(item => ({ ...item })),
          total: response.totalAmount
        };

        this.cartService.clearCart();

        this.isSubmitting = false;

        this.router.navigate(['/order-success'], {
          state: { order: order }
        });

      },

      error: (error) => {

        this.isSubmitting = false;

        console.error('Order Error:', error);

        alert(
          error.error?.message ||
          'Order could not be placed. Please try again.'
        );

      }

    });

  }

}
