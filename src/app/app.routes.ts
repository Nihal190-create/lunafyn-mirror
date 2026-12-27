
import { Routes } from '@angular/router';

import { Home } from './components/home/home';
import { Products } from './components/products/products';
import { CartComponent } from './components/cart/cart';
import { Checkout } from './components/checkout/checkout';
import { OrderSuccess } from './components/order-success/order-success';
import { MyOrders } from './components/my-orders/my-orders';

import { AdminDashboard } from './components/admin/admin-dashboard/admin-dashboard';
import { AdminLogin } from './components/admin/admin-login/admin-login';
import { AdminProducts } from './components/admin/admin-products/admin-products';
import { AdminOrders } from './components/admin/admin-orders/admin-orders';

import { CustomerRegister } from './components/customer-register/customer-register';
import { CustomerLogin } from './components/customer-login/customer-login';
import { CustomerProfile } from './components/customer-profile/customer-profile';

export const routes: Routes = [

  { path: '', component: Home },

  // PRODUCTS
  { path: 'products', component: Products },

  // CUSTOMER
  { path: 'customer/register', component: CustomerRegister },
  { path: 'customer/login', component: CustomerLogin },
  { path: 'customer/profile', component: CustomerProfile },

  // ORDERS
  { path: 'my-orders', component: MyOrders },

  // CART AND CHECKOUT
  { path: 'cart', component: CartComponent },
  { path: 'checkout', component: Checkout },
  { path: 'order-success', component: OrderSuccess },

  // ADMIN
  { path: 'admin/login', component: AdminLogin },
  { path: 'admin/products', component: AdminProducts },
  { path: 'admin/orders', component: AdminOrders },
  { path: 'admin', component: AdminDashboard },

  // INVALID ROUTE
  { path: '**', redirectTo: '' }

];
