import { Component, OnInit } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { DataService } from '../data.service';

@Component({
  selector: 'app-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  providers: [DecimalPipe],
  template: `
    <div class="app-container" dir="rtl">
      
      <nav class="glass-header">
        <div class="header-inner">
          <div class="logo-area">
            <span class="logo-gem">💎</span>
            <div class="logo-text">
              <span class="brand-name">המכירה הסינית</span>
              <span class="brand-sub">{{ isAdmin ? 'ניהול מערכת' : 'קטלוג מתנות' }}</span>
            </div>
          </div>
          <div class="user-controls">
            <div class="user-pill">
              <span>שלום, <b>{{ userName }}</b></span>
              <button (click)="logout()" class="logout-btn">התנתק</button>
            </div>
          </div>
        </div>
      </nav>

      <main class="main-layout">
        <section class="overview-panel">
          <div class="overview-copy">
            <span class="overview-pill">מערכת ניהול משודרגת</span>
            <h1>ניהול מכירה סינית עם מראה עדכני וארגון ברור</h1>
            <p>עקבו אחרי מתנות, תורמים, הזמנות וסיכום כספי מכל מסך אחד.</p>
          </div>
          <div class="stats-grid">
            <div class="stat-card">
              <span class="stat-label">מתנות</span>
              <strong>{{ stats.gifts }}</strong>
            </div>
            <div class="stat-card">
              <span class="stat-label">תורמים</span>
              <strong>{{ stats.donors }}</strong>
            </div>
            <div class="stat-card">
              <span class="stat-label">הזמנות</span>
              <strong>{{ stats.orders }}</strong>
            </div>
            <div class="stat-card">
              <span class="stat-label">הכנסות</span>
              <strong>₪{{ stats.revenue | number }}</strong>
            </div>
          </div>
        </section>

        <div *ngIf="isLoading" class="loading-state">טוען נתונים...</div>

        <div class="tabs-wrapper">
          <button [class.active]="activeTab === 'presents'" (click)="activeTab = 'presents'">🎁 מתנות</button>
          <button *ngIf="isAdmin" [class.active]="activeTab === 'admin'" (click)="activeTab = 'admin'">👤 תורמים</button>
          <button *ngIf="isAdmin" [class.active]="activeTab === 'orders'" (click)="activeTab = 'orders'">📋 הזמנות</button>
          <button *ngIf="!isAdmin" [class.active]="activeTab === 'cart'" (click)="activeTab = 'cart'">🛒 סל ({{cartItems.length}})</button>
        </div>

        <div *ngIf="activeTab === 'presents'" class="animate-fade">
          <div class="top-actions" *ngIf="isAdmin">
            <button class="btn-primary" (click)="openAddGiftModal()">+ הוספת מתנה חדשה</button>
            <div class="revenue-badge">סך הכנסות: ₪{{ totalRevenue | number }}</div>
          </div>

          <div class="toolbar-panel">
            <div class="toolbar-title-block">
              <h2>קטלוג המתנות</h2>
              <p>הצגי מתנות, סינני לפי תורם, מייני לפי מחיר או רוכשים ועוד.</p>
            </div>
            <div class="toolbar-controls">
              <input type="text" [(ngModel)]="filterGift" (input)="onFilter()" placeholder="חפשי מתנה..." class="toolbar-input">
              <input *ngIf="isAdmin" type="text" [(ngModel)]="filterName" (input)="onFilter()" placeholder="סנן לפי שם תורם..." class="toolbar-input">
              <input type="number" min="0" [(ngModel)]="filterBuyers" (input)="onFilter()" placeholder="מינימום רוכשים" class="toolbar-input compact">
              <select [(ngModel)]="sortOption" (change)="onFilter()" class="toolbar-select">
                <option value="default">מיון ברירת מחדל</option>
                <option value="price-asc">מחיר: מהנמוך לגבוה</option>
                <option value="price-desc">מחיר: מהגבוה לנמוך</option>
                <option value="buyers-desc">רוכשים: מהכי הרבה</option>
              </select>
              <button class="btn-ghost" (click)="clearFilters()">נקה סינון</button>
            </div>
          </div>

          <div *ngIf="filteredGifts.length === 0" class="empty-state">
            <h3>אין מתנות שמותאמות לסינון שלך</h3>
            <p>נסי לשנות את החיפוש או להוסיף מתנה חדשה.</p>
          </div>

          <div class="gifts-grid" *ngIf="filteredGifts.length > 0">
            <div *ngFor="let g of filteredGifts; trackBy: trackByGift" class="gift-card">
              <div class="card-img-box">
                <img *ngIf="g.ImageUrl || g.imageUrl" [src]="g.ImageUrl || g.imageUrl" alt="gift" loading="lazy" decoding="async">
                <div *ngIf="!(g.ImageUrl || g.imageUrl)" class="img-placeholder">🎁</div>
                <div class="price-tag">₪{{ g.Price || g.price }}</div>
              </div>
              <div class="card-info">
                <h3>{{ g.Name || g.name }}</h3>
                <span class="category">{{ g.Category || g.category }}</span>
                
                <div *ngIf="g.WinnerName || g.winnerName" class="winner-tag">
                  🏆 זוכה: {{ g.WinnerName || g.winnerName }}
                </div>

                <div class="buyers-count" style="margin-top:8px; color:#6b7280; font-weight:600;">רוכשים: {{ g.BuyersCount || g.buyersCount || 0 }}</div>

                <div class="card-footer">
                  <button *ngIf="isAdmin && !(g.WinnerName || g.winnerName)" (click)="onRunDraw(g)" class="btn-draw" [disabled]="drawLoading === (g.Id || g.id)">{{ drawLoading === (g.Id || g.id) ? 'מריץ...' : 'בצע הגרלה' }}</button>
                  <button *ngIf="isAdmin" (click)="openEditGiftModal(g)" class="btn-primary" style="margin-top:8px;">ערוך</button>
                  <button *ngIf="isAdmin" (click)="onDeleteGift(g.Id || g.id)" class="btn-cancel" style="margin-top:8px;">מחק</button>
                  <button *ngIf="!isAdmin" (click)="buyTicket(g)" class="btn-buy" style="margin-top:8px;">הוסף לסל</button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div *ngIf="activeTab === 'admin' && isAdmin" class="animate-fade">
          <div class="section-heading">
            <div>
              <h2>👥 ניהול תורמים</h2>
              <p>הוסף, ערוך ומחק תורמים באופן שמרגיש מסודר ונוח לעבודה.</p>
            </div>
            <button class="btn-primary" (click)="openAddDonorModal()">+ הוספת תורם</button>
          </div>
          <div class="donors-grid" *ngIf="donors && donors.length > 0">
            <div *ngFor="let d of donors; trackBy: trackByDonor" class="donor-card">
              <div class="donor-avatar">{{ (d.Name || d.name || 'ת').charAt(0) }}</div>
              <div class="donor-content">
                <h3>{{ d.Name || d.name }}</h3>
                <p>{{ d.Email || d.email }}</p>
                <span *ngIf="d.Phone || d.phone" class="chip">📞 {{ d.Phone || d.phone }}</span>
              </div>
              <div class="donor-actions">
                <button (click)="editDonor(d)" class="btn-text">ערוך</button>
                <button (click)="onDeleteDonor(d.Id || d.id)" class="btn-text delete">מחק</button>
              </div>
            </div>
          </div>
          <div *ngIf="!donors || donors.length === 0" class="empty-state">
            <h3>אין תורמים להצגה כרגע</h3>
            <p>הוסף תורם ראשון כדי להתחיל להפעיל את המערכת בצורה מסודרת.</p>
          </div>
        </div>

        <div *ngIf="activeTab === 'orders' && isAdmin" class="animate-fade">
          <div class="section-heading">
            <div>
              <h2>📋 הזמנות מאושרות</h2>
              <p>מעקב ברור אחרי הזמנות, סכומים וסטטוס במבט אחד.</p>
            </div>
            <div class="summary-pill">סה"כ הזמנות: {{ orders.length }}</div>
          </div>
          <div class="orders-list" *ngIf="orders && orders.length > 0">
            <div *ngFor="let ord of orders; trackBy: trackByOrder" class="order-card">
              <div class="order-card-top">
                <div>
                  <div class="order-id">#{{ ord.Id || ord.id }}</div>
                  <h3>{{ ord.CustomerName || ord.customername || 'ללא שם' }}</h3>
                </div>
                <span class="status-badge" [class.success]="ord.Status === 1" [class.pending]="ord.Status !== 1">
                  {{ ord.Status === 1 ? 'אושרה' : 'בהמתנה' }}
                </span>
              </div>
              <div class="order-body">
                <p><strong>מתנות:</strong>
                  <span *ngFor="let gift of ord.gifts || ord.Gifts || []; let last = last">
                    {{ gift.Name || gift.name }}<span *ngIf="!last">, </span>
                  </span>
                </p>
                <p><strong>סכום:</strong> ₪{{ calculateOrderTotal(ord) }}</p>
                <p><strong>תאריך:</strong> {{ ord.OrderDate ? (ord.OrderDate | date:'short') : 'N/A' }}</p>
              </div>
            </div>
          </div>
          <div *ngIf="!orders || orders.length === 0" class="empty-state">
            <h3>אין הזמנות עדיין</h3>
            <p>ברגע שתהיה הזמנה ראשונה, היא תופיע כאן עם סטטוס מסודר.</p>
          </div>
        </div>

        <div *ngIf="activeTab === 'cart' && !isAdmin" class="animate-fade">
          <div class="cart-container" *ngIf="cartItems && cartItems.length > 0">
            <div class="cart-panel">
              <div class="cart-list-card">
                <div class="section-heading compact">
                  <div>
                    <h2>🛒 סל הקניות שלך</h2>
                    <p>כאן תוכלו לראות את המתנות שנבחרו ולהמשיך בביצוע הרכישה.</p>
                  </div>
                  <button class="btn-ghost" (click)="clearCart()">רוקן סל</button>
                </div>
                <div class="cart-items-list">
                  <div *ngFor="let item of cartItems; let i = index; trackBy: trackByCart" class="cart-item-row">
                    <div>
                      <h4>{{ item.Name || item.name }}</h4>
                      <p>₪{{ item.Price || item.price }}</p>
                    </div>
                    <button (click)="removeFromCart(i)" class="btn-cancel small">הסר</button>
                  </div>
                </div>
              </div>
              <div class="summary-card">
                <h3>סיכום Checkout</h3>
                <div class="summary-line"><span>מתנות</span><strong>{{ cartItems.length }}</strong></div>
                <div class="summary-line"><span>סה"כ</span><strong>₪{{ getCartTotal() }}</strong></div>
                <div *ngIf="currentOrderId" class="summary-line"><span>הזמנה נוכחית</span><strong>#{{ currentOrderId }}</strong></div>
                <button class="btn-primary full" (click)="checkout()">אשר רכישה סופית</button>
              </div>
            </div>
          </div>
          <div *ngIf="!cartItems || cartItems.length === 0" class="empty-state">
            <h3>הסל ריק</h3>
            <p>בחרי מתנות מהקטלוג והן יופיעו כאן בסל עם סיכום ברור.</p>
          </div>
        </div>
      </main>

      <div class="modal-overlay" *ngIf="showGiftModal || showDonorModal">
        <div class="modal-card animate-pop" *ngIf="showGiftModal">
          <div class="modal-header">
            <h3>הוספת מתנה חדשה</h3>
            <button class="close-btn" (click)="showGiftModal = false">×</button>
          </div>
          <div class="modal-body">
            <div class="form-row">
              <label>שם המתנה *</label>
              <input type="text" [(ngModel)]="newGift.name" placeholder="שם המתנה">
            </div>
            <div class="form-row">
              <label>קטגוריה *</label>
              <input type="text" [(ngModel)]="newGift.category" placeholder="למשל: חשמל, נופש...">
            </div>
            <div class="form-grid">
              <div class="form-row">
                <label>מחיר (₪) *</label>
                <input type="number" [(ngModel)]="newGift.price">
              </div>
              <div class="form-row">
                <label>תורם *</label>
                <select [(ngModel)]="newGift.donorId">
                  <option [ngValue]="null">בחרי תורם...</option>
                  <option *ngFor="let d of donors" [ngValue]="d.Id || d.id">{{ d.Name || d.name }}</option>
                </select>
              </div>
            </div>
            <div class="form-row">
              <label>קישור לתמונה</label>
              <input type="text" [(ngModel)]="newGift.imageUrl" placeholder="https://...">
            </div>
            <div class="form-row">
              <label>בחרי קובץ תמונה מהמחשב</label>
              <input type="file" (change)="onFileSelected($event)" accept="image/*">
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn-save" (click)="onSaveGift()" [disabled]="!newGift.name || !newGift.donorId">שמור מתנה</button>
            <button class="btn-cancel" (click)="showGiftModal = false">ביטול</button>
          </div>
        </div>

        <div class="modal-card animate-pop" *ngIf="showDonorModal">
          <div class="modal-header">
            <h3 class="modal-title">{{ isEditMode ? 'עריכת תורם' : 'הוספת תורם' }}</h3>
            <button class="close-btn" (click)="showDonorModal = false">×</button>
          </div>
          <div class="modal-body">
            <div class="modal-form">
              <label class="form-field">
                <span class="label-text">שם מלא *</span>
                <input type="text" [(ngModel)]="newDonor.firstName" placeholder="שם ותעודת זהות/תיאור קצר">
              </label>

              <label class="form-field">
                <span class="label-text">אימייל *</span>
                <input type="email" [(ngModel)]="newDonor.email" placeholder="example@mail.com">
              </label>

              <label class="form-field">
                <span class="label-text">טלפון</span>
                <input type="text" [(ngModel)]="newDonor.phone" placeholder="050-1234567">
              </label>

              <label class="form-field">
                <span class="label-text">הערות</span>
                <textarea rows="3" [(ngModel)]="newDonor.note" placeholder="מידע נוסף (אופציונלי)"></textarea>
              </label>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn-save" (click)="onSaveDonor()" [disabled]="!newDonor.firstName || !newDonor.email">שמור</button>
            <button class="btn-cancel" (click)="showDonorModal = false">ביטול</button>
          </div>
        </div>
      </div>

    </div>
  `,
  styles: [`
    :host { --primary: #4f46e5; --bg: #f3f4f6; }
    .app-container { background: var(--bg); min-height: 100vh; font-family: 'Assistant', sans-serif; }
    .glass-header { background: white; padding: 1rem 2rem; border-bottom: 1px solid #e5e7eb; position: sticky; top: 0; z-index: 100; }
    .header-inner { max-width: 1200px; margin: 0 auto; display: flex; justify-content: space-between; align-items: center; }
    .logo-gem { font-size: 1.8rem; }
    .brand-name { font-weight: 800; font-size: 1.2rem; display: block; }
    .brand-sub { font-size: 0.8rem; color: var(--primary); font-weight: 600; }
    .user-pill { display: flex; gap: 1rem; align-items: center; background: #f9fafb; padding: 5px 15px; border-radius: 20px; border: 1px solid #eee; }
    .logout-btn { color: #ef4444; border: none; background: none; font-weight: 700; cursor: pointer; }

    .main-layout { max-width: 1200px; margin: 2rem auto; padding: 0 1rem; }
    .overview-panel { display: grid; gap: 20px; grid-template-columns: 1.7fr 1fr; background: linear-gradient(135deg, #4f46e5 0%, #6366f1 100%); color: white; padding: 24px; border-radius: 24px; margin-bottom: 24px; box-shadow: 0 20px 45px rgba(79, 70, 229, 0.2); }
    .overview-copy h1 { margin: 0 0 10px; font-size: 1.5rem; }
    .overview-copy p { margin: 0; opacity: 0.95; line-height: 1.6; }
    .overview-pill { display: inline-block; margin-bottom: 10px; padding: 6px 12px; border-radius: 999px; background: rgba(255,255,255,0.2); font-size: 0.8rem; font-weight: 700; }
    .stats-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
    .stat-card { background: rgba(255,255,255,0.15); border: 1px solid rgba(255,255,255,0.2); border-radius: 16px; padding: 16px; display: flex; flex-direction: column; gap: 6px; }
    .stat-label { font-size: 0.8rem; opacity: 0.9; }
    .stat-card strong { font-size: 1.25rem; }
    .loading-state { padding: 16px 20px; border-radius: 14px; background: rgba(255,255,255,0.95); border: 1px solid #e5e7eb; margin-bottom: 16px; color: var(--primary); font-weight: 700; }
    .tabs-wrapper { display: flex; gap: 10px; margin-bottom: 2rem; }
    .tabs-wrapper button { padding: 10px 20px; border: none; border-radius: 10px; cursor: pointer; font-weight: 600; background: #e5e7eb; transition: 0.3s; }
    .tabs-wrapper button.active { background: var(--primary); color: white; box-shadow: 0 4px 10px rgba(79, 70, 229, 0.3); }

    .top-actions { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; }
    .btn-primary { background: var(--primary); color: white; border: none; padding: 12px 24px; border-radius: 12px; font-weight: 700; cursor: pointer; }
    .revenue-badge { background: #1e293b; color: white; padding: 10px 20px; border-radius: 12px; font-weight: 700; }

    .toolbar-panel { background: white; border-radius: 16px; padding: 16px 18px; margin-bottom: 18px; box-shadow: 0 10px 30px rgba(15, 23, 42, 0.06); display: flex; justify-content: space-between; gap: 16px; align-items: center; flex-wrap: wrap; }
    .toolbar-title-block h2 { margin: 0 0 4px; font-size: 1.1rem; }
    .toolbar-title-block p { margin: 0; color: #6b7280; font-size: 0.9rem; }
    .toolbar-controls { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; }
    .toolbar-input, .toolbar-select { padding: 10px 12px; border: 1px solid #e5e7eb; border-radius: 10px; min-width: 140px; }
    .toolbar-input.compact { min-width: 130px; }
    .btn-ghost { background: #f9fafb; border: 1px solid #e5e7eb; padding: 10px 14px; border-radius: 10px; cursor: pointer; font-weight: 700; color: #374151; }
    .empty-state { background: white; border: 1px dashed #d1d5db; border-radius: 18px; padding: 28px; text-align: center; color: #6b7280; }
    .empty-state h3 { color: #111827; margin-bottom: 6px; }
    .gifts-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 20px; }
    .gift-card { background: white; border-radius: 15px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1); border: 1px solid #eee; transition: transform 0.2s ease, box-shadow 0.2s ease; }
    .gift-card:hover { transform: translateY(-2px); box-shadow: 0 16px 35px rgba(15, 23, 42, 0.10); }
    .card-img-box { height: 180px; background: #f9fafb; position: relative; }
    .card-img-box img { width: 100%; height: 100%; object-fit: cover; }
    .img-placeholder { height: 100%; display: flex; align-items: center; justify-content: center; font-size: 3rem; }
    .price-tag { position: absolute; bottom: 10px; right: 10px; background: white; padding: 5px 12px; border-radius: 10px; font-weight: 800; color: var(--primary); box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
    .card-info { padding: 15px; }
    .category { font-size: 0.8rem; color: #6b7280; background: #f3f4f6; padding: 2px 8px; border-radius: 5px; }
    .winner-tag { margin-top: 10px; background: #ecfdf5; color: #065f46; padding: 8px; border-radius: 8px; font-weight: 700; font-size: 0.9rem; }
    .btn-buy, .btn-draw { width: 100%; margin-top: 15px; padding: 10px; border: none; border-radius: 8px; cursor: pointer; font-weight: 700; }
    .btn-buy { background: var(--primary); color: white; }
    .btn-draw { background: #1e293b; color: white; }

    /* Modal */
    .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; z-index: 200; }
    .modal-card { background: white; width: 450px; border-radius: 20px; box-shadow: 0 20px 25px -5px rgba(0,0,0,0.1); overflow: hidden; }
    .modal-header { padding: 20px; border-bottom: 1px solid #eee; display: flex; justify-content: space-between; }
    .close-btn { background: none; border: none; font-size: 1.5rem; cursor: pointer; color: #999; }
    .modal-body { padding: 20px; }
    .form-row { margin-bottom: 15px; }
    .form-row label { display: block; font-size: 0.85rem; font-weight: 700; margin-bottom: 5px; color: #4b5563; }
    .form-row input, .form-row select { width: 100%; padding: 10px; border: 1px solid #d1d5db; border-radius: 8px; box-sizing: border-box; }
    .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; }
    .modal-footer { padding: 15px 20px; background: #f9fafb; display: flex; gap: 10px; }
    .btn-save { flex: 2; background: var(--primary); color: white; border: none; padding: 12px; border-radius: 10px; font-weight: 700; cursor: pointer; }
    .btn-save:disabled { opacity: 0.5; cursor: not-allowed; }
    .btn-cancel { flex: 1; background: #e5e7eb; border: none; padding: 12px; border-radius: 10px; cursor: pointer; }

    .section-heading { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; gap: 12px; flex-wrap: wrap; }
    .section-heading h2 { margin: 0 0 4px; }
    .section-heading p { margin: 0; color: #6b7280; }
    .section-heading.compact { margin-bottom: 12px; }
    .summary-pill { background: #eff6ff; color: #1d4ed8; border-radius: 999px; padding: 8px 12px; font-weight: 700; }
    .donors-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 16px; }
    .donor-card { background: white; border-radius: 16px; padding: 16px; box-shadow: 0 10px 30px rgba(15, 23, 42, 0.06); display: flex; align-items: center; gap: 12px; }
    .donor-avatar { width: 44px; height: 44px; border-radius: 50%; background: linear-gradient(135deg, #4f46e5, #7c3aed); color: white; display: grid; place-items: center; font-weight: 800; }
    .donor-content h3 { margin: 0 0 4px; font-size: 1rem; }
    .donor-content p { margin: 0 0 6px; color: #6b7280; font-size: 0.9rem; }
    .chip { display: inline-block; background: #f3f4f6; color: #374151; border-radius: 999px; padding: 4px 8px; font-size: 0.8rem; }
    .donor-actions { margin-right: auto; display: flex; gap: 8px; }
    .orders-list { display: grid; gap: 14px; }
    .order-card { background: white; border-radius: 16px; padding: 16px; box-shadow: 0 10px 30px rgba(15, 23, 42, 0.06); }
    .order-card-top { display: flex; justify-content: space-between; gap: 10px; align-items: center; margin-bottom: 10px; }
    .order-id { font-size: 0.85rem; color: var(--primary); font-weight: 700; margin-bottom: 4px; }
    .order-card h3 { margin: 0; }
    .status-badge { padding: 6px 10px; border-radius: 999px; font-weight: 700; font-size: 0.8rem; background: #fef3c7; color: #92400e; }
    .status-badge.success { background: #dcfce7; color: #166534; }
    .status-badge.pending { background: #fef3c7; color: #92400e; }
    .order-body p { margin: 4px 0; color: #374151; }
    .cart-panel { display: grid; grid-template-columns: 2fr 1fr; gap: 18px; }
    .cart-list-card, .summary-card { background: white; border-radius: 18px; padding: 18px; box-shadow: 0 10px 30px rgba(15, 23, 42, 0.06); }
    .cart-items-list { display: grid; gap: 12px; margin-top: 8px; }
    .cart-item-row { display: flex; justify-content: space-between; align-items: center; padding: 12px 0; border-bottom: 1px solid #f3f4f6; }
    .cart-item-row h4 { margin: 0 0 4px; font-size: 1rem; }
    .cart-item-row p { margin: 0; color: #6b7280; }
    .btn-cancel.small { padding: 6px 10px; border-radius: 8px; }
    .summary-card h3 { margin-top: 0; }
    .summary-line { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #f3f4f6; }
    .full { width: 100%; margin-top: 12px; }
    .animate-fade { animation: fadeIn 0.3s; }
    @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
    /* Donor modal enhancements */
    .modal-title { margin: 0 0 5px 0; font-size: 1.1rem; color: #111827; }
    .modal-form { display: grid; gap: 10px; }
    .form-field { display: flex; flex-direction: column; }
    .label-text { font-size: 0.8rem; color: #374151; margin-bottom: 6px; font-weight: 700; }
    .form-field input, .form-field textarea { padding: 10px; border: 1px solid #e5e7eb; border-radius: 8px; font-size: 0.95rem; }
    .modal-btns { display: flex; gap: 10px; justify-content: flex-end; margin-top: 6px; }
    .btn-cancel { background: #f3f4f6; border: none; padding: 10px 12px; border-radius: 8px; cursor: pointer; }
    .btn-save:disabled { opacity: 0.5; cursor: not-allowed; }
  `]
})
export class ManagementComponent implements OnInit {
  userName = ''; isAdmin = false; activeTab = 'presents'; isLoading = true;
  gifts: any[] = []; filteredGifts: any[] = []; donors: any[] = []; cartItems: any[] = []; orders: any[] = [];
  stats = { gifts: 0, donors: 0, orders: 0, revenue: 0 };
  donorNameById: Record<number|string, string> = {};
  filterGift = '';
  filterName = '';
  filterBuyers: any = null;
  sortOption = 'default';
  showGiftModal = false; showDonorModal = false; isEditMode = false;
  drawLoading: any = null;
  isEditingGift = false; currentGiftId: any = null;
  
