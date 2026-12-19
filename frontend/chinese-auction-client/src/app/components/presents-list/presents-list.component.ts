import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { DropdownModule } from 'primeng/dropdown';
import { Present } from '../../models/present.model';

@Component({
  selector: 'app-presents-list',
  standalone: true,
  imports: [CommonModule, FormsModule, CardModule, ButtonModule, TagModule, DropdownModule],
  template: `
    <div class="p-3">
      <div class="flex gap-3 mb-4 align-items-center bg-white p-3 border-round shadow-1">
        <span class="font-bold">סינון לפי קטגוריה:</span>
        <input type="text" pInputText [(ngModel)]="filterCategory" placeholder="הקלד קטגוריה..." class="p-inputtext-sm">
      </div>

      <div class="grid">
        <div *ngFor="let p of filteredPresents" class="col-12 md:col-6 lg:col-4 xl:col-3 p-2">
          <p-card styleClass="shadow-3 h-full border-round-xl overflow-hidden">
            <ng-template pTemplate="header">
              <img [src]="p.image || 'assets/gift.jpg'" class="w-full h-12rem object-cover" />
            </ng-template>
            
            <div class="flex justify-content-between mb-2">
              <span class="font-bold text-xl">{{ p.name }}</span>
              <p-tag severity="warning" [value]="p.category"></p-tag>
            </div>
            
            <p class="text-600 text-sm mb-4">{{ p.description }}</p>

            <ng-template pTemplate="footer">
              <div *ngIf="p.winnerName" class="p-3 bg-green-100 text-green-800 border-round font-bold text-center">
                🏆 הזוכה: {{ p.winnerName }}
              </div>
              
              <p-button *ngIf="!p.winnerName" label="הוסף לסל" icon="pi pi-shopping-cart" 
                        class="w-full" (onClick)="addToCart.emit(p)"></p-button>
            </ng-template>
          </p-card>
        </div>
      </div>
    </div>
  `
})
export class PresentsListComponent {
  @Input() presents: Present[] = [];
  @Output() addToCart = new EventEmitter<Present>();
  
  filterCategory: string = '';

  get filteredPresents() {
    return this.presents.filter(p => 
      p.category.toLowerCase().includes(this.filterCategory.toLowerCase())
    );
  }
}