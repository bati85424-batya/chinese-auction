import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../environments/environment';

@Injectable({ providedIn: 'root' })
export class DataService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) { }

  private getAuthHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders().set('Authorization', `Bearer ${token}`);
  }

  login(user: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/Auth/login`, user);
  }

  getDonors(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/Donors`, { headers: this.getAuthHeaders() });
  }

  getGifts(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/Gifts`, { headers: this.getAuthHeaders() });
  }

  addDonor(donor: any): Observable<any> {
    const body = {
      Name: donor.firstName || donor.Name,
      Email: donor.email || donor.Email,
      Phone: donor.phone || donor.Phone || null,
      Note: donor.note || donor.Note || null
    };
    return this.http.post<any>(`${this.apiUrl}/Donors`, body, { headers: this.getAuthHeaders() });
  }

  updateDonor(id: number, donor: any): Observable<any> {
    const body = {
      Name: donor.firstName || donor.Name,
      Email: donor.email || donor.Email,
      Phone: donor.phone || donor.Phone || null,
      Note: donor.note || donor.Note || null
    };
    return this.http.put<any>(`${this.apiUrl}/Donors/${id}`, body, { headers: this.getAuthHeaders() });
  }

  deleteDonor(id: number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/Donors/${id}`, { headers: this.getAuthHeaders() });
  }

  addGift(gift: any): Observable<any> {
    const body = {
      Name: gift.Name || gift.name,
      Category: gift.Category || gift.category,
      Price: gift.Price || gift.price,
      DonorId: gift.DonorId || gift.donorId,
      ImageUrl: gift.ImageUrl || gift.imageUrl || null
    };
    return this.http.post<any>(`${this.apiUrl}/Gifts`, body, { headers: this.getAuthHeaders() });
  }

  updateGift(id: number, gift: any): Observable<any> {
    const body = {
      Id: id,
      Name: gift.Name || gift.name,
      Category: gift.Category || gift.category,
      Price: gift.Price || gift.price,
      DonorId: gift.DonorId || gift.donorId,
      ImageUrl: gift.ImageUrl || gift.imageUrl || null
    };
    return this.http.put<any>(`${this.apiUrl}/Gifts/${id}`, body, { headers: this.getAuthHeaders() });
  }

  deleteGift(id: number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/Gifts/${id}`, { headers: this.getAuthHeaders() });
  }

  filterDonors(name: string, email: string, giftName: string): Observable<any[]> {
    const params = { name: name || '', email: email || '', giftName: giftName || '' };
    return this.http.get<any[]>(`${this.apiUrl}/Donors/filter`, { headers: this.getAuthHeaders(), params });
  }

  runDraw(giftId: number): Observable<any> {
    const url1 = `${this.apiUrl}/Gifts/draw/${giftId}`;
    const url2 = `${this.apiUrl}/Gifts/${giftId}/draw`;
    const url3 = `${this.apiUrl}/Winners/draw/${giftId}`;
    const url4 = `${this.apiUrl}/Gifts/draw`;

    return this.http.post<any>(url1, {}, { headers: this.getAuthHeaders() }).pipe(
      catchError(() => this.http.post<any>(url2, {}, { headers: this.getAuthHeaders() }).pipe(
        catchError(() => this.http.post<any>(url3, {}, { headers: this.getAuthHeaders() }).pipe(
          catchError(() => this.http.post<any>(url4, { giftId }, { headers: this.getAuthHeaders() }))
        ))
      ))
    );
  }

  addToCart(orderData: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/Orders`, orderData, { headers: this.getAuthHeaders() }).pipe(
      catchError(err => {
        console.error('addToCart error', err);
        return throwError(() => err);
      })
    );
  }

  getOrder(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/Orders/${id}`, { headers: this.getAuthHeaders() });
  }

  confirmOrder(orderId: number): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/Orders/confirm/${orderId}`, {}, { headers: this.getAuthHeaders() });
  }

  getOrders(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/Orders`, { headers: this.getAuthHeaders() });
  }

  uploadGiftImage(file: File): Observable<{ imageUrl: string }> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<{ imageUrl: string }>(`${this.apiUrl}/Gifts/upload-image`, formData, {
      headers: this.getAuthHeaders()
    });
  }
}