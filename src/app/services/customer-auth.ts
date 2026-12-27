
import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { isPlatformBrowser } from '@angular/common';
import { BehaviorSubject, Observable, tap } from 'rxjs';

export interface Customer {
  customerId: number;
  name: string;
  email: string;
  mobile: string;
}

export interface AuthResponse extends Customer {
  message: string;
}

export interface RegisterRequest {
  fullName: string;
  email: string;
  mobile: string;
  password: string;
}

@Injectable({
  providedIn: 'root'
})
export class CustomerAuth {

  private apiUrl = 'http://localhost:8080/api/customers';

  private customerSubject = new BehaviorSubject<Customer | null>(null);

  customer$ = this.customerSubject.asObservable();

  constructor(
    private http: HttpClient,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    if (isPlatformBrowser(this.platformId)) {
      const savedCustomer = sessionStorage.getItem('lunafynCustomer');

      if (savedCustomer) {
        try {
          this.customerSubject.next(JSON.parse(savedCustomer));
        } catch {
          sessionStorage.removeItem('lunafynCustomer');
        }
      }
    }
  }

  register(data: RegisterRequest): Observable<any> {
    return this.http.post(
      `${this.apiUrl}/register`,
      data
    );
  }

  login(email: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(
      `${this.apiUrl}/login`,
      { email, password }
    ).pipe(
      tap(response => {
        if (isPlatformBrowser(this.platformId)) {
          const customer: Customer = {
            customerId: response.customerId,
            name: response.name,
            email: response.email,
            mobile: response.mobile
          };

          sessionStorage.setItem(
            'lunafynCustomer',
            JSON.stringify(customer)
          );

          this.customerSubject.next(customer);
        }
      })
    );
  }

  // UPDATE CUSTOMER PROFILE

  updateProfile(
    customerId: number,
    data: { fullName: string; mobile: string }
  ): Observable<any> {

    return this.http.put<any>(
      `${this.apiUrl}/${customerId}`,
      data
    ).pipe(
      tap(response => {

        if (isPlatformBrowser(this.platformId)) {

          const updatedCustomer: Customer = {
            customerId: response.customerId,
            name: response.name,
            email: response.email,
            mobile: response.mobile
          };

          sessionStorage.setItem(
            'lunafynCustomer',
            JSON.stringify(updatedCustomer)
          );

          this.customerSubject.next(updatedCustomer);
        }

      })
    );
  }

  getCustomer(): Customer | null {
    return this.customerSubject.value;
  }

  logout(): void {
    if (isPlatformBrowser(this.platformId)) {
      sessionStorage.removeItem('lunafynCustomer');
    }

    this.customerSubject.next(null);
  }
}
