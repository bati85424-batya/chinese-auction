import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';

@Component({
  selector: 'app-admin-lottery',
  standalone: true,
  imports: [CommonModule, TableModule, ButtonModule],
  template: `
    <div class="surface-card p-4 border-round shadow-2">
      <h3 class="mb-4">ניהול הגרלות ודוחות</h3>
      
      <div class="p-3 mb-4 bg-yellow-100 border-round font-bold">
        סך הכנסות המכירה: {{ totalRevenue }} ₪
      </div>

      <p-table [value]="presents">
        <ng-template pTemplate="header">
          <tr>
            <th>מתנה</th>
            <th>מס' רוכשים</th>
            <th>סטטוס</th>
            <th>פעולה</th>
          </tr>
        </ng-template>
        <ng-template pTemplate="body" let-p>
          <tr>
            <td>{{ p.name }}</td>
            <td>{{ p.buyersCount || 0 }}</td>
            <td>
              <span *ngIf="p.winnerName" class="text-green-600 font-bold">הושלם (זוכה: {{p.winnerName}})</span>
              <span *ngIf="!p.winnerName" class="text-500">ממתין להגרלה</span>
            </td>
            <td>
              <p-button *ngIf="!p.winnerName" label="בצע הגרלה" icon="pi pi-refresh" 
                        styleClass="p-button-sm p-button-danger" (onClick)="runLottery(p)"></p-button>
            </td>
          </tr>
        </ng-template>
      </p-table>
    </div>
  `
})
export class AdminLotteryComponent {
  @Input() presents: any[] = [];
  totalRevenue: number = 5400; // יגיע מה-API 

  runLottery(present: any) {
    // קריאה ל-API לביצוע הגרלה בשרת 
    alert(`מתבצעת הגרלה עבור ${present.name}...`);
  }
}