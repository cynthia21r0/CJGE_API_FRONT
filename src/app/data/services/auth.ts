import { inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap, catchError, of } from 'rxjs';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';
import { User } from '../interfaces/user.interface';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly API_URL = `${environment.apiUrl}/auth`;

  currentUser = signal<User | null>(null);

  login(credentials: any): Observable<any> {
    return this.http.post<any>(`${this.API_URL}/login`, credentials).pipe(
      tap((response) => {
        if (response && response.access_token) {
          localStorage.setItem('user_hash', response.access_token);
          console.log('Access Token guardado para las peticiones');

          // Opcional: Obtener los datos del usuario automáticamente al loguearse
          this.getProfile().subscribe();
        }
      }),
    );
  }

  getProfile(): Observable<User> {
    return this.http.get<User>(`${this.API_URL}/me`).pipe(
      tap((user) => {
        this.currentUser.set(user);
        // Guardamos el ID por si otros componentes (como TaskForm) lo necesitan
        if (user.id) localStorage.setItem('user_id', user.id.toString());
      })
    );
  }

  refreshToken(): Observable<any> {
    return this.http.post<any>(`${this.API_URL}/refresh`, {}).pipe(
      tap((response) => {
        if (response && response.access_token) {
          localStorage.setItem('user_hash', response.access_token);
          console.log('Token refrescado con éxito');
        }
      })
    );
  }

  isAuthenticated(): boolean {
    const hasToken = !!localStorage.getItem('user_hash');
    console.log('¿Está autenticado?:', hasToken);
    return hasToken;
  }

  logout(): void {
    // 1. Petición al backend para que limpie el hash en Prisma (tu endpoint /logout)
    this.http.post(`${this.API_URL}/logout`, {}).pipe(
      catchError(() => of(null)) // Si falla el backend, seguimos limpiando el frontend
    ).subscribe(() => {
      // 2. Limpieza local (Frontend)
      localStorage.removeItem('user_hash');
      localStorage.removeItem('user_id');
      this.currentUser.set(null);
      this.router.navigate(['/login']);
    });
  }
}
