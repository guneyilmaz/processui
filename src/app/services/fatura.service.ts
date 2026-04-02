import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Fatura, CreateFaturaDto, UpdateFaturaDto } from '../models/fatura.model';

@Injectable({
  providedIn: 'root'
})
export class FaturaService {
  private apiUrl = `${environment.apiUrl}/fatura`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<Fatura[]> {
    return this.http.get<Fatura[]>(this.apiUrl);
  }

  getById(id: number): Observable<Fatura> {
    return this.http.get<Fatura>(`${this.apiUrl}/${id}`);
  }

  getByCariHesap(cariHesapId: number): Observable<Fatura[]> {
    return this.http.get<Fatura[]>(`${this.apiUrl}/cari/${cariHesapId}`);
  }

  generateNextFaturaNo(): Observable<{ faturaNo: string }> {
    return this.http.get<{ faturaNo: string }>(`${this.apiUrl}/generate-fatura-no`);
  }

  create(dto: CreateFaturaDto): Observable<Fatura> {
    return this.http.post<Fatura>(this.apiUrl, dto);
  }

  update(id: number, dto: UpdateFaturaDto): Observable<Fatura> {
    return this.http.put<Fatura>(`${this.apiUrl}/${id}`, dto);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  downloadPdf(id: number): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/${id}/pdf`, { responseType: 'blob' });
  }
}
