import { Component, inject, OnInit, signal } from '@angular/core';
import { User } from '../../../data/interfaces/user.interface';
import { UserService } from '../../../data/services/user';
import { UserForm } from '../user-form/user-form';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [UserForm],
  templateUrl: './user-list.html',
  styleUrl: './user-list.scss',
})
export class UserList implements OnInit {
  private userService = inject(UserService);

  users = signal<User[]>([]);
  isModalOpen  = false;
  selectedUser: User | null = null;
  isDeleting: number | null = null;

  ngOnInit() { this.loadUsers(); }

  loadUsers() {
    this.userService.getUsers().subscribe({
      next: (data) => this.users.set(data),
      error: (err)  => console.error('Error cargando usuarios', err),
    });
  }

  openCreateModal() {
    this.selectedUser = null;
    this.isModalOpen  = true;
  }

  openEditModal(user: User) {
    this.selectedUser = user;
    this.isModalOpen  = true;
  }

  closeModal() {
    this.isModalOpen  = false;
    this.selectedUser = null;
  }

  onUserSaved() {
    this.loadUsers();
    this.closeModal();
  }

  deleteUser(user: User) {
    if (!confirm(`¿Eliminar al usuario "${user.username}"?`)) return;

    this.isDeleting = user.id ?? null;
    this.userService.deleteUser(user.id!).subscribe({
      next:  () => { this.isDeleting = null; this.loadUsers(); },
      error: () => { this.isDeleting = null; alert('No se pudo eliminar el usuario.'); },
    });
  }
}
