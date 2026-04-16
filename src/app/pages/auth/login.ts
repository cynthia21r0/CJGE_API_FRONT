import { Component, inject } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../data/services/auth';

/** Solo letras, números, puntos, guiones y @ — sin corchetes, llaves, paréntesis, etc. */
function usernameCharsValidator(control: AbstractControl) {
  const forbidden = /[^a-zA-Z0-9._@\-]/;
  return forbidden.test(control.value ?? '') ? { invalidChars: true } : null;
}

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  private fb          = inject(FormBuilder);
  private authService = inject(AuthService);
  private router      = inject(Router);

  isLoading    = false;
  errorMessage = '';
  showPassword = false;

  loginForm: FormGroup = this.fb.group({
    username: ['', [Validators.required, Validators.maxLength(100), usernameCharsValidator]],
    password: ['', [Validators.required, Validators.minLength(8)]],
  });

  get username() { return this.loginForm.get('username')!; }
  get password() { return this.loginForm.get('password')!; }

  togglePassword() { this.showPassword = !this.showPassword; }

  onSubmit() {
    if (this.loginForm.invalid) return;

    this.isLoading    = true;
    this.errorMessage = '';

    this.authService.login(this.loginForm.value).subscribe({
      next: () => {
        this.isLoading = false;
        this.router.navigate(['/tasks']);
      },
      error: () => {
        this.isLoading    = false;
        this.errorMessage = 'Credenciales incorrectas. Verifica tu usuario y contraseña.';
      },
    });
  }
}
