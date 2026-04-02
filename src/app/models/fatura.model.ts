export interface Fatura {
  id: number;
  faturaNo: string;
  faturaTarihi: Date;
  cariHesapId: number;
  cariAdi?: string;
  toplamTutar: number;
  kdvTutari: number;
  genelToplam: number;
  oncekiBakiye: number;
  sonrakiBakiye: number;
  aciklama?: string;
  pdfPath?: string;
  faturaKalemleri: FaturaKalem[];
}

export interface FaturaKalem {
  id: number;
  faturaId: number;
  stokId: number;
  stokAdi?: string;
  birimi?: string;
  miktar: number;
  birimFiyat: number;
  kdvOrani: number;
  araToplam: number;
  kdvTutari: number;
  toplam: number;
}

export interface CreateFaturaDto {
  faturaNo: string;
  faturaTarihi: Date;
  cariHesapId: number;
  aciklama?: string;
  faturaKalemleri: CreateFaturaKalemDto[];
}

export interface CreateFaturaKalemDto {
  stokId: number;
  miktar: number;
  birimFiyat: number;
  kdvOrani: number;
}

export interface UpdateFaturaDto {
  id: number;
  faturaNo: string;
  faturaTarihi: Date;
  cariHesapId: number;
  aciklama?: string;
}
