import { Component, inject, OnInit } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { AuthService } from '../../../data/services/auth';
import { UserService } from '../../../data/services/user';

function onlyLettersValidator(control: AbstractControl) {
  const forbidden = /[^a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s\-]/;
  return forbidden.test(control.value ?? '') ? { invalidChars: true } : null;
}

function usernameCharsValidator(control: AbstractControl) {
  const forbidden = /[^a-zA-Z0-9._@\-]/;
  return forbidden.test(control.value ?? '') ? { invalidChars: true } : null;
}

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './profile.html',
  styleUrl: './profile.scss',
})
export class Profile implements OnInit {
  private fb          = inject(FormBuilder);
  private authService = inject(AuthService);
  private userService = inject(UserService);

  editMode       = false;
  isLoading      = false;
  showPassword   = false;
  errorMessage   = '';
  successMessage = '';

  profileForm!: FormGroup;

  get user()     { return this.authService.currentUser(); }
  get initials() {
    const u = this.user;
    if (!u) return '?';
    return ((u.name?.[0] ?? '') + (u.lastname?.[0] ?? '')).toUpperCase() || '?';
  }

  get name()     { return this.profileForm.get('name')!; }
  get lastname() { return this.profileForm.get('lastname')!; }
  get username() { return this.profileForm.get('username')!; }
  get password() { return this.profileForm.get('password')!; }

  ngOnInit() {
    const u = this.user;
    this.profileForm = this.fb.group({
      name:     [u?.name ?? '',     [Validators.required, Validators.maxLength(200), onlyLettersValidator]],
      lastname: [u?.lastname ?? '', [Validators.required, Validators.maxLength(300), onlyLettersValidator]],
      username: [u?.username ?? '', [Validators.required, Validators.maxLength(100), usernameCharsValidator]],
      password: ['',                [Validators.minLength(8)]],
    });
    this.profileForm.disable();
  }

  enableEdit() {
    this.editMode = true;
    this.profileForm.enable();
    this.errorMessage   = '';
    this.successMessage = '';
  }

  cancelEdit() {
    this.editMode = false;
    this.showPassword = false;
    this.errorMessage = '';
    const u = this.user;
    this.profileForm.patchValue({
      name: u?.name, lastname: u?.lastname, username: u?.username, password: ''
    });
    this.profileForm.disable();
    this.profileForm.markAsPristine();
  }

  togglePassword() { this.showPassword = !this.showPassword; }

  onSubmit() {
    if (this.profileForm.invalid || !this.user) return;

    this.isLoading      = true;
    this.errorMessage   = '';
    this.successMessage = '';

    const payload = { ...this.profileForm.value };
    if (!payload.password) delete payload.password;

    this.userService.updateUser(this.user.id!, payload).subscribe({
      next: () => {
        this.isLoading      = false;
        this.successMessage = 'Perfil actualizado correctamente.';
        this.editMode       = false;
        this.showPassword   = false;
        this.profileForm.disable();
        // Si tu AuthService tiene método para refrescar el usuario actual, llámalo aquí
        // this.authService.refreshCurrentUser();
      },
      error: (err) => {
        this.isLoading    = false;
        this.errorMessage = err?.error?.message ?? 'No se pudo actualizar el perfil.';
      },
    });
  }
}
