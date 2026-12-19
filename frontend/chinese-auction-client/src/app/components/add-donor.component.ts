import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataService } from '../data.service';
import { HttpHeaders } from '@angular/common/http';

@Component({
  selector: 'app-add-donor',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="donor-container">
      <div class="form-card">
        <h2>הוספת תורם חדש</h2>
        <div class="form-group">
          <label>שם מלא (FirstName):</label>
          <input type="text" [(ngModel)]="donor.FirstName" placeholder="לדוגמה: אילה לוי">
        </div>
        <div class="form-group">
          <label>אימייל:</label>
          <input type="email" [(ngModel)]="donor.Email" placeholder="example@test.com">
        </div>
        <button (click)="save()">שמור תורם</button>
      </div>
    </div>
  `,
  styles: [`
    .donor-container { display: flex; justify-content: center; padding: 20px; direction: rtl; }
    .form-card { background: white; padding: 25px; border-radius: 8px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); width: 300px; }
    .form-group { margin-bottom: 15px; }
    label { display: block; margin-bottom: 5px; font-weight: bold; }
    input { width: 100%; padding: 8px; border: 1px solid #ccc; border-radius: 4px; box-sizing: border-box; }
    button { width: 100%; background: #003366; color: white; padding: 10px; border: none; border-radius: 4px; cursor: pointer; font-size: 16px; }
    button:hover { background: #002244; }
  `]
})
export class AddDonorComponent {
  // שימי לב: השמות כאן מתחילים באות גדולה כדי להתאים ל-C# Model שלך
  donor = { FirstName: '', Email: '' };

  constructor(private dataService: DataService) {}

  save() {
    if (!this.donor.FirstName || !this.donor.Email) {
      alert("חובה למלא שם ואימייל");
      return;
    }

    // שליפת הטוקן (חובה לפי דרישות הפרויקט שלך לאבטחה)
    const token = localStorage.getItem('token');
    const options = {
      headers: new HttpHeaders({
        'Authorization': `Bearer ${token}`
      })
    };

    this.dataService.addDonor(this.donor, options).subscribe({
      next: (res) => {
        alert("התורם נשמר בהצלחה!");
        this.donor = { FirstName: '', Email: '' }; // ניקוי הטופס
      },
      error: (err) => {
        console.error("שגיאה מהשרת:", err);
        if (err.status === 401) {
          alert("שגיאת הרשאה: וודאי שביצעת Login למערכת");
        } else {
          alert("שגיאה: וודאי שהאימייל ייחודי ושכל השדות מלאים כנדרש ב-API");
        }
      }
    });
  }
}