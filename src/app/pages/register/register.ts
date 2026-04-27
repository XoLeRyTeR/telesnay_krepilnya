import { Component, inject, signal } from '@angular/core';
import { ReactiveFormsModule, FormGroup, FormControl, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzGridModule } from 'ng-zorro-antd/grid';
import { AuthService } from '../../contexts/auth';

function passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
  const password = control.get('password')?.value;
  const confirm = control.get('confirmPassword')?.value;
  return password && confirm && password !== confirm ? { passwordMismatch: true } : null;
}

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, NzFormModule, NzInputModule, NzButtonModule, NzCardModule, NzIconModule, NzGridModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.css',
})
export class Register {
  passwordVisible = false;
  confirmPasswordVisible = false;
  isLoading = signal(false);
  errorMessage = signal<string | null>(null);

  private router = inject(Router);
  private authService = inject(AuthService);

  form = new FormGroup({
    firstName: new FormControl('', [Validators.required]),
    lastName: new FormControl('', [Validators.required]),
    login: new FormControl('', [Validators.required, Validators.email]),
    phone: new FormControl('', [Validators.required, Validators.pattern(/^\+?[0-9]{10,15}$/)]),
    password: new FormControl('', [Validators.required, Validators.minLength(6)]),
    confirmPassword: new FormControl('', [Validators.required]),
  }, { validators: passwordMatchValidator });
  
  async submit(): Promise<void> {
    if (!this.form.valid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set(null);

    const firstName = (this.form.controls.firstName.value ?? '').trim();
    const lastName = (this.form.controls.lastName.value ?? '').trim();
    const login = (this.form.controls.login.value ?? '').trim().toLowerCase();
    const phone = (this.form.controls.phone.value ?? '').trim();
    const password = this.form.controls.password.value ?? '';

    try {
      await this.authService.register({
        first_name: firstName,
        last_name: lastName,
        login,
        phone,
        password,
      });
      await this.router.navigate([this.authService.getDefaultRouteByRole()]);
    } catch (error) {
      this.errorMessage.set(this.authService.getAuthErrorMessage(error));
    } finally {
      this.isLoading.set(false);
    }
  }
}
