import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Stok, CreateStokDto, UpdateStokDto } from '../models/stok.model';

@Injectable({
  providedIn: 'root'
})
export class StokService {
  private apiUrl = `${environment.apiUrl}/stok`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<Stok[]> {
    return this.http.get<Stok[]>(this.apiUrl);
  }

  getById(id: number): Observable<Stok> {
    return this.http.get<Stok>(`${this.apiUrl}/${id}`);
  }

  getLowStockItems(): Observable<Stok[]> {
    return this.http.get<Stok[]>(`${this.apiUrl}/low-stock`);
  }

  create(dto: CreateStokDto): Observable<Stok> {
    return this.http.post<Stok>(this.apiUrl, dto);
  }

  update(id: number, dto: UpdateStokDto): Observable<Stok> {
    return this.http.put<Stok>(`${this.apiUrl}/${id}`, dto);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
