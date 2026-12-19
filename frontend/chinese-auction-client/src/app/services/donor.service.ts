import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Donor } from '../models/donor.model';

@Injectable({ providedIn: 'root' })
export class DonorService {
  private apiUrl = 'https://localhost:7111/api/Donor'; 
  constructor(private http: HttpClient) { }
  getDonors(): Observable<Donor[]> { return this.http.get<Donor[]>(this.apiUrl); }
  addDonor(donor: Donor): Observable<Donor> { return this.http.post<Donor>(this.apiUrl, donor); }
  updateDonor(donor: Donor): Observable<Donor> { return this.http.put<Donor>(`${this.apiUrl}/${donor.donorId}`, donor); }
  deleteDonor(id: number): Observable<any> { return this.http.delete(`${this.apiUrl}/${id}`); }
}