import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { CustomerserviceService, Customer } from '../../../services/customerservice.service';
import { MaterialModule } from '../../../../material.module';
import { AuthService } from '../../../../auth/services/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MaterialModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {

  customerForm: FormGroup;
  customerExists = false;

  accountTypes = ['SAVINGS', 'CURRENT', 'FIXED'];
  kycStatuses = ['VERIFIED', 'PENDING', 'REJECTED'];

  constructor(
    private fb: FormBuilder,
    private customerService: CustomerserviceService,
    private authService: AuthService,
    private snackbar: MatSnackBar
  ) {
    this.customerForm = this.fb.group({
      id: [null],
      name: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      age: ['', [Validators.required, Validators.min(18)]],
      accountType: ['', Validators.required],
      phoneNumber: ['', [Validators.required, Validators.pattern(/^[6-9][0-9]{9}$/)]],
      address: ['', [Validators.required]],
      aadharNumber: ['', [Validators.required, Validators.pattern(/^[0-9]{12}$/)]],
      panNumber: ['', [Validators.required]],
      kyc: ['VERIFIED']
    });
  }

  ngOnInit(): void {
    const email = this.authService.email;
    if (email) {
      this.customerForm.get('email')?.setValue(email);
      this.fetchCustomerByEmail(email);
    }
  }

  fetchCustomerByEmail(email: string) {
    this.customerService.getCustomerByEmail(email).subscribe({
      next: (res: Customer | null) => {
        if (res) {
          this.customerForm.patchValue(res);
          this.customerExists = true;
          if (typeof localStorage !== 'undefined') {
            localStorage.setItem('customerId', res.id?.toString() || '');
          }
        } else {
          this.customerExists = false;
          this.snackbar.open('No customer found. Please add your details.', 'Close', { duration: 3000 });
        }
      },
      error: (err: any) => {
        if (err.status === 404) {
          this.customerExists = false;
          this.snackbar.open('Customer not found. Add your details.', 'Close', { duration: 3000 });
        } else {
          console.error(err);
          this.snackbar.open('Failed to fetch customer details', 'Close', { duration: 3000 });
        }
      }
    });
  }

  saveCustomer() {
    if (this.customerForm.invalid) {
      this.snackbar.open('Please fill all fields correctly', 'Close', { duration: 3000 });
      return;
    }

    const customerData = this.customerForm.value;

    if (this.customerExists) {
      const customerId = typeof localStorage !== 'undefined' ? localStorage.getItem('customerId') : null;
      if (!customerId) return;

      this.customerService.updateCustomer(customerId, customerData).subscribe({
        next: () => this.snackbar.open('Customer updated successfully!', 'Close', { duration: 3000 }),
        error: (err: any) => {
          console.error(err);
          this.snackbar.open('Failed to update customer', 'Close', { duration: 3000 });
        }
      });
    } else {
      this.customerService.addCustomer(customerData).subscribe({
        next: (res: Customer) => {
          this.snackbar.open('Customer added successfully!', 'Close', { duration: 3000 });
          this.customerExists = true;
          if (typeof localStorage !== 'undefined') {
            localStorage.setItem('customerId', res.id?.toString() || '');
          }
        },
        error: (err: any) => {
          console.error(err);
          this.snackbar.open('Failed to add customer', 'Close', { duration: 3000 });
        }
      });
    }
  }

}
