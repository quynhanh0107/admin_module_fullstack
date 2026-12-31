import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs';
import { environment } from '../environments/environment';

interface AccessToken { token_ngan_han: string }
interface Session extends AccessToken {
  refreshToken: string;
  username: string;
  actions: string[];
  userId: string;
}

@Injectable({ providedIn: 'root' })
export class Auth {
  private http = inject(HttpClient);
  private baseApi = `${environment.apiUrl}/auth`;

  login(credentials: {username: string; password: string}) {
    return this.http.post<Session>(`${this.baseApi}/login`, credentials).pipe(
      tap(session => {
        if (!session.token_ngan_han || !session.refreshToken || !session.username ||
            !session.userId || !Array.isArray(session.actions)) {
          throw new Error('Incomplete session');
        }
        localStorage.setItem('token_ngan_han', session.token_ngan_han);
        localStorage.setItem('refreshToken', session.refreshToken);
        localStorage.setItem('username', session.username);
        localStorage.setItem('actions', JSON.stringify(session.actions));
        localStorage.setItem('userId', session.userId);
      })
    );
  }

  refreshToken() {
    const refreshToken = this.getRefreshToken();
    return this.http.post<AccessToken>(`${this.baseApi}/refresh`, {refreshToken}).pipe(
      tap(response => {
        if (!response.token_ngan_han || !refreshToken || refreshToken !== this.getRefreshToken()) {
          throw new Error('Inactive session');
        }
        localStorage.setItem('token_ngan_han', response.token_ngan_han);
      })
    );
  }

  logout() {
    const refreshToken = this.getRefreshToken();
    this.removeToken();
    if (refreshToken) {
      this.http.post(`${this.baseApi}/logout`, {refreshToken}).subscribe({
        error: () => console.warn('Could not revoke the remote session.')
      });
    }
  }

  getAccessToken() { return localStorage.getItem('token_ngan_han'); }
  getRefreshToken() { return localStorage.getItem('refreshToken'); }

  removeToken() {
    for (const key of ['token_ngan_han', 'refreshToken', 'username', 'actions', 'userId']) {
      localStorage.removeItem(key);
    }
  }
}
