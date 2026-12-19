import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { DataService } from '../data.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="auth-shell" dir="rtl">
      <div class="auth-card">
        <div class="hero-badge">💎</div>
        <h2>התחברות למערכת</h2>
        <p>ברוכים הבאים למכירה הסינית — התחברו כדי לנהל מתנות, תורמים והגרלות.</p>

        <label class="field">
          <span>אימייל</span>
          <input type="email" [(ngModel)]="email" placeholder="your@email.com" />
        </label>

        <label class="field">
          <span>סיסמה</span>
          <input type="password" [(ngModel)]="password" placeholder="הקלידו סיסמה" />
        </label>

        <button type="button" (click)="onLogin()">כניסה למערכת</button>

        <div class="footer-links">
          <span>אין לך חשבון?</span>
          <a routerLink="/register">הירשמו עכשיו</a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth-shell {
      min-height: 100vh;
      display: grid;
      place-items: center;
      padding: 24px;
      background: linear-gradient(135deg, #eef2ff 0%, #f8fafc 45%, #ecfdf5 100%);
    }
    .auth-card {
      width: min(420px, 100%);
      background: white;
      border-radius: 24px;
      padding: 32px;
      box-shadow: 0 24px 60px rgba(15, 23, 42, 0.12);
      text-align: center;
    }
    .hero-badge {
      width: 56px;
      height: 56px;
      border-radius: 16px;
      margin: 0 auto 16px;
      display: grid;
      place-items: center;
      background: linear-gradient(135deg, #4f46e5, #7c3aed);
      font-size: 1.5rem;
    }
    h2 { margin: 0 0 8px; color: #111827; }
    p { margin: 0 0 24px; color: #6b7280; line-height: 1.6; }
    .field { display: flex; flex-direction: column; gap: 6px; margin-bottom: 14px; text-align: right; }
    .field span { font-weight: 700; color: #374151; font-size: 0.95rem; }
    input { width: 100%; padding: 12px 14px; border-radius: 12px; border: 1px solid #d1d5db; }
    button { width: 100%; padding: 12px 16px; margin-top: 8px; border: none; border-radius: 12px; cursor: pointer; background: linear-gradient(135deg, #4f46e5, #6366f1); color: white; font-weight: 700; }
    .footer-links { margin-top: 20px; color: #6b7280; font-size: 0.95rem; }
    a { color: #4f46e5; font-weight: 700; text-decoration: none; }
  `]
})
export class LoginComponent {
  email = '';
  password = '';

  constructor(private dataService: DataService, private router: Router) {}

  onLogin() {
    if (!this.email || !this.password) {
      alert('יש למלא אימייל וסיסמה');
      return;
    }

    this.dataService.login({ Email: this.email, Password: this.password }).subscribe({
      next: (res) => {
        localStorage.setItem('token', res.token);
        localStorage.setItem('userRole', res.role);
        localStorage.setItem('userName', res.userName || 'משתמש');
        this.router.navigate(['/management']);
      },
      error: () => alert('פרטי התחברות שגויים')
    });
  }
}