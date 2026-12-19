import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AuthService {
  // כתובת ה-API כפי שמופיעה ב-Swagger (חייב HTTPS ופורט 7178)
  private apiUrl = 'https://localhost:7178/api/Auth'; 

  constructor(private http: HttpClient) {}

  login(credentials: any): Observable<any> {
    // יצירת אובייקט שתואם בדיוק ל-LoginDto ב-C#
    const loginRequest = {
      email: credentials.email,    // ה-API ימפה את זה ל-Email
      password: credentials.password // ה-API ימפה את זה ל-Password
    };

    return this.http.post<any>(`${this.apiUrl}/login`, loginRequest).pipe(
      tap(response => {
        // שמירת הנתונים במידה וההתחברות הצליחה
        if (response && response.token) {
          localStorage.setItem('token', response.token);
          localStorage.setItem('role', response.role);
        }
      })
    );
  }

  logout() {
    localStorage.clear();
  }

  get isLoggedIn(): boolean {
    return !!localStorage.getItem('token');
  }
}