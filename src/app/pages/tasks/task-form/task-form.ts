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
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { TaskService } from '../../../data/services/task';
import { AuthService } from '../../../data/services/auth';
import { Task } from '../../../data/interfaces/task.interface';

@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './task-form.html',
  styleUrl: './task-form.scss',
})
export class TaskForm implements OnInit, OnChanges {
  private fb          = inject(FormBuilder);
  private taskService = inject(TaskService);
  private authService = inject(AuthService);

  @Input() task: Task | null = null;
  @Input() isOpen = false;

  @Output() taskSaved = new EventEmitter<void>();
  @Output() closed    = new EventEmitter<void>();

  taskForm!: FormGroup;
  isLoading    = false;
  errorMessage = '';

  get isEditMode()  { return !!this.task; }
  get name()        { return this.taskForm.get('name')!; }
  get description() { return this.taskForm.get('description')!; }

  ngOnInit() {
    this.taskForm = this.fb.group({
      name:        ['', [Validators.required, Validators.maxLength(150)]],
      description: ['', [Validators.required, Validators.maxLength(200)]],
      priority:    [false],
      user_id:     [this.authService.currentUser()?.id, Validators.required],
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    if (!this.taskForm) return;

    if (changes['isOpen'] || changes['task']) {
      if (this.isOpen && this.task) {
        this.taskForm.patchValue({
          name:        this.task.name,
          description: this.task.description,
          priority:    this.task.priority,
          user_id:     this.task.user_id,
        });
      } else if (this.isOpen && !this.task) {
        this.taskForm.reset({
          priority: false,
          user_id:  this.authService.currentUser()?.id,
        });
      }
      this.errorMessage = '';
    }
  }

  close() { this.closed.emit(); }

  onBackdropClick(event: MouseEvent) {
    if ((event.target as HTMLElement).classList.contains('modal-backdrop')) this.close();
  }

  onSubmit() {
    if (this.taskForm.invalid) return;

    this.isLoading    = true;
    this.errorMessage = '';

    const request$ = this.isEditMode
      ? this.taskService.updateTask(this.task!.id!, this.taskForm.value)
      : this.taskService.createTask(this.taskForm.value);

    request$.subscribe({
      next: () => {
        this.isLoading = false;
        this.taskSaved.emit();
        this.close();
      },
      error: () => {
        this.isLoading    = false;
        this.errorMessage = this.isEditMode
          ? 'No se pudo actualizar la tarea.'
          : 'No se pudo crear la tarea.';
      },
    });
  }
}
