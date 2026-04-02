export interface CariHesap {
  id: number;
  cariKodu: string;
  cariAdi: string;
  vergiNumarasi?: string;
  vergiDairesi?: string;
  adres?: string;
  telefon?: string;
  email?: string;
  yetkiliKisi?: string;
  bakiye: number;
  isActive: boolean;
  companyId?: number;
  companyName?: string;
}

export interface CreateCariHesapDto {
  cariKodu: string;
  cariAdi: string;
  vergiNumarasi?: string;
  vergiDairesi?: string;
  adres?: string;
  telefon?: string;
  email?: string;
  yetkiliKisi?: string;
  companyId?: number;
}

export interface UpdateCariHesapDto {
  id: number;
  cariKodu: string;
  cariAdi: string;
  vergiNumarasi?: string;
  vergiDairesi?: string;
  adres?: string;
  telefon?: string;
  email?: string;
  yetkiliKisi?: string;
  isActive: boolean;
  companyId?: number;
}