  // המודל לרישום מתנה חדשה
  newGift: any = { name: '', category: '', price: null, donorId: null, imageUrl: '' };
  newDonor: any = { firstName: '', email: '', phone: '', note: '' };
  currentDonorId: any = null;
  currentOrderId: any = null;
  selectedGiftFile: File | null = null;

  constructor(private dataService: DataService, private router: Router) {}

  ngOnInit() {
    this.userName = localStorage.getItem('userName') || 'אורח';
    this.isAdmin = localStorage.getItem('userRole') === 'manager';
    this.loadData();
  }

  loadData() {
    this.isLoading = true;
    this.orders = [];

    const donorsRequest = this.dataService.getDonors();
    const giftsRequest = this.dataService.getGifts();
    const ordersRequest = this.isAdmin ? this.dataService.getOrders() : of([]);

    forkJoin([donorsRequest, giftsRequest, ordersRequest]).subscribe({
      next: ([ds, res, ords]) => {
        this.donors = ds || [];
        this.donorNameById = {};
        (this.donors || []).forEach(d => { const id = d.Id || d.id; if (id !== undefined && id !== null) this.donorNameById[id] = (d.Name || d.name || '').toString(); });

        const cleaned = this.normalizeGifts(res).map(g => {
          const donorId = g.DonorId || g.donorId;
          const donorName = donorId ? (this.donorNameById[donorId] ?? (g.DonorName || g.donorName || '')) : (g.DonorName || g.donorName || '');
          return { ...g, donorName };
        });

        this.gifts = cleaned;
        this.filteredGifts = [...cleaned];
        this.orders = (ords || []) as any[];
        this.refreshStats();
      },
      error: (err) => {
        console.error('Error loading dashboard data:', err);
        this.gifts = [];
        this.filteredGifts = [];
        this.orders = [];
        this.refreshStats();
      }
    });
  }

