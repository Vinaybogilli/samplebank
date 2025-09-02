// account.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Account {
  id?: number;
  Name: string;
  accountNumber?: string;
  userName: string;
  pin: string;
  balance?: number;
  loan?: number;
  accountType: string;
  customerId: number;
}

@Injectable({
  providedIn: 'root'
})
export class AccountService {
  private baseUrl = 'http://localhost:8765/api/bank';

  constructor(private http: HttpClient) {}

  createAccount(account: Account): Observable<Account> {
    return this.http.post<Account>(`${this.baseUrl}/create`, account);
  }

  getAccountByCustomer(customerId: number): Observable<Account> {
    return this.http.get<Account>(`${this.baseUrl}/getbycustomer/${customerId}`);
  }
}
