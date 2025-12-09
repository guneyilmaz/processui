import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import { Company, Workplace, CompanyCreateRequest, WorkplaceCreateRequest, CompanyWithWorkplaces } from '../models/company.model';

@Injectable({
  providedIn: 'root'
})
export class CompanyService {
  private apiUrl = environment.apiUrl;
  
  private companiesSubject = new BehaviorSubject<Company[]>([]);
  public companies$ = this.companiesSubject.asObservable();
  
  private workplacesSubject = new BehaviorSubject<Workplace[]>([]);
  public workplaces$ = this.workplacesSubject.asObservable();
  
  private loadingSubject = new BehaviorSubject<boolean>(false);
  public loading$ = this.loadingSubject.asObservable();

  constructor(private http: HttpClient) {}

  // ============ COMPANY OPERATIONS ============

  /**
   * Tüm firmaları getir
   */
  getCompanies(): Observable<Company[]> {
    const url = `${this.apiUrl}/Companies`;
    
    this.loadingSubject.next(true);
    
    return this.http.get<Company[]>(url).pipe(
      tap(companies => {
        this.companiesSubject.next(companies);
        this.loadingSubject.next(false);
      }),
      catchError(error => {
        this.loadingSubject.next(false);
        return throwError(() => error);
      })
    );
  }

  /**
   * Firma detayını getir
   */
  getCompanyById(id: number): Observable<Company> {
    const url = `${this.apiUrl}/Companies/${id}`;
    
    return this.http.get<Company>(url).pipe(
      catchError(error => {
        return throwError(() => error);
      })
    );
  }

  /**
   * Yeni firma oluştur
   */
  createCompany(company: CompanyCreateRequest): Observable<Company> {
    const url = `${this.apiUrl}/Companies`;
    
    return this.http.post<Company>(url, company).pipe(
      tap(newCompany => {
        // Listeyi yeniden yükle
        this.getCompanies().subscribe();
      }),
      catchError(error => {
        return throwError(() => error);
      })
    );
  }

  /**
   * Firma güncelle
   */
  updateCompany(id: number, company: CompanyCreateRequest): Observable<Company> {
    const url = `${this.apiUrl}/Companies/${id}`;
    
    return this.http.put<Company>(url, company).pipe(
      tap(updatedCompany => {
        // Listeyi yeniden yükle
        this.getCompanies().subscribe();
      }),
      catchError(error => {
        return throwError(() => error);
      })
    );
  }

  /**
   * Firma sil
   */
  deleteCompany(id: number): Observable<void> {
    const url = `${this.apiUrl}/Companies/${id}`;
    
    return this.http.delete<void>(url).pipe(
      tap(() => {
        // Listeyi yeniden yükle
        this.getCompanies().subscribe();
      }),
      catchError(error => {
        return throwError(() => error);
      })
    );
  }

  // ============ WORKPLACE OPERATIONS ============

  /**
   * Tüm işyerlerini getir
   */
  getWorkplaces(): Observable<Workplace[]> {
    const url = `${this.apiUrl}/Workplaces`;
    
    this.loadingSubject.next(true);
    
    return this.http.get<Workplace[]>(url).pipe(
      tap(workplaces => {
        this.workplacesSubject.next(workplaces);
        this.loadingSubject.next(false);
      }),
      catchError(error => {
        this.loadingSubject.next(false);
        return throwError(() => error);
      })
    );
  }

  /**
   * Firmaya ait işyerlerini getir
   */
  getWorkplacesByCompany(companyId: number): Observable<Workplace[]> {
    const url = `${this.apiUrl}/Workplaces/ByCompany/${companyId}`;
    
    return this.http.get<Workplace[]>(url).pipe(
      catchError(error => {
        return throwError(() => error);
      })
    );
  }

  /**
   * İşyeri detayını getir
   */
  getWorkplaceById(id: number): Observable<Workplace> {
    const url = `${this.apiUrl}/Workplaces/${id}`;
    
    return this.http.get<Workplace>(url).pipe(
      catchError(error => {
        return throwError(() => error);
      })
    );
  }

  /**
   * Yeni işyeri oluştur
   */
  createWorkplace(workplace: WorkplaceCreateRequest): Observable<Workplace> {
    const url = `${this.apiUrl}/Workplaces`;
    
    return this.http.post<Workplace>(url, workplace).pipe(
      tap(newWorkplace => {
        // Listeyi yeniden yükle
        this.getWorkplaces().subscribe();
      }),
      catchError(error => {
        return throwError(() => error);
      })
    );
  }

  /**
   * İşyeri güncelle
   */
  updateWorkplace(id: number, workplace: WorkplaceCreateRequest): Observable<Workplace> {
    const url = `${this.apiUrl}/Workplaces/${id}`;
    
    return this.http.put<Workplace>(url, workplace).pipe(
      tap(updatedWorkplace => {
        // Listeyi yeniden yükle
        this.getWorkplaces().subscribe();
      }),
      catchError(error => {
        return throwError(() => error);
      })
    );
  }

  /**
   * İşyeri sil
   */
  deleteWorkplace(id: number): Observable<void> {
    const url = `${this.apiUrl}/Workplaces/${id}`;
    
    return this.http.delete<void>(url).pipe(
      tap(() => {
        // Listeyi yeniden yükle
        this.getWorkplaces().subscribe();
      }),
      catchError(error => {
        return throwError(() => error);
      })
    );
  }

  // ============ UTILITY METHODS ============

  /**
   * Cache'leri temizle
   */
  clearCache(): void {
    this.companiesSubject.next([]);
    this.workplacesSubject.next([]);
  }

  /**
   * Mevcut firmaları getir
   */
  getCurrentCompanies(): Company[] {
    return this.companiesSubject.value;
  }

  /**
   * Mevcut işyerlerini getir
   */
  getCurrentWorkplaces(): Workplace[] {
    return this.workplacesSubject.value;
  }
}