  private refreshStats() {
    this.stats = {
      gifts: this.gifts.length,
      donors: this.donors.length,
      orders: this.orders.length,
      revenue: this.gifts.reduce((sum, gift) => sum + (Number(gift.Price || gift.price || 0)), 0)
    };
    this.isLoading = false;
  }

  trackByGift(index: number, gift: any) {
    return gift?.Id ?? gift?.id ?? index;
  }

  trackByDonor(index: number, donor: any) {
    return donor?.Id ?? donor?.id ?? index;
  }

  trackByOrder(index: number, order: any) {
    return order?.Id ?? order?.id ?? index;
  }

  trackByCart(index: number, item: any) {
    return item?.Id ?? item?.id ?? index;
  }

  // Normalize gift objects to avoid wrong truthy winner values (e.g., '0', false, 0)
  normalizeGifts(list: any[]) {
    return (list || []).map(g => {
      const winner = g.WinnerName ?? g.winnerName ?? null;
      const cleanedWinner = (winner === null || winner === undefined) ? null
        : (String(winner).trim() === '' || String(winner).trim() === '0' || String(winner).toLowerCase() === 'false') ? null
        : String(winner).trim();
      return {
        ...g,
        WinnerName: cleanedWinner,
        winnerName: cleanedWinner
      };
    });
  }

