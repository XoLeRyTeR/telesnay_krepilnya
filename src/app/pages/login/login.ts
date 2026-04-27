import { Component, inject, signal,} from '@angular/core';
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { AuthService } from '../../contexts/auth';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, NzFormModule, NzInputModule, NzButtonModule, NzCardModule, NzIconModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {
  form = new FormGroup({
    login: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', [Validators.required, Validators.minLength(6)]),
  });

  passwordVisible = false;
  isLoading = signal(false);
  errorMessage = signal<string | null>(null);

  private router = inject(Router);
  private authService = inject(AuthService);

  async submit(): Promise<void> {
    if (!this.form.valid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set(null);

    const login = (this.form.controls.login.value ?? '').trim().toLowerCase();
    const password = this.form.controls.password.value ?? '';

    try {
      await this.authService.login(login, password);
      await this.router.navigate([this.authService.getDefaultRouteByRole()]);
    } catch (error) {
      this.errorMessage.set(this.authService.getAuthErrorMessage(error));
      this.form.controls.password.reset();
    } finally {
      this.isLoading.set(false);
    }
  }
}
