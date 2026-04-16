import { Component, inject, OnInit, signal } from '@angular/core';
import { Task } from '../../../data/interfaces/task.interface';
import { TaskService } from '../../../data/services/task';
import { TaskForm } from '../task-form/task-form';

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [TaskForm],
  templateUrl: './task-list.html',
  styleUrl: './task-list.scss',
})
export class TaskList implements OnInit {
  private taskService = inject(TaskService);

  tasks = signal<Task[]>([]);
  isModalOpen = false;
  selectedTask: Task | null = null;
  isDeleting: number | null = null;

  ngOnInit() {
    this.loadTasks();
  }

  loadTasks() {
    this.taskService.getTasks().subscribe({
      next: (data) => this.tasks.set(data),
      error: (err) => console.error('Error cargando tareas', err),
    });
  }

  openCreateModal() {
    this.selectedTask = null;
    this.isModalOpen = true;
  }

  openEditModal(task: Task) {
    this.selectedTask = task;
    this.isModalOpen = true;
  }

  closeModal() {
    this.isModalOpen = false;
    this.selectedTask = null;
  }

  onTaskSaved() {
    this.loadTasks();
    this.closeModal();
  }

  deleteTask(task: Task) {
    if (!confirm(`¿Eliminar la tarea "${task.name}"?`)) return;

    this.isDeleting = task.id ?? null;
    this.taskService.deleteTask(task.id!).subscribe({
      next: () => {
        this.isDeleting = null;
        this.loadTasks();
      },
      error: () => {
        this.isDeleting = null;
        alert('No se pudo eliminar la tarea.');
      },
    });
  }
}