  get totalRevenue() {
    return this.gifts.reduce((sum, g) => sum + (g.Price || g.price || 0), 0);
  }

  onFilter() {
    const s = (this.filterGift || '').toLowerCase();
    const donorSearch = (this.filterName || '').toLowerCase();
    const minBuyers = this.filterBuyers !== null && this.filterBuyers !== '' ? Number(this.filterBuyers) : null;
    const filtered = this.gifts.filter(g => {
      const name = (g.Name || g.name || '').toLowerCase();
      let donor = '';
      const donorObj = g.Donor || g.donor;
      if (donorObj) {
        donor = (typeof donorObj === 'string') ? donorObj : (donorObj.Name || donorObj.name || '');
      } else {
        donor = (g.DonorName || g.donorName || '');
      }
      donor = String(donor).toLowerCase();
      const buyers = Number(g.BuyersCount ?? g.buyersCount ?? 0);
      if (s && !name.includes(s)) return false;
      if (donorSearch && !donor.includes(donorSearch)) return false;
      if (minBuyers !== null && !isNaN(minBuyers) && buyers < minBuyers) return false;
      return true;
    });

    this.filteredGifts = this.sortGifts(filtered);
  }

  private sortGifts(list: any[]) {
    const sorted = [...list];
    switch (this.sortOption) {
      case 'price-asc':
        return sorted.sort((a, b) => Number(a.Price || a.price || 0) - Number(b.Price || b.price || 0));
      case 'price-desc':
        return sorted.sort((a, b) => Number(b.Price || b.price || 0) - Number(a.Price || a.price || 0));
      case 'buyers-desc':
        return sorted.sort((a, b) => Number(b.BuyersCount ?? b.buyersCount ?? 0) - Number(a.BuyersCount ?? a.buyersCount ?? 0));
      default:
        return sorted;
    }
  }

