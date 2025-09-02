// payment.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface TransferRequest {
  fromAccountNumber: string;  // account from which money is sent
  toAccountNumber: string;    // account to which money is sent
  amount: number;             // amount to transfer
  transferType: 'INTERNAL' | 'EXTERNAL'; // type of transfer
}

@Injectable({
  providedIn: 'root'
})
export class PaymentService {
  private baseUrl = 'http://localhost:8765/payments';

  constructor(private http: HttpClient) {}

  /**
   * Send money from one account to another
   * @param request TransferRequest object
   */
  transferMoney(request: TransferRequest): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/transfer`, request);
  }

  /**
   * Optional: Get transaction history for an account
   */
  getTransactions(accountNumber: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/transactions/${accountNumber}`);
  }
}
