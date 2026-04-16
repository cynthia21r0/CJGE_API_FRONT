import {
  Component,
  EventEmitter,
  inject,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
} from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { UserService } from '../../../data/services/user';
import { User } from '../../../data/interfaces/user.interface';

/** Solo letras y espacios — sin números ni símbolos */
function onlyLettersValidator(control: AbstractControl) {
  const forbidden = /[^a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s\-]/;
  return forbidden.test(control.value ?? '') ? { invalidChars: true } : null;
}

/** Solo letras, números, puntos, guiones y @ */
function usernameCharsValidator(control: AbstractControl) {
  const forbidden = /[^a-zA-Z0-9._@\-]/;
  return forbidden.test(control.value ?? '') ? { invalidChars: true } : null;
}

@Component({
  selector: 'app-user-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './user-form.html',
  styleUrl: './user-form.scss',
})
export class UserForm implements OnInit, OnChanges {
  private fb = inject(FormBuilder);
  private userService = inject(UserService);

  @Input() user: User | null = null;
  @Input() isOpen = false;

  @Output() userSaved = new EventEmitter<void>();
  @Output() closed = new EventEmitter<void>();

  userForm!: FormGroup;
  isLoading = false;
  errorMessage = '';
  showPassword = false;

  get isEditMode() {
    return !!this.user;
  }
  get name() {
    return this.userForm.get('name')!;
  }
  get lastname() {
    return this.userForm.get('lastname')!;
  }
  get username() {
    return this.userForm.get('username')!;
  }
  get password() {
    return this.userForm.get('password')!;
  }

  ngOnInit() {
    this.buildForm();
  }

  ngOnChanges(changes: SimpleChanges) {
    if (!this.userForm) return;

    if (changes['isOpen'] || changes['user']) {
      if (this.isOpen && this.user) {
        // Editar: precarga datos (sin contraseña)
        this.userForm.patchValue({
          name: this.user.name,
          lastname: this.user.lastname,
          username: this.user.username,
        });
        // En edición la contraseña no es obligatoria
        this.password.clearValidators();
        this.password.updateValueAndValidity();
      } else if (this.isOpen && !this.user) {
        this.userForm.reset();
        // En creación la contraseña sí es obligatoria
        this.password.setValidators([Validators.required, Validators.minLength(8)]);
        this.password.updateValueAndValidity();
      }
      this.errorMessage = '';
      this.showPassword = false;
    }
  }

  buildForm() {
    this.userForm = this.fb.group({
      name: ['', [Validators.required, Validators.maxLength(200), onlyLettersValidator]],
      lastname: ['', [Validators.required, Validators.maxLength(300), onlyLettersValidator]],
      username: ['', [Validators.required, Validators.maxLength(100), usernameCharsValidator]],
      password: ['', [Validators.required, Validators.minLength(8)]],
    });
  }

  close() {
    this.closed.emit();
  }

  onBackdropClick(event: MouseEvent) {
    if ((event.target as HTMLElement).classList.contains('modal-backdrop')) this.close();
  }

  togglePassword() {
    this.showPassword = !this.showPassword;
  }

  onSubmit() {
    if (this.userForm.invalid) return;

    this.isLoading = true;
    this.errorMessage = '';

    // En edición ignoramos la contraseña si está vacía
    const payload = { ...this.userForm.value };
    if (this.isEditMode && !payload.password) delete payload.password;

    const request$ = this.isEditMode
      ? this.userService.updateUser(this.user!.id!, payload)
      : this.userService.createUser(payload);

    request$.subscribe({
      next: () => {
        this.isLoading = false;
        this.userSaved.emit();
        this.close();
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMessage =
          err?.error?.message ??
          (this.isEditMode
            ? 'No se pudo actualizar el usuario.'
            : 'No se pudo crear el usuario. El nombre de usuario puede estar en uso.');
      },
    });
  }
}