  clearFilters() {
    this.filterGift = '';
    this.filterName = '';
    this.filterBuyers = null;
    this.sortOption = 'default';
    this.onFilter();
  }

  // --- שמירת מתנה חדשה - השינוי המרכזי כאן! ---
onSaveGift() {
  if (!this.newGift.name || Number(this.newGift.price) <= 0 || !this.newGift.donorId) {
    alert('שגיאה: נא לוודא שם מתנה, מחיר חיובי ובחירת תורם.');
    return;
  }

  if (this.selectedGiftFile) {
    this.dataService.uploadGiftImage(this.selectedGiftFile).subscribe({
      next: (result) => this.saveGiftPayload(result.imageUrl),
      error: (err) => alert(err?.error || 'העלאת התמונה נכשלה')
    });
  } else {
    this.saveGiftPayload(this.newGift.imageUrl ? String(this.newGift.imageUrl).trim() : null);
  }
}

saveGiftPayload(imageUrl: string | null) {
  const payload = {
    Id: 0,
    Name: String(this.newGift.name).trim(),
    Category: String(this.newGift.category || 'כללי').trim(),
    Price: Number(this.newGift.price),
    DonorId: Number(this.newGift.donorId),
    ImageUrl: imageUrl
  };

  if (this.isEditingGift && this.currentGiftId) {
    this.dataService.updateGift(this.currentGiftId, payload).subscribe({
      next: () => {
        alert('המתנה נערכה בהצלחה!');
        this.closeGiftModal();
      },
      error: (err) => {
        console.error(err);
        alert(err?.error || 'שגיאה בעדכון המתנה');
      }
    });
  } else {
    this.dataService.addGift(payload).subscribe({
      next: () => {
        alert('המתנה נוספה בהצלחה! 🎁');
        this.closeGiftModal();
      },
      error: (err) => {
        console.error(err);
        let serverErrors = '';
        if (err.error && err.error.errors) {
          serverErrors = Object.values(err.error.errors).join(', ');
        }
        alert(serverErrors || err?.error || 'שגיאה בשמירת המתנה');
      }
    });
  }
}

closeGiftModal() {
  this.showGiftModal = false;
  this.isEditingGift = false;
  this.currentGiftId = null;
  this.selectedGiftFile = null;
  this.loadData();
}

