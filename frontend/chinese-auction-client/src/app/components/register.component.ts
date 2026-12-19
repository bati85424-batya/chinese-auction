import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="auth-wrapper" dir="rtl">
      <div class="auth-box">
        <div class="hero-badge">✨</div>
        <h2>יצירת חשבון חדש</h2>
        <p>הצטרפו אלינו כדי לנהל את המערכת בצורה מקצועית ומסודרת.</p>

        <input type="text" [(ngModel)]="user.firstName" placeholder="שם פרטי">
        <input type="text" [(ngModel)]="user.lastName" placeholder="שם משפחה">
        <input type="email" [(ngModel)]="user.email" placeholder="אימייל (לצורך התחברות)">
        <input type="text" [(ngModel)]="user.phone" placeholder="מספר טלפון">
        <input type="password" [(ngModel)]="user.password" placeholder="סיסמה">

        <button (click)="onRegister()" class="btn-primary">הירשם עכשיו</button>

        <div class="footer-links">
          <span>כבר רשומים? </span>
          <a routerLink="/login">חזרה להתחברות</a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth-wrapper { display: flex; justify-content: center; align-items: center; min-height: 100vh; padding: 24px; background: linear-gradient(135deg, #eef2ff 0%, #f8fafc 45%, #ecfdf5 100%); font-family: 'Segoe UI', sans-serif; }
    .auth-box { background: white; padding: 35px; border-radius: 24px; box-shadow: 0 24px 60px rgba(15, 23, 42, 0.12); width: min(420px, 100%); text-align: center; }
    .hero-badge { width: 56px; height: 56px; border-radius: 16px; margin: 0 auto 16px; display: grid; place-items: center; background: linear-gradient(135deg, #10b981, #34d399); font-size: 1.4rem; }
    h2 { margin: 0 0 8px; color: #111827; }
    p { margin: 0 0 20px; color: #6b7280; line-height: 1.6; }
    input { width: 100%; padding: 12px 14px; margin-bottom: 12px; border: 1px solid #ddd; border-radius: 12px; box-sizing: border-box; }
    .btn-primary { width: 100%; padding: 14px; background: linear-gradient(135deg, #10b981, #059669); color: white; border: none; border-radius: 12px; cursor: pointer; font-weight: bold; font-size: 1rem; }
    .footer-links { margin-top: 20px; font-size: 0.95rem; color: #6b7280; }
    a { color: #4f46e5; text-decoration: none; font-weight: bold; }
  `]
})
export class RegisterComponent {
  user = {
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: ''
  };

  constructor(private http: HttpClient, private router: Router) {}

  onRegister() {
    if (!this.user.firstName || !this.user.lastName || !this.user.phone || !this.user.email || !this.user.password) {
      alert('נא למלא את כל שדות החובה!');
      return;
    }

    const payload = {
      FirstName: this.user.firstName,
      LastName: this.user.lastName,
      Email: this.user.email,
      Phone: this.user.phone,
      Password: this.user.password
    };

    this.http.post(`${environment.apiUrl}/Auth/register`, payload).subscribe({
      next: () => {
        alert('נרשמת בהצלחה! כעת ניתן להתחבר עם המייל והסיסמה.');
        this.router.navigate(['/login']);
      },
      error: (err) => {
        alert(err.error || 'שגיאה בתהליך ההרשמה');
      }
    });
  }
}