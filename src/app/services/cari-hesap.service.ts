import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { CariHesap, CreateCariHesapDto, UpdateCariHesapDto } from '../models/cari-hesap.model';

@Injectable({
  providedIn: 'root'
})
export class CariHesapService {
  private apiUrl = `${environment.apiUrl}/carihesap`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<CariHesap[]> {
    return this.http.get<CariHesap[]>(this.apiUrl);
  }

  getById(id: number): Observable<CariHesap> {
    return this.http.get<CariHesap>(`${this.apiUrl}/${id}`);
  }

  create(dto: CreateCariHesapDto): Observable<CariHesap> {
    return this.http.post<CariHesap>(this.apiUrl, dto);
  }

  update(id: number, dto: UpdateCariHesapDto): Observable<CariHesap> {
    return this.http.put<CariHesap>(`${this.apiUrl}/${id}`, dto);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