  openAddGiftModal() {
    this.newGift = { name: '', category: '', price: null, donorId: null, imageUrl: '' };
    this.selectedGiftFile = null;
    this.isEditingGift = false; this.currentGiftId = null;
    this.showGiftModal = true;
  }

  openEditGiftModal(g: any) {
    this.isEditingGift = true;
    this.currentGiftId = g.Id || g.id;
    this.selectedGiftFile = null;
    this.newGift = { name: g.Name || g.name || '', category: g.Category || g.category || '', price: g.Price || g.price || null, donorId: g.DonorId || g.donorId || null, imageUrl: g.ImageUrl || g.imageUrl || '' };
    this.showGiftModal = true;
  }

  onDeleteGift(id: any) {
    if (!confirm('בטוחה שברצונך למחוק מתנה זו?')) return;
    this.dataService.deleteGift(id).subscribe({ next: () => { alert('המתנה נמחקה.'); this.loadData(); }, error: (err) => { console.error(err); alert('שגיאה במחיקה'); } });
  }

  // --- ניהול תורם: שמירה ועריכה ---
  openAddDonorModal() { this.isEditMode = false; this.newDonor = { firstName: '', email: '', phone: '', note: '' }; this.showDonorModal = true; }
  editDonor(d: any) {
    this.isEditMode = true;
    this.currentDonorId = d.Id || d.id;
    this.newDonor = {
      firstName: d.Name || d.name || '',
      email: d.Email || d.email || '',
      phone: d.Phone || d.phone || '',
      note: d.Note || d.note || ''
    };
    this.showDonorModal = true;
  }

