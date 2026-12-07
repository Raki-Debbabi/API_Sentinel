import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, catchError, map, of, tap } from 'rxjs';
import { API_BASE } from './api.config';
import { User } from './models';

export interface SignupPayload {
  username: string;
  email: string;
  password: string;
}
export interface LoginPayload {
  email: string;
  password: string;
}
interface UserResponse {
  user: User;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly _user = signal<User | null>(null);

  /** The logged-in user, or null. */
  readonly user = this._user.asReadonly();

  signup(payload: SignupPayload): Observable<UserResponse> {
    return this.http
      .post<UserResponse>(`${API_BASE}/auth/signup`, payload)
      .pipe(tap((res) => this._user.set(res.user)));
  }

  login(payload: LoginPayload): Observable<UserResponse> {
    return this.http
      .post<UserResponse>(`${API_BASE}/auth/login`, payload)
      .pipe(tap((res) => this._user.set(res.user)));
  }

  /** Always emits once and never errors; the local user is cleared before it emits. */
  logout(): Observable<void> {
    return this.http.post(`${API_BASE}/auth/logout`, {}).pipe(
      map(() => undefined),
      catchError(() => of(undefined)),
      tap(() => this._user.set(null))
    );
  }

  /**
   * The JWT lives in an httpOnly cookie, so the browser cannot read its expiry.
   * We ask the server (GET /auth/me): it answers 200 only for a valid, unexpired token.
   */
  restoreSession(): Observable<boolean> {
    if (this._user()) return of(true);
    return this.http.get<UserResponse>(`${API_BASE}/auth/me`).pipe(
      tap((res) => this._user.set(res.user)),
      map(() => true),
      catchError(() => of(false))
    );
  }

  clearUser(): void {
    this._user.set(null);
  }
}