  onSaveDonor() {
    if (!this.newDonor.firstName || !this.newDonor.email) {
      alert('נא למלא שם ואימייל');
      return;
    }

    if (this.isEditMode && this.currentDonorId) {
      this.dataService.updateDonor(this.currentDonorId, this.newDonor).subscribe({
        next: () => { this.showDonorModal = false; this.loadData(); },
        error: (err) => { console.error(err); alert('שגיאה בעדכון התורם'); }
      });
    } else {
      this.dataService.addDonor(this.newDonor).subscribe({
        next: () => { this.showDonorModal = false; this.loadData(); },
        error: (err) => { console.error(err); alert('שגיאה בהוספת תורם'); }
      });
    }
  }

  // --- יתר הפונקציות (ללא שינוי לוגי) ---
  buyTicket(gift: any) {
    // Prevent adding a gift that already has a winner
    const winner = gift.WinnerName ?? gift.winnerName ?? null;
    if (winner !== null && winner !== undefined && String(winner).trim() !== '') {
      alert('לא ניתן להוסיף לסל — המתנה כבר הוגרלה.');
      return;
    }

    // Check if already in cart
    if (this.cartItems.some(item => (item.Id || item.id) === (gift.Id || gift.id))) {
      alert('המתנה כבר נמצאת בסל!');
      return;
    }

    const payload = { CustomerId: Number(localStorage.getItem('UserId')) || 1, GiftIds: [gift.Id || gift.id], Status: 0 };
    console.log('addToCart payload:', payload);
    this.dataService.addToCart(payload).subscribe({
      next: (res: any) => {
        this.currentOrderId = res?.id || res?.Id || this.currentOrderId;
        
        // Simply add to local cart for immediate UI update
        this.cartItems.push(gift);
        this.activeTab = 'cart';
        
        // Update buyers count in the gifts list
        try { 
          const current = Number(gift.BuyersCount ?? g.buyersCount ?? 0); 
          if (gift.hasOwnProperty('BuyersCount')) gift.BuyersCount = current + 1; 
          else gift.buyersCount = current + 1; 
        } catch (e) {}
        
        console.log('Item added to cart, cartItems length:', this.cartItems.length);
        alert('נוסף לסל בהצלחה! 🎁');
      },
      error: (err) => { 
        console.error('addToCart error:', err); 
        // Even on error, add to local cart
        this.cartItems.push(gift);
        this.activeTab = 'cart';
        alert('הוסף לסל (אבל ייתכן שיש בעיה בתקשורת עם השרת)');
      }
    });
  }

  onRunDraw(gift: any) {
    const gId = gift.Id || gift.id;
    if (!confirm(`להריץ הגרלה עבור ${gift.Name || gift.name}?`)) return;
    this.drawLoading = gId;
    this.dataService.runDraw(gId).subscribe({
      next: (res: any) => {
        this.drawLoading = null;
        // תומך בצורות שונות של תשובת שרת
        if (!res) {
          alert('ההגרלה הושלמה אך לא נמצא זוכה.');
        } else {
          const first = res.customerFirstName || res.CustomerFirstName || res.firstName || res.FirstName || '';
          const last = res.customerLastName || res.CustomerLastName || res.lastName || res.LastName || '';
          const winnerName = [first, last].filter(Boolean).join(' ').trim();
          alert(winnerName ? `🎉 הזוכה הוא: ${winnerName}` : '🎉 הוגדר זוכה (פרטים לא הוחזרו)');
        }
        this.loadData();
      },
      error: (err) => {
        this.drawLoading = null;
        const msg = err?.error?.message || err?.error || err?.message || 'שגיאה בהגרלה';
        alert(msg);
      }
    });
  }

  removeFromCart(index: number) {
    this.cartItems.splice(index, 1);
  }

  clearCart() {
    if (!this.cartItems.length) return;
    if (confirm('לנקות את כל הפריטים מהסל?')) {
      this.cartItems = [];
      this.currentOrderId = null;
    }
  }

  getCartTotal(): number {
    return this.cartItems.reduce((sum, item) => sum + (Number(item.Price || item.price) || 0), 0);
  }

  calculateOrderTotal(order: any): number {
    const gifts = order.gifts || order.Gifts || [];
    return gifts.reduce((sum: number, g: any) => sum + (Number(g.Price || g.price) || 0), 0);
  }

  checkout() {
    if (!this.cartItems || this.cartItems.length === 0) {
      alert('הסל ריק!');
      return;
    }

    const giftIds = this.cartItems.map(item => item.Id || item.id);
    const userId = Number(localStorage.getItem('UserId')) || 1;

    // If no currentOrderId, create a new order first
    if (!this.currentOrderId) {
      console.log('Creating new order before checkout...');
      // Match backend OrderDto: CustomerId, GiftIds (no Status in POST - backend sets to Draft)
      const payload = { CustomerId: userId, GiftIds: giftIds };
      console.log('Checkout payload:', JSON.stringify(payload));
      
      this.dataService.addToCart(payload).subscribe({
        next: (res: any) => {
          console.log('Order created successfully:', res);
          this.currentOrderId = res?.id || res?.Id;
          if this.currentOrderId) {
            console.log('Current order ID set to:', this.currentOrderId);
            this.confirmOrderNow();
          } else {
            console.warn('No order ID in response:', res);
            alert('לא ניתן ליצור הזמנה. אנא נסי שוב.');
          }
        },
        error: (err: any) => {
          console.error('Order creation failed:', err?.status, err?.error);
          const errorMsg = err?.error?.message || (typeof err?.error === 'string' ? err.error : err?.statusText) || 'שגיאה לא ידועה';
          alert('שגיאה ביצירת הזמנה:\n' + errorMsg);
        }
      });
    } else {
      console.log('Confirming existing order:', this.currentOrderId);
      this.confirmOrderNow();
    }
  }

  private confirmOrderNow() {
    console.log('Confirming order:', this.currentOrderId);
    this.dataService.confirmOrder(this.currentOrderId).subscribe({
      next: () => {
        alert('🎉 רכישה הושלמה בהצלחה! תודה על הקנייה.');
        this.cartItems = [];
        this.currentOrderId = null;
        this.activeTab = 'presents';
        this.loadData();
      },
      error: (err) => {
        console.error('confirmOrder error:', err);
        const errorMsg = err?.error?.message || err?.statusText || 'שגיאה לא ידועה';
        alert('שגיאה בעדכון ההזמנה:\n' + errorMsg);
      }
    });
  }

  logout() { localStorage.clear(); this.router.navigate(['/login']); }
  onDeleteDonor(id: any) { if(confirm('למחוק?')) this.dataService.deleteDonor(id).subscribe(() => this.loadData()); }

  onFileSelected(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0] || null;
    this.selectedGiftFile = file;
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        this.newGift.imageUrl = e.target?.result as string;
      };
      reader.readAsDataURL(file);
    } else {
      this.newGift.imageUrl = '';
    }
  }
